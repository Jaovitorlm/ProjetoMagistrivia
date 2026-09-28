// Pontos de "pegadinha" em um dispositivo: trechos que podem ser trocados por
// uma alternativa plausível sem quebrar a frase. O texto original nunca é
// alterado aqui; cada ponto guarda a posição, o trecho literal e as alternativas.

// ---------- números por extenso (1 a 999) ----------
const UNITS = ["zero", "um", "dois", "três", "quatro", "cinco", "seis", "sete", "oito", "nove", "dez", "onze", "doze", "treze", "quatorze", "quinze", "dezesseis", "dezessete", "dezoito", "dezenove"];
const TENS = ["", "", "vinte", "trinta", "quarenta", "cinquenta", "sessenta", "setenta", "oitenta", "noventa"];
const HUNDREDS = ["", "cento", "duzentos", "trezentos", "quatrocentos", "quinhentos", "seiscentos", "setecentos", "oitocentos", "novecentos"];

export function numberToWords(n, feminine = false) {
  const fem = w => (feminine ? w.replace(/^um$/, "uma").replace(/^dois$/, "duas").replace(/entos$/, "entas") : w);
  if (n === 100) return "cem";
  const parts = [];
  const h = Math.floor(n / 100), rest = n % 100;
  if (h) parts.push(fem(HUNDREDS[h]));
  if (rest) {
    if (rest < 20) parts.push(fem(UNITS[rest]));
    else {
      const t = Math.floor(rest / 10), u = rest % 10;
      parts.push(TENS[t]);
      if (u) parts.push(fem(UNITS[u]));
    }
  }
  if (!parts.length) return "zero";
  return parts.join(" e ");
}

const WORD_VALUE = new Map();
UNITS.forEach((w, i) => WORD_VALUE.set(w, i));
TENS.forEach((w, i) => w && WORD_VALUE.set(w, i * 10));
HUNDREDS.forEach((w, i) => w && WORD_VALUE.set(w, i * 100));
for (const [a, b] of [["uma", "um"], ["duas", "dois"], ["catorze", "quatorze"], ["cinqüenta", "cinquenta"], ["cem", null], ["duzentas", "duzentos"], ["trezentas", "trezentos"]]) {
  WORD_VALUE.set(a, b === null ? 100 : WORD_VALUE.get(b));
}

export function wordsToNumber(text) {
  let total = 0;
  for (const w of text.trim().split(/\s+e\s+/)) {
    const v = WORD_VALUE.get(w);
    if (v === undefined) return null;
    total += v;
  }
  return total;
}

const NUM_WORD = [...WORD_VALUE.keys()].sort((a, b) => b.length - a.length).join("|");
const NUM_PHRASE = `(?:${NUM_WORD})(?:\\s+e\\s+(?:${NUM_WORD}))*`;

// Unidades de tempo, com singular/plural e gênero para concordar o numeral.
const TIME_UNITS = {
  dia: { plural: "dias", fem: false, pool: [2, 3, 5, 8, 10, 15, 20, 30, 45, 60, 90, 120, 180] },
  hora: { plural: "horas", fem: true, pool: [2, 6, 12, 24, 48, 72, 96] },
  mês: { plural: "meses", fem: false, pool: [1, 2, 3, 4, 6, 12, 18, 24] },
  ano: { plural: "anos", fem: false, pool: [1, 2, 3, 4, 5, 6, 8, 10, 12, 14, 15, 16, 18, 20, 21, 30, 35, 60, 65, 70, 75] },
};
const UNIT_OF = new Map();
for (const [sing, u] of Object.entries(TIME_UNITS)) {
  UNIT_OF.set(sing, { ...u, sing });
  UNIT_OF.set(u.plural, { ...u, sing });
}
const UNIT_RE = "(dias?|horas?|m[êe]s|meses|anos?)";

function nearbyAlternatives(n, pool, count = 3) {
  return pool
    .filter(v => v !== n)
    .sort((a, b) => Math.abs(Math.log(a / n)) - Math.abs(Math.log(b / n)))
    .slice(0, count);
}

function unitWord(unit, n) {
  return n === 1 ? unit.sing : unit.plural;
}

