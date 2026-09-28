import { useSyncExternalStore } from "react";
import type { CategoryId } from "../types";
import { CATEGORY_ORDER, CATEGORIES } from "../data/categories";

/**
 * Progresso "de jogo" do jogador, separado das estatísticas de estudo:
 * Mérito (XP) → nível e patente; Honorários (moedas) → ajudas nas questões;
 * Expediente → dias seguidos jogando; missões e baú diários.
 */
export const PROGRESS_STORAGE_KEY = "magistrivia:progress:v1";

export type MissionEvent =
  | "match-correct"
  | "spin"
  | "study-answer"
  | "crown-won"
  | "lei-seca-round"
  | "lei-seca-correct"
  | "lei-seca-combo";

export interface MissionDef {
  id: string;
  event: MissionEvent;
  target: number;
  title: string;
  /** "max" guarda o maior valor visto (ex.: combo); "sum" acumula. */
  mode: "sum" | "max";
}

export const MISSIONS: MissionDef[] = [
  { id: "acertos-partida", event: "match-correct", target: 5, title: "Acerte 5 questões em partidas", mode: "sum" },
  { id: "estudo", event: "study-answer", target: 10, title: "Responda 10 questões em qualquer modo", mode: "sum" },
  { id: "personagem", event: "crown-won", target: 1, title: "Conquiste 1 personagem", mode: "sum" },
  { id: "rodadas-lei", event: "lei-seca-round", target: 2, title: "Jogue 2 rodadas de Lei Seca", mode: "sum" },
  { id: "acertos-lei", event: "lei-seca-correct", target: 15, title: "Acerte 15 itens de Lei Seca", mode: "sum" },
  { id: "combo-lei", event: "lei-seca-combo", target: 5, title: "Faça um combo de 5 na Lei Seca", mode: "max" },
];
export const MISSION_REWARD = { coins: 40, xp: 60 };
export const DAILY_CHEST_REWARD = { coins: 200, xp: 300, duplicateCoins: 100 };

export const COLLECTIBLES = [
  { id: "balanca", name: "Balança da Justiça", symbol: "⚖", detail: "Equilíbrio para ponderar cada alternativa." },
  { id: "pena", name: "Pena do Jurista", symbol: "✒", detail: "Clareza para construir seus argumentos." },
  { id: "constituicao", name: "Constituição", symbol: "§", detail: "O fundamento da sua jornada." },
  { id: "tribunal", name: "Tribunal", symbol: "▥", detail: "Conhecimento que ganha estrutura." },
  { id: "laurel", name: "Láurea do Mérito", symbol: "✧", detail: "Uma conquista construída com constância." },
  { id: "vade", name: "Vade Mecum", symbol: "▤", detail: "Cada artigo amplia seu repertório." },
  { id: "toga", name: "Selo da Magistratura", symbol: "◈", detail: "Rigor e responsabilidade ao decidir." },
  { id: "tinteiro", name: "Tinteiro", symbol: "◆", detail: "O próximo capítulo começa no estudo." },
] as const;

export interface Progress {
  collectibles: string[];
  xp: number;
  coins: number;
  streak: { count: number; best: number; lastDay: string | null };
  daily: { day: string; missions: Record<string, number>; claimed: string[]; chestClaimed: boolean; keys: CategoryId[]; infiniteStreaks: Partial<Record<CategoryId, number>> };
  infinite: { answered: number; correct: number; bestByCategory: Partial<Record<CategoryId, number>> };
  conquests: Partial<Record<CategoryId, number>>;
  leiSeca: { rounds: number; correct: number; answered: number; bestScore: number; bestCombo: number; bestByDiploma: Record<string, number> };
}

// ---------- níveis e patentes ----------

/** Mérito total para chegar ao nível `level` (nível 1 começa em 0). */
export function xpForLevel(level: number): number {
  return 60 * (level - 1) * level;
}

