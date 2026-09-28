import { useCallback, useState } from "react";
import type { CategoryId, PlayerStats } from "../types";
import { loadStats, recordAnswer, recordMatchResult, saveStats } from "./persistence";

export function useStats() {
  const [stats, setStats] = useState<PlayerStats>(() => loadStats());

  const registerAnswer = useCallback((category: CategoryId, correct: boolean) => {
    setStats((prev) => {
      const next = recordAnswer(prev, category, correct);
      saveStats(next);
      return next;
    });
  }, []);

  const registerMatchResult = useCallback((won: boolean) => {
    setStats((prev) => {
      const next = recordMatchResult(prev, won);
      saveStats(next);
      return next;
    });
  }, []);

  return { stats, registerAnswer, registerMatchResult };
}
