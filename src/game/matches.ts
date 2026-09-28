import { pickRandomBot, simulateBotTurn } from "./bots";
import type { DuelParticipant, Match } from "../types";

export const MATCHES_STORAGE_KEY = "magistrivia:matches:v2";

/** Faixa de "tempo de resposta" simulado do adversário antes do turno dele poder ser resolvido. */
const BOT_COOLDOWN_MIN_MS = 45_000;
const BOT_COOLDOWN_MAX_MS = 150_000;

function makeParticipant(
  id: "player" | "bot",
  name: string,
  isBot: boolean,
  avatarSeed: string,
): DuelParticipant {
  return { id, name, isBot, avatarSeed, crownProgress: 0, characters: [] };
}

export function loadMatches(): Match[] {
  try {
    const raw = localStorage.getItem(MATCHES_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw) as Match[];
    if (!Array.isArray(parsed)) return [];
    return parsed;
  } catch {
    return [];
  }
}

export function saveMatches(matches: Match[]): void {
  try {
    localStorage.setItem(MATCHES_STORAGE_KEY, JSON.stringify(matches));
  } catch {
    /* localStorage indisponível — partidas não persistem nesta sessão */
  }
}

export function createMatch(): Match {
  const bot = pickRandomBot();
  const now = Date.now();
  return {
    id: `m-${now}-${Math.random().toString(36).slice(2, 8)}`,
    createdAt: now,
    updatedAt: now,
    bot,
    player: makeParticipant("player", "Você", false, "voce"),
    botParticipant: makeParticipant("bot", bot.name, true, bot.avatarSeed),
    usedQuestionIds: [],
    status: "ongoing",
    winner: null,
    log: [],
    turn: "player",
    botTurnReadyAt: null,
    playerFirstTurnDone: false,
    botFirstTurnDone: false,
  };
}

export function upsertMatch(matches: Match[], match: Match): Match[] {
  const idx = matches.findIndex((m) => m.id === match.id);
  if (idx === -1) return [match, ...matches];
  const next = [...matches];
  next[idx] = match;
  return next;
}

export function deleteMatch(matches: Match[], id: string): Match[] {
  return matches.filter((m) => m.id !== id);
}

export function sortMatches(matches: Match[]): Match[] {
  return [...matches].sort((a, b) => {
    if (a.status !== b.status) return a.status === "ongoing" ? -1 : 1;
    if (a.status === "ongoing" && a.turn !== b.turn) return a.turn === "player" ? -1 : 1;
    return b.updatedAt - a.updatedAt;
  });
}

export function rollBotCooldownMs(): number {
  return BOT_COOLDOWN_MIN_MS + Math.random() * (BOT_COOLDOWN_MAX_MS - BOT_COOLDOWN_MIN_MS);
}

/**
 * Resolve, silenciosamente (sem narrar o que aconteceu), o turno do bot em
 * qualquer partida cujo "tempo de resposta" simulado já tenha passado.
 * Não é exposto ao jogador o que o adversário fez — só o resultado final
 * (personagens conquistados, se a partida terminou).
 */
export function resolvePendingBotTurns(matches: Match[]): Match[] {
  const now = Date.now();
  let changed = false;
  const next = matches.map((match) => {
    if (
      match.status !== "ongoing" ||
      match.turn !== "bot" ||
      match.botTurnReadyAt === null ||
      now < match.botTurnReadyAt
    ) {
      return match;
    }
    changed = true;
    const isFirstTurn = !match.botFirstTurnDone;
    const { participant } = simulateBotTurn(match.bot, match.botParticipant, isFirstTurn);
    const finished = participant.characters.length >= 5;
    const updated: Match = {
      ...match,
      botParticipant: participant,
      turn: "player",
      botTurnReadyAt: null,
      botFirstTurnDone: true,
      updatedAt: now,
      status: finished ? "finished" : "ongoing",
      winner: finished ? "bot" : match.winner,
    };
    return updated;
  });
  return changed ? next : matches;
}