export function levelFor(xp: number): number {
  if (!Number.isFinite(xp) || xp <= 0) return 1;
  return Math.floor((1 + Math.sqrt(1 + xp / 15)) / 2);
}

export interface Rank {
  name: string;
  minLevel: number;
}

export const RANKS: Rank[] = [
  { name: "Estagiário(a)", minLevel: 1 },
  { name: "Bacharel", minLevel: 3 },
  { name: "Advogado(a)", minLevel: 5 },
  { name: "Juiz(a) Substituto(a)", minLevel: 8 },
  { name: "Juiz(a) Titular", minLevel: 12 },
  { name: "Desembargador(a)", minLevel: 17 },
  { name: "Ministro(a) do STJ", minLevel: 23 },
  { name: "Ministro(a) do STF", minLevel: 30 },
];

export function rankFor(level: number): Rank {
  return [...RANKS].reverse().find(r => level >= r.minLevel) ?? RANKS[0];
}

// ---------- datas ----------

export function dayKey(date = new Date()): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, "0");
  const d = String(date.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

function previousDay(day: string): string {
  const [y, m, d] = day.split("-").map(Number);
  return dayKey(new Date(y, m - 1, d - 1));
}

/** Três missões por dia, sempre as mesmas para a mesma data. */
export function missionsForDay(day: string): MissionDef[] {
  let seed = [...day].reduce((acc, ch) => (acc * 31 + ch.charCodeAt(0)) >>> 0, 7);
  const pool = [...MISSIONS];
  const picked: MissionDef[] = [];
  while (picked.length < 3 && pool.length) {
    seed = (seed * 1103515245 + 12345) >>> 0;
    picked.push(pool.splice(seed % pool.length, 1)[0]);
  }
  return picked;
}

// ---------- estado ----------

function empty(): Progress {
  return {
    collectibles: [],
    xp: 0,
    coins: 50,
    streak: { count: 0, best: 0, lastDay: null },
    daily: { day: dayKey(), missions: {}, claimed: [], chestClaimed: false, keys: [], infiniteStreaks: {} },
    infinite: { answered: 0, correct: 0, bestByCategory: {} },
    conquests: {},
    leiSeca: { rounds: 0, correct: 0, answered: 0, bestScore: 0, bestCombo: 0, bestByDiploma: {} },
  };
}

function load(): Progress {
  try {
    const raw = localStorage.getItem(PROGRESS_STORAGE_KEY);
    if (!raw) return empty();
    const parsed = JSON.parse(raw) as Partial<Progress>;
    const base = empty();
    return {
      ...base,
      ...parsed,
      collectibles: Array.isArray(parsed.collectibles) ? [...new Set(parsed.collectibles.filter(id => COLLECTIBLES.some(item => item.id === id)))] : [],
      streak: { ...base.streak, ...parsed.streak },
      daily: { ...base.daily, ...parsed.daily },
      infinite: { ...base.infinite, ...parsed.infinite, bestByCategory: { ...parsed.infinite?.bestByCategory } },
      leiSeca: { ...base.leiSeca, ...parsed.leiSeca, bestByDiploma: { ...parsed.leiSeca?.bestByDiploma } },
    };
  } catch {
    return empty();
  }
}

/** Troca o dia das missões e zera o Expediente se o jogador pulou um dia. */
function rollDay(p: Progress): Progress {
  const today = dayKey();
  let next = p;
  if (p.daily.day !== today) next = { ...next, daily: { day: today, missions: {}, claimed: [], chestClaimed: false, keys: [], infiniteStreaks: {} } };
  const { lastDay } = next.streak;
  if (lastDay && lastDay !== today && lastDay !== previousDay(today) && next.streak.count !== 0) {
    next = { ...next, streak: { ...next.streak, count: 0 } };
  }
  return next;
}

let state: Progress = rollDay(load());
const listeners = new Set<() => void>();

function commit(next: Progress) {
  state = next;
  try {
    localStorage.setItem(PROGRESS_STORAGE_KEY, JSON.stringify(state));
  } catch {
    /* localStorage indisponível — progresso vale só nesta sessão */
  }
  listeners.forEach(l => l());
}

export function getProgress(): Progress {
  return state;
}

export function useProgress(): Progress {
  return useSyncExternalStore(
    cb => {
      listeners.add(cb);
      return () => listeners.delete(cb);
    },
    () => state,
  );
}

// ---------- recompensas (com aviso visual) ----------

export interface RewardNotice {
  id: number;
  coins: number;
  xp: number;
  label?: string;
  levelUp?: { level: number; rank: Rank; newRank: boolean };
}

const rewardListeners = new Set<(r: RewardNotice) => void>();
let rewardSeq = 0;

export function onReward(listener: (r: RewardNotice) => void): () => void {
  rewardListeners.add(listener);
  return () => rewardListeners.delete(listener);
}

/** Soma Mérito e Honorários e avisa a camada de recompensas (e subida de nível). */
export function grant(reward: { coins?: number; xp?: number; label?: string; silent?: boolean }) {
  const coins = reward.coins ?? 0;
  const xp = reward.xp ?? 0;
  const base = rollDay(state);
  const before = levelFor(base.xp);
  const next = { ...base, coins: base.coins + coins, xp: base.xp + xp };
  const after = levelFor(next.xp);
  commit(next);
  if (reward.silent && after === before) return;
  const levelUp = after > before
    ? { level: after, rank: rankFor(after), newRank: rankFor(after).name !== rankFor(before).name }
    : undefined;
  const notice: RewardNotice = { id: ++rewardSeq, coins, xp, label: reward.label, levelUp };
  rewardListeners.forEach(l => l(notice));
}

/** Gasta Honorários; devolve false se não houver saldo. */
export function spend(coins: number): boolean {
  if (!Number.isFinite(coins) || coins <= 0 || state.coins < coins) return false;
  commit({ ...state, coins: state.coins - coins });
  return true;
}

/** Marca o dia como jogado (Expediente) e avança as missões do dia. */
export function track(event: MissionEvent, amount = 1) {
  if (!Number.isFinite(amount) || amount < 0) return;
  const base = rollDay(state);
  const today = base.daily.day;
  let streak = base.streak;
  if (event === "study-answer" && amount > 0 && streak.lastDay !== today) {
    const count = streak.lastDay === previousDay(today) ? streak.count + 1 : 1;
    streak = { count, best: Math.max(streak.best, count), lastDay: today };
  }
  const missions = { ...base.daily.missions };
  for (const m of missionsForDay(today).filter(m => m.event === event)) {
    const current = missions[m.id] ?? 0;
    missions[m.id] = m.mode === "max" ? Math.max(current, amount) : current + amount;
  }
  commit({ ...base, streak, daily: { ...base.daily, missions } });
}

export function claimMission(id: string): boolean {
  const base = rollDay(state);
  const mission = missionsForDay(base.daily.day).find(m => m.id === id);
  if (!mission || base.daily.claimed.includes(id) || (base.daily.missions[id] ?? 0) < mission.target) return false;
  commit({ ...base, daily: { ...base.daily, claimed: [...base.daily.claimed, id] } });
  grant({ ...MISSION_REWARD, label: "Missão cumprida" });
  return true;
}

export function completedDailyMissions(p: Progress): number {
  return missionsForDay(p.daily.day).filter(m => (p.daily.missions[m.id] ?? 0) >= m.target).length;
}

export function dailyKeyCount(p: Progress): number {
  return CATEGORY_ORDER.filter(category => p.daily.keys.includes(category)).length;
}

/** Uma chave por disciplina e por dia; erros reiniciam a sequência daquele tema. */
export function recordInfiniteAnswer(category: CategoryId, correct: boolean): boolean {
  const base = rollDay(state);
  const streak = correct ? (base.daily.infiniteStreaks[category] ?? 0) + 1 : 0;
  const earnedKey = streak >= 10 && !base.daily.keys.includes(category);
  commit({
    ...base,
    daily: {
      ...base.daily,
      keys: earnedKey ? [...base.daily.keys, category] : base.daily.keys,
      infiniteStreaks: { ...base.daily.infiniteStreaks, [category]: streak },
    },
    infinite: {
      answered: base.infinite.answered + 1,
      correct: base.infinite.correct + Number(correct),
      bestByCategory: { ...base.infinite.bestByCategory, [category]: Math.max(base.infinite.bestByCategory[category] ?? 0, streak) },
    },
  });
  track("study-answer");
  if (correct) {
    track("lei-seca-correct");
    track("lei-seca-combo", streak);
    grant({ ...REWARDS.leiSecaCorrect, silent: !earnedKey, label: earnedKey ? `Chave de ${CATEGORIES[category].shortName} conquistada` : undefined });
  }
  return earnedKey;
}

/** Cinco chaves liberam o baú. Insígnia repetida é convertida em moedas. */
export function claimChest(): number | null {
  const base = rollDay(state);
  if (base.daily.chestClaimed || dailyKeyCount(base) < CATEGORY_ORDER.length) return null;
  const item = COLLECTIBLES[Math.floor(Math.random() * COLLECTIBLES.length)];
  const duplicate = base.collectibles.includes(item.id);
  const coins = DAILY_CHEST_REWARD.coins + (duplicate ? DAILY_CHEST_REWARD.duplicateCoins : 0);
  commit({ ...base, collectibles: duplicate ? base.collectibles : [...base.collectibles, item.id], daily: { ...base.daily, chestClaimed: true } });
  grant({ coins, xp: DAILY_CHEST_REWARD.xp, label: duplicate ? `${item.name} repetida → +${DAILY_CHEST_REWARD.duplicateCoins} Honorários` : `Nova insígnia: ${item.name}` });
  return coins;
}

export function recordConquest(category: CategoryId) {
  commit({ ...state, conquests: { ...state.conquests, [category]: (state.conquests[category] ?? 0) + 1 } });
}

export function recordLeiSecaRound(result: { diplomaKey: string; score: number; correct: number; answered: number; bestCombo: number }) {
  const ls = state.leiSeca;
  commit({
    ...state,
    leiSeca: {
      rounds: ls.rounds + 1,
      correct: ls.correct + result.correct,
      answered: ls.answered + result.answered,
      bestScore: Math.max(ls.bestScore, result.score),
      bestCombo: Math.max(ls.bestCombo, result.bestCombo),
      bestByDiploma: { ...ls.bestByDiploma, [result.diplomaKey]: Math.max(ls.bestByDiploma[result.diplomaKey] ?? 0, result.score) },
    },
  });
}

/** Recarrega do localStorage (ex.: depois de restaurar um backup). */
export function reloadProgress() {
  commit(rollDay(load()));
}

// ---------- tabela de recompensas ----------

export const REWARDS = {
  matchCorrect: { coins: 10, xp: 20 },
  matchWrong: { coins: 0, xp: 3 },
  crownWon: { coins: 25, xp: 50 },
  matchWon: { coins: 100, xp: 200 },
  matchLost: { coins: 15, xp: 40 },
  leiSecaCorrect: { coins: 2, xp: 6 },
};

export const POWERUP_COST = { eliminate: 25, time: 15, skip: 40 } as const;

/** Atualiza missões e sequência quando o app atravessa a meia-noite. */
export function refreshProgressDay() {
  const next = rollDay(state);
  if (next !== state) commit(next);
}

/** Rodadas sem respostas não rendem recompensas. */
export function leiSecaReward(correct: number, score: number, answered: number) {
  return {
    coins: correct * REWARDS.leiSecaCorrect.coins + Math.floor(score / 100) * 5,
    xp: correct * REWARDS.leiSecaCorrect.xp + (answered > 0 ? 10 : 0),
  };
}
