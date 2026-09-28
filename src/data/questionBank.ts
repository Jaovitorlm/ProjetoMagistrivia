import type { CategoryId, Question } from "../types";
import constitucional from "./questions/constitucional.json";
import civil from "./questions/civil.json";
import penal from "./questions/penal.json";
import administrativo from "./questions/administrativo.json";
import diversos from "./questions/diversos.json";

const RAW_BANK: Record<CategoryId, Question[]> = {
  constitucional: constitucional as Question[],
  civil: civil as Question[],
  penal: penal as Question[],
  administrativo: administrativo as Question[],
  diversos: diversos as Question[],
};

// Preserve withdrawn questions in the source archive, never in a scored match.
const BANK = Object.fromEntries(
  Object.entries(RAW_BANK).map(([category, questions]) => [category, questions.filter(q => q.status !== "annulled")]),
) as Record<CategoryId, Question[]>;

export function bankSize(category: CategoryId): number {
  return BANK[category]?.length ?? 0;
}

/** Retorna uma pergunta aleatória da categoria, evitando repetir ids já usados nesta partida. */
export function drawQuestion(
  category: CategoryId,
  usedIds: Set<string>,
): Question | null {
  const pool = BANK[category] ?? [];
  const available = pool.filter((q) => !usedIds.has(q.id));
  const source = available.length > 0 ? available : pool;
  if (source.length === 0) return null;
  const pick = source[Math.floor(Math.random() * source.length)];
  return pick;
}