function numberCuts(text) {
  const cuts = [];
  // "10 (dez) dias"
  const withDigits = new RegExp(`\\b(\\d{1,3}) \\((${NUM_PHRASE})\\) ${UNIT_RE}\\b`, "g");
  for (const m of text.matchAll(withDigits)) {
    const n = Number(m[1]);
    const unit = UNIT_OF.get(m[3].replace("mes", "mês"));
    if (!unit || wordsToNumber(m[2]) !== n) continue;
    const alts = nearbyAlternatives(n, unit.pool).map(v => `${v} (${numberToWords(v, unit.fem)}) ${unitWord(unit, v)}`);
    cuts.push({ at: m.index, len: m[0].length, kind: "numero", alts });
  }
  // "trinta dias", "um ano"
  const wordsOnly = new RegExp(`(?<![\\wÀ-ú(])(${NUM_PHRASE}) ${UNIT_RE}\\b`, "gi");
  for (const m of text.matchAll(wordsOnly)) {
    if (cuts.some(c => m.index >= c.at && m.index < c.at + c.len)) continue;
    const words = m[1];
    const n = wordsToNumber(words.toLowerCase());
    const unit = UNIT_OF.get(m[2].toLowerCase().replace("mes", "mês"));
    if (!unit || n === null || n === 0) continue;
    // "um ano" pode ser artigo indefinido ("em um ano"); só aceita quando há número de fato.
    if (n === 1 && !/\b(de|por|até|após|em|a|no prazo de|dentro de)\s+$/i.test(text.slice(Math.max(0, m.index - 20), m.index))) continue;
    const cap = words[0] !== words[0].toLowerCase();
    const alts = nearbyAlternatives(n, unit.pool).map(v => {
      const w = numberToWords(v, unit.fem);
      return `${cap ? w[0].toUpperCase() + w.slice(1) : w} ${unitWord(unit, v)}`;
    });
    cuts.push({ at: m.index, len: m[0].length, kind: "numero", alts });
  }
  return cuts;
}

// ---------- frações e quóruns ----------
const FRACTIONS = ["um sexto", "um quinto", "um quarto", "um terço", "dois terços", "três quintos", "dois quintos", "três quartos"];
const QUORUM = [["maioria absoluta", "maioria relativa"]];

// ---------- pares de termos ----------
// Cada par é trocado nos dois sentidos. Comparação sensível a maiúsculas para
// não mexer em nomes próprios (ex.: "Superior Tribunal").
const PAIRS = [
  ["poderá", "deverá"], ["poderão", "deverão"],
  ["facultativo", "obrigatório"], ["facultativa", "obrigatória"],
  ["vedado", "permitido"], ["vedada", "permitida"], ["vedados", "permitidos"], ["vedadas", "permitidas"],
  ["reclusão", "detenção"],
  ["doloso", "culposo"], ["dolosa", "culposa"], ["dolosos", "culposos"], ["dolosas", "culposas"],
  ["absolutamente", "relativamente"],
  ["nulo", "anulável"], ["nula", "anulável"], ["nulos", "anuláveis"], ["nulas", "anuláveis"],
  ["decadência", "prescrição"],
  ["Senado Federal", "Câmara dos Deputados"],
  ["Supremo Tribunal Federal", "Superior Tribunal de Justiça"],
  ["lei complementar", "lei ordinária"],
  ["privativamente", "concorrentemente"], ["competência privativa", "competência concorrente"],
  ["mínimo", "máximo"], ["mínima", "máxima"],
  ["superior", "inferior"], ["superiores", "inferiores"],
  ["aumentada", "diminuída"], ["aumentadas", "diminuídas"], ["aumenta-se", "diminui-se"],
  ["anterior", "posterior"], ["anteriores", "posteriores"],
  ["prévia", "posterior"], ["prévio", "posterior"],
  ["natos", "naturalizados"], ["nato", "naturalizado"],
  ["inafiançável", "afiançável"], ["inafiançáveis", "afiançáveis"],
  ["imprescritível", "prescritível"], ["imprescritíveis", "prescritíveis"],
  ["incondicionada", "condicionada"],
  ["expressamente", "tacitamente"], ["expressa", "tácita"], ["expresso", "tácito"],
  ["solidariamente", "subsidiariamente"], ["solidária", "subsidiária"],
  ["Ministério Público", "Defensoria Pública"],
  ["comodato", "mútuo"],
  ["gratuita", "onerosa"], ["gratuito", "oneroso"],
  ["deferirá", "indeferirá"],
  ["interrompe", "suspende"], ["interrompida", "suspensa"],
];
const PAIR_MAP = new Map();
for (const [a, b] of PAIRS) {
  PAIR_MAP.set(a, b);
  if (!PAIR_MAP.has(b)) PAIR_MAP.set(b, a);
}
// Só no sentido de ida: a volta não tem gênero definido ("anulável" → nulo/nula)
// ou o termo tem outro sentido ("mútuo acordo", "detenção" da coisa no CC).
for (const oneWay of ["anulável", "anuláveis", "mútuo", "detenção"]) PAIR_MAP.delete(oneWay);

