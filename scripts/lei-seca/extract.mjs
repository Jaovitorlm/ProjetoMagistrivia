// Converte o HTML compilado do Planalto em dispositivos (caput, inciso,
// parágrafo, alínea) com o texto vigente, sem trechos riscados nem notas de
// alteração. Baixa o HTML para tmp/leis/ se ainda não existir.
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";

const ENTITIES = { nbsp: " ", amp: "&", lt: "<", gt: ">", quot: '"', ordm: "º", ordf: "ª", sect: "§", ndash: "–", mdash: "—", laquo: "«", raquo: "»", deg: "°" };

export async function loadHtml(diploma, dir) {
  const file = `${dir}/${diploma.id}.htm`;
  if (!existsSync(file)) {
    mkdirSync(dir, { recursive: true });
    const res = await fetch(diploma.url, { headers: { "User-Agent": "Mozilla/5.0" } });
    if (!res.ok) throw new Error(`${diploma.id}: HTTP ${res.status}`);
    writeFileSync(file, Buffer.from(await res.arrayBuffer()));
  }
  const bytes = readFileSync(file);
  // O Planalto publica em windows-1252; o CNJ, em UTF-8.
  try {
    return new TextDecoder("utf-8", { fatal: true }).decode(bytes);
  } catch {
    return new TextDecoder("windows-1252").decode(bytes);
  }
}

function htmlToLines(html) {
  // Quebras de linha do HTML não separam dispositivos; só as tags de bloco separam.
  const t = html
    .replace(/\s+/g, " ")
    .replace(/<!--[\s\S]*?-->/g, "")
    .replace(/<(script|style|head)[\s\S]*?<\/\1>/gi, "")
    // Texto revogado ou em redação anterior aparece riscado.
    .replace(/<(strike|s|del)\b[\s\S]*?<\/\1>/gi, "")
    .replace(/<span[^>]*line-through[^>]*>[\s\S]*?<\/span>/gi, "")
    .replace(/<sup>\s*(o|º)\s*<\/sup>/gi, "º")
    .replace(/<sup>\s*(a|ª)\s*<\/sup>/gi, "ª")
    .replace(/<\/?(p|br|div|tr|li|h\d|table|center)\b[^>]*>/gi, "\n")
    .replace(/<p(?=<)/gi, "\n")
    .replace(/<[^>]+>/g, " ")
    .replace(/&(#\d+|#x[0-9a-f]+|[a-z]+);/gi, (m, e) => {
      if (e[0] === "#") return String.fromCodePoint(e[1] === "x" || e[1] === "X" ? parseInt(e.slice(2), 16) : parseInt(e.slice(1), 10));
      return ENTITIES[e.toLowerCase()] ?? m;
    });
  return t.split("\n")
    .map(l => l.replace(/\s+/g, " ").trim())
    // "<strong>A</strong>rt. 107" vira "A rt. 107" e o artigo se perderia.
    .map(l => l.replace(/^A rt\./, "Art."))
    .filter(Boolean);
}

// Notas do Planalto sobre alterações: "(Redação dada pela Lei nº ...)", "(Incluído pela ...)" etc.
const NOTE = /\((?:\s*)(?:Reda[çc][ãa]o|Inclu[íi]d[oa]|Acrescid[oa]|Acrescentad[oa]|Revogad[oa]|Vide|Renumerad[oa]|Regulamento|Regulamenta[çc][ãa]o|Promulga[çc][ãa]o|Vig[êe]ncia|Produ[çc][ãa]o de efeito|Express[ãa]o|Declara[çc][ãa]o|Norma|Suspens|Execu[çc][ãa]o suspensa|Revoga[çc][ãa]o|Texto|Par[áa]grafo [úu]nico renumerado|Artigo|Retifica|Convers[ãa]o|Transformad|ADI|ADC|ADPF|Emenda|Lei n|Decreto|Medida Provis|V\.|Ver )[^()]*(?:\([^()]*\)[^()]*)*\)/gi;

function clean(text) {
  return text.replace(NOTE, "").replace(/\s+/g, " ").replace(/\s+([,.;:])/g, "$1").trim();
}

const ART = /^Art\.\s*(\d+(?:\.\d+)?)\s*(º|°|o)?\s*(-[A-Z]+)?\s*[.\-–]?\s*(.*)$/;
const PARAG = /^(§\s*\d+\s*(?:º|°|o)?(?:-[A-Z])?|Par[áa]grafo [úu]nico)\s*[.\-–]?\s*(.*)$/i;
const INCISO = /^([IVXLC]+(?:-[A-Z])?)\s*[-–—]\s*(.*)$/;
const ALINEA = /^([a-z])\)\s*(.*)$/;

export function extractUnits(diploma, html) {
  let lines = htmlToLines(html);
  if (diploma.startAt) {
    const begin = lines.findIndex(l => diploma.startAt.test(l));
    if (begin >= 0) lines = lines.slice(begin);
  }
  if (diploma.stopAt) {
    const stop = lines.findIndex(l => diploma.stopAt.test(l));
    if (stop > 0) lines = lines.slice(0, stop);
  }
  const units = [];
  let art = null, artNumber = 0, inciso = null, parag = null;
  let current = null, head = null, incisoUnit = null;
  const push = (ref, text, isHead, lead = head) => {
    current = { ref, artNumber, text, lead: isHead ? null : lead };
    units.push(current);
    if (isHead) head = current;
    return current;
  };
  for (const line of lines) {
    let m;
    if ((m = ART.exec(line))) {
      artNumber = Number(m[1].replace(/\./g, ""));
      art = artNumber + (artNumber < 10 ? "º" : "") + (m[3] ?? "");
      inciso = null; parag = null;
      push(`art. ${art}`, m[4], true);
    } else if (!art) {
      continue;
    } else if ((m = PARAG.exec(line))) {
      parag = /^par/i.test(m[1]) ? "parágrafo único" : m[1].replace(/\s+/g, "").replace("§", "§ ").replace(/(o|°|º)$/, "º");
      inciso = null;
      push(`art. ${art}, ${parag}`, m[2], true);
    } else if ((m = INCISO.exec(line))) {
      inciso = m[1];
      incisoUnit = push(`art. ${art}, ${parag ? parag + ", " : ""}${inciso}`, m[2], false);
    } else if ((m = ALINEA.exec(line)) && inciso) {
      // A alínea depende do caput e do inciso que a introduz ("a perda de cargo...:").
      push(`art. ${art}, ${parag ? parag + ", " : ""}${inciso}, "${m[1]}"`, m[2], false, { chain: [head, incisoUnit] });
    } else if (current && /^[a-zà-ú,;(]/.test(line) && !/[.;:]$/.test(current.text)) {
      // Continuação de um dispositivo que foi quebrado em duas linhas.
      current.text += " " + line;
    }
  }
  // Dispositivos que abrem uma lista (caput ou parágrafo terminado em ":") servem de
  // contexto para os incisos; os demais não precisam de contexto.
  const opens = u => u && /:$/.test(clean(u.text)) ? clean(u.text) : null;
  const leadOf = lead => {
    if (!lead?.chain) return opens(lead);
    const parts = lead.chain.map(opens);
    return parts.every(Boolean) ? parts.join(" ") : null;
  };
  return units
    .map(u => ({ ref: u.ref, artNumber: u.artNumber, text: clean(u.text), lead: leadOf(u.lead) }))
    .filter(u => u.text.length > 0);
}
