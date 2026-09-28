import type { CategoryId } from "../types";
import INDEX from "../data/leiSeca/index.json";

/**
 * Modo Lei Seca. O banco (src/data/leiSeca, gerado por scripts/lei-seca/build.mjs)
 * guarda o texto literal de cada dispositivo e os pontos de "pegadinha".
 * Aqui as questões são montadas na hora:
 *  - Certo/Errado: "certo" é o texto literal; "errado" troca um único ponto.
 *  - Complete: o ponto vira lacuna e as alternativas são as trocas possíveis.
 */

export interface DiplomaMeta {
  id: string;
  name: string;
  short: string;
  category: CategoryId;
  url: string;
  count: number;
  checkedAt: string;
}

type CutKind = "n" | "t" | "f" | "x";
type Cut = [at: number, len: number, kind: CutKind, alts: string[]];

interface Unit {
  r: string;
  t: string;
  l?: number;
  c: Cut[];
}

interface DiplomaFile {
  id: string;
  leads: string[];
  units: Unit[];
}

export const DIPLOMAS = INDEX as DiplomaMeta[];

const files = import.meta.glob<DiplomaFile>(["../data/leiSeca/*.json", "!../data/leiSeca/index.json"], { import: "default" });
const cache = new Map<string, Promise<DiplomaFile>>();

function loadDiploma(id: string): Promise<DiplomaFile> {
  const key = `../data/leiSeca/${id}.json`;
  if (!cache.has(key)) {
    const loader = files[key];
    if (!loader) return Promise.reject(new Error(`Lei desconhecida: ${id}`));
    cache.set(key, loader());
  }
  return cache.get(key)!;
}

interface PoolEntry {
  diploma: DiplomaMeta;
  unit: Unit;
  lead: string | null;
}

export interface LeiSecaPool {
  entries: PoolEntry[];
}

export async function loadPool(diplomaIds: string[]): Promise<LeiSecaPool> {
  const loaded = await Promise.all(diplomaIds.map(id => loadDiploma(id)));
  const entries: PoolEntry[] = [];
  loaded.forEach((file, i) => {
    const diploma = DIPLOMAS.find(d => d.id === diplomaIds[i])!;
    for (const unit of file.units) entries.push({ diploma, unit, lead: unit.l !== undefined ? file.leads[unit.l] : null });
  });
  return { entries };
}

interface ItemBase {
  key: string;
  diploma: DiplomaMeta;
  ref: string;
  lead: string | null;
  /** Texto literal da lei, para a correção. */
  literal: string;
  /** Trecho alterado ou lacunado (posição no texto literal). */
  span: { at: number; len: number } | null;
}

export interface TrueFalseItem extends ItemBase {
  type: "certo-errado";
  statement: string;
  isTrue: boolean;
  /** Quando falso: o que foi posto no lugar do trecho original. */
  replacement: string | null;
}

export interface ClozeItem extends ItemBase {
  type: "lacuna";
  before: string;
  after: string;
  options: string[];
  answer: number;
}

export type LeiSecaItem = TrueFalseItem | ClozeItem;

const pick = <T,>(arr: T[]): T => arr[Math.floor(Math.random() * arr.length)];

function shuffle<T>(arr: T[]): T[] {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

/** Tirar o "não" é pegadinha boa, mas não deve dominar as rodadas. */
function pickCut(cuts: Cut[]): Cut {
  const weighted = cuts.flatMap(c => (c[2] === "x" ? [c] : [c, c, c]));
  return pick(weighted);
}

export function makeItem(pool: LeiSecaPool, recent: Set<string>): LeiSecaItem {
  let entry = pick(pool.entries);
  for (let tries = 0; tries < 12 && recent.has(entry.diploma.id + entry.unit.r); tries++) entry = pick(pool.entries);
  const { diploma, unit, lead } = entry;
  const base = { key: `${diploma.id}|${unit.r}|${Math.random().toString(36).slice(2, 7)}`, diploma, ref: unit.r, lead, literal: unit.t };

  const clozable = unit.c.filter(c => c[2] !== "x");
  if (clozable.length && Math.random() < 0.35) {
    const [at, len, , alts] = pick(clozable);
    const original = unit.t.slice(at, at + len);
    const options = shuffle([original, ...alts.slice(0, 3)]);
    return { ...base, type: "lacuna", span: { at, len }, before: unit.t.slice(0, at), after: unit.t.slice(at + len), options, answer: options.indexOf(original) };
  }

  if (Math.random() < 0.5) {
    return { ...base, type: "certo-errado", span: null, statement: unit.t, isTrue: true, replacement: null };
  }
  const [at, len, , alts] = pickCut(unit.c);
  const replacement = pick(alts);
  let statement = unit.t.slice(0, at) + replacement + unit.t.slice(at + len);
  // Troca no início da frase mantém a maiúscula.
  if (at === 0) statement = statement[0].toUpperCase() + statement.slice(1);
  return { ...base, type: "certo-errado", span: { at, len }, statement, isTrue: false, replacement };
}

/** "art. 5º, XL" → "CF/88, art. 5º, XL" */
export function citation(item: Pick<LeiSecaItem, "diploma" | "ref">): string {
  return `${item.diploma.short}, ${item.ref}`;
}

export const ROUND_SECONDS = 60;

/** Multiplicador de pontos pelo combo atual: x1, x2 a partir de 3 acertos, x3 a partir de 6, x4 a partir de 10. */
export function comboMultiplier(combo: number): number {
  if (combo >= 10) return 4;
  if (combo >= 6) return 3;
  if (combo >= 3) return 2;
  return 1;
}
