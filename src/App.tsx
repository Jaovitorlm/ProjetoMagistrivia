import { lazy, Suspense, useCallback, useEffect, useState } from "react";
import DashboardScreen from "./components/screens/DashboardScreen";
import ReviewScreen from "./components/screens/ReviewScreen";
import { useStats } from "./game/useStats";
import {
  createMatch,
  deleteMatch,
  loadMatches,
  resolvePendingBotTurns,
  saveMatches,
} from "./game/matches";
import type { Match } from "./types";

const POLL_INTERVAL_MS = 5000;

// A partida (motor + banco de questões) fica num chunk separado para a tela
// inicial abrir rápido; o download começa logo após a primeira renderização.
const loadMatchContainer = () => import("./components/MatchContainer");
const MatchContainer = lazy(loadMatchContainer);

export default function App() {
  const [showReview, setShowReview] = useState(false);
  const [matches, setMatches] = useState<Match[]>(() => {
    const resolved = resolvePendingBotTurns(loadMatches());
    saveMatches(resolved);
    return resolved;
  });
  const [openMatchId, setOpenMatchId] = useState<string | null>(null);
  const { stats, registerAnswer, registerMatchResult } = useStats();

  const refreshMatches = useCallback(() => {
    const resolved = resolvePendingBotTurns(loadMatches());
    saveMatches(resolved);
    setMatches(resolved);
  }, []);

  // Enquanto o dashboard está visível, checa periodicamente se algum turno do
  // adversário já pode ser resolvido (sem o jogador precisar recarregar).
  useEffect(() => {
    if (openMatchId) return;
    const t = setInterval(refreshMatches, POLL_INTERVAL_MS);
    return () => clearInterval(t);
  }, [openMatchId, refreshMatches]);

  const handleNewMatch = useCallback(() => {
    const m = createMatch();
    const next = [m, ...loadMatches()];
    saveMatches(next);
    setMatches(next);
    setOpenMatchId(m.id);
  }, []);

  const handleOpenMatch = useCallback(
    (id: string) => {
      refreshMatches();
      setOpenMatchId(id);
    },
    [refreshMatches],
  );

  const handleBackToDashboard = useCallback(() => {
    setOpenMatchId(null);
    refreshMatches();
  }, [refreshMatches]);

  const handleDeleteMatch = useCallback((id: string) => {
    const next = deleteMatch(loadMatches(), id);
    saveMatches(next);
    setMatches(next);
  }, []);

  useEffect(() => {
    void loadMatchContainer();
  }, []);

  const openMatch = openMatchId ? matches.find((m) => m.id === openMatchId) : undefined;

  if (showReview) return <ReviewScreen onBack={() => setShowReview(false)} />;

  if (openMatchId && openMatch) {
    return (
      <Suspense fallback={<div className="app-loading" role="status">Carregando partida…</div>}>
        <MatchContainer
          key={openMatchId}
          match={openMatch}
          registerAnswer={registerAnswer}
          registerMatchResult={registerMatchResult}
          onExit={handleBackToDashboard}
          onRematch={handleNewMatch}
        />
      </Suspense>
    );
  }

  return (
    <DashboardScreen
      stats={stats}
      matches={matches}
      onNewMatch={handleNewMatch}
      onOpenMatch={handleOpenMatch}
      onDeleteMatch={handleDeleteMatch}
      onReview={() => setShowReview(true)}
    />
  );
}