// Contextos em que a troca vira absurdo evidente, e não pegadinha.
const SKIP_BEFORE = /(?:salários?|artigos?|parágrafos?|incisos?|capítulos?|títulos?|dispositivos?)\s+$/i;
const SKIP_AFTER = /^\s+(?:do Trabalho|Militar|junto|do Distrito)/;

const escape = s => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
const WORD_EDGE_L = "(?<![\\wÀ-ú-])";
const WORD_EDGE_R = "(?![\\wÀ-ú-])";

function termCuts(text) {
  const cuts = [];
  const terms = [...PAIR_MAP.keys()].sort((a, b) => b.length - a.length);
  const re = new RegExp(`${WORD_EDGE_L}(${terms.map(escape).join("|")})${WORD_EDGE_R}`, "g");
  for (const m of text.matchAll(re)) {
    const before = text.slice(Math.max(0, m.index - 20), m.index);
    const after = text.slice(m.index + m[1].length, m.index + m[1].length + 20);
    if (SKIP_BEFORE.test(before) || SKIP_AFTER.test(after)) continue;
    cuts.push({ at: m.index, len: m[1].length, kind: "termo", alts: [PAIR_MAP.get(m[1])] });
  }
  const fre = new RegExp(`${WORD_EDGE_L}(${FRACTIONS.map(escape).join("|")})${WORD_EDGE_R}`, "g");
  for (const m of text.matchAll(fre)) {
    // "2/3 (dois terços)": trocar só o extenso deixaria a frase incoerente.
    if (text[m.index - 1] === "(") continue;
    // Mantém as três frações "vizinhas" como alternativas.
    const i = FRACTIONS.indexOf(m[1]);
    const near = FRACTIONS.filter(f => f !== m[1]).sort((a, b) => Math.abs(FRACTIONS.indexOf(a) - i) - Math.abs(FRACTIONS.indexOf(b) - i)).slice(0, 3);
    cuts.push({ at: m.index, len: m[1].length, kind: "fracao", alts: near });
  }
  for (const group of QUORUM) {
    for (const term of group) {
      for (const m of text.matchAll(new RegExp(`${WORD_EDGE_L}${escape(term)}${WORD_EDGE_R}`, "g"))) {
        cuts.push({ at: m.index, len: term.length, kind: "termo", alts: group.filter(t => t !== term) });
      }
    }
  }
  return cuts;
}

// ---------- negação ----------
// Tirar um "não" é a pegadinha clássica de prova. Evita locuções em que o
// "não" não nega o verbo principal.
function negationCuts(text) {
  const cuts = [];
  for (const m of text.matchAll(/(?<![\wÀ-ú])não (?!só\b|obstante\b|apenas\b|somente\b|for\b)(?=[a-zà-ú])/g)) {
    if (/\bou $/.test(text.slice(Math.max(0, m.index - 3), m.index))) continue;
    cuts.push({ at: m.index, len: 4, kind: "negacao", alts: [""] });
  }
  // Só usa a negação se houver exatamente um "não": com dois, tirar um pode manter o sentido.
  return cuts.length === 1 ? cuts : [];
}

export function findCuts(text) {
  const all = [...numberCuts(text), ...termCuts(text), ...negationCuts(text)]
    // Uma alternativa que já aparece na frase entrega a resposta ("do STF e no do STF").
    .map(c => ({ ...c, alts: c.alts.filter(a => a === "" || !text.includes(a)) }))
    .filter(c => c.alts.length > 0)
    .sort((a, b) => a.at - b.at);
  // Remove sobreposições (ex.: "mínimo" dentro de um trecho numérico).
  const out = [];
  for (const c of all) {
    const prev = out[out.length - 1];
    if (prev && c.at < prev.at + prev.len) continue;
    out.push(c);
  }
  return out;
}
