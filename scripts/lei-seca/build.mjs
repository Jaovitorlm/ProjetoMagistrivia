// Gera o banco do modo Lei Seca em src/data/leiSeca/.
//
//   node scripts/lei-seca/build.mjs            usa o HTML já baixado em tmp/leis/
//   node scripts/lei-seca/build.mjs --fresh    baixa de novo os textos oficiais
//
// Cada dispositivo guarda o texto literal da lei e os "pontos de pegadinha"
// (posição + alternativas). O jogo monta as questões a partir disso: "certo" é
// sempre o texto literal; "errado" troca exatamente um ponto.
import { mkdirSync, rmSync, writeFileSync } from "node:fs";
import { DIPLOMAS } from "./diplomas.mjs";
import { extractUnits, loadHtml } from "./extract.mjs";
import { findCuts } from "./mutations.mjs";

const SRC_DIR = "tmp/leis";
const OUT_DIR = "src/data/leiSeca";
const MIN_LEN = 50;
const MAX_LEN = 360;
// Contexto (caput que abre a lista) maior que isso não cabe na tela do celular.
const MAX_LEAD = 260;
// Tipos de pegadinha, gravados com uma letra para o arquivo ficar menor.
const KIND_CODE = { numero: "n", termo: "t", fracao: "f", negacao: "x" };

if (process.argv.includes("--fresh")) rmSync(SRC_DIR, { recursive: true, force: true });

function balanced(text) {
  let depth = 0;
  for (const ch of text) {
    if (ch === "(") depth++;
    if (ch === ")" && --depth < 0) return false;
  }
  return depth === 0;
}

function usable(u) {
  return u.text.length >= MIN_LEN && u.text.length <= MAX_LEN
    && !/vetad|revogad|\bnova reda[çc][ãa]o\b/i.test(u.text)
    && balanced(u.text)
    && !/:$/.test(u.text)
    && /^[A-ZÀ-Úa-zà-ú]/.test(u.text);
}

mkdirSync(OUT_DIR, { recursive: true });
const checkedAt = new Date().toISOString().slice(0, 10);
const index = [];
let grand = 0;

for (const d of DIPLOMAS) {
  const all = extractUnits(d, await loadHtml(d, SRC_DIR));
  // Referência repetida indica versões concorrentes do mesmo dispositivo no HTML;
  // na dúvida sobre qual é a vigente, descarta todas.
  const refCount = new Map();
  for (const u of all) refCount.set(u.ref, (refCount.get(u.ref) ?? 0) + 1);
  const inFocus = u => !d.focus || d.focus.some(([a, b]) => u.artNumber >= a && u.artNumber <= b);

  const leads = [];
  const seen = new Set();
  const units = [];
  for (const u of all) {
    if (refCount.get(u.ref) > 1 || !inFocus(u) || !usable(u) || seen.has(u.text)) continue;
    // Inciso ou alínea sem o caput que o introduz é um fragmento sem sentido: só entra com contexto.
    const fragment = /^[a-zà-ú]/.test(u.text) || /, [IVXLC]+(-[A-Z])?(, "[a-z]")?$/.test(u.ref);
    if (fragment && (!u.lead || u.lead.length > MAX_LEAD)) continue;
    const cuts = findCuts(u.text);
    if (!cuts.length) continue;
    seen.add(u.text);
    let l;
    if (u.lead && u.lead.length <= MAX_LEAD) {
      l = leads.indexOf(u.lead);
      if (l < 0) l = leads.push(u.lead) - 1;
    }
    units.push({ r: u.ref, t: u.text, ...(l !== undefined ? { l } : {}), c: cuts.map(c => [c.at, c.len, KIND_CODE[c.kind], c.alts]) });
  }

  writeFileSync(`${OUT_DIR}/${d.id}.json`, JSON.stringify({ id: d.id, leads, units }));
  index.push({ id: d.id, name: d.name, short: d.short, category: d.category, url: d.url, count: units.length, checkedAt });
  grand += units.length;
  const kinds = units.flatMap(u => u.c.map(c => c[2])).reduce((acc, k) => ({ ...acc, [k]: (acc[k] ?? 0) + 1 }), {});
  console.log(`${d.id.padEnd(13)} ${String(units.length).padStart(4)} dispositivos de ${all.length}  ${JSON.stringify(kinds)}`);
}

writeFileSync(`${OUT_DIR}/index.json`, JSON.stringify(index, null, 2) + "\n");
console.log(`total: ${grand} dispositivos`);
