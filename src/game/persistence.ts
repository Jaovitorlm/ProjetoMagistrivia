import { CATEGORY_ORDER } from "../data/categories";
import type { CategoryId, PlayerStats } from "../types";

export const STATS_STORAGE_KEY = "magistrivia:stats:v1";

function emptyStats(): PlayerStats {
  const perCategory = CATEGORY_ORDER.reduce(
    (acc, id) => {
      acc[id] = { correct: 0, total: 0 };
      return acc;
    },
    {} as Record<CategoryId, { correct: number; total: number }>,
  );
  return {
    matchesPlayed: 0,
    matchesWon: 0,
    currentWinStreak: 0,
    bestWinStreak: 0,
    totalCorrect: 0,
    totalAnswered: 0,
    perCategory,
  };
}

export function loadStats(): PlayerStats {
  try {
    const raw = localStorage.getItem(STATS_STORAGE_KEY);
    if (!raw) return emptyStats();
    const parsed = JSON.parse(raw) as PlayerStats;
    const base = emptyStats();
    return {
      ...base,
      ...parsed,
      perCategory: { ...base.perCategory, ...parsed.perCategory },
    };
  } catch {
    return emptyStats();
  }
}

export function saveStats(stats: PlayerStats): void {
  try {
    localStorage.setItem(STATS_STORAGE_KEY, JSON.stringify(stats));
  } catch {
    /* localStorage indisponível (modo privado etc.) — progresso não persiste nesta sessão */
  }
}

export function recordAnswer(
  stats: PlayerStats,
  category: CategoryId,
  correct: boolean,
): PlayerStats {
  const next: PlayerStats = {
    ...stats,
    totalAnswered: stats.totalAnswered + 1,
    totalCorrect: stats.totalCorrect + (correct ? 1 : 0),
    perCategory: {
      ...stats.perCategory,
      [category]: {
        correct: stats.perCategory[category].correct + (correct ? 1 : 0),
        total: stats.perCategory[category].total + 1,
      },
    },
  };
  return next;
}

export function recordMatchResult(
  stats: PlayerStats,
  won: boolean,
): PlayerStats {
  const currentWinStreak = won ? stats.currentWinStreak + 1 : 0;
  return {
    ...stats,
    matchesPlayed: stats.matchesPlayed + 1,
    matchesWon: stats.matchesWon + (won ? 1 : 0),
    currentWinStreak,
    bestWinStreak: Math.max(stats.bestWinStreak, currentWinStreak),
  };
}
