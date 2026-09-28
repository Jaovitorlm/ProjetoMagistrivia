import { useCallback, useEffect, useRef, useState } from "react";
import DashboardScreen from "./components/screens/DashboardScreen";
import MatchScreen from "./components/screens/MatchScreen";
import MatchEndScreen from "./components/screens/MatchEndScreen";
import ReviewScreen from "./components/screens/ReviewScreen";
import { useMatchEngine } from "./game/useMatchEngine";
import { useStats } from "./game/useStats";
import {
  createMatch,
  deleteMatch,
  loadMatches,
  resolvePendingBotTurns,
  saveMatches,
} from "./game/matches";
import type { CategoryId, Match } from "./types";

const POLL_INTERVAL_MS = 5000;

interface MatchContainerProps {
  match: Match;
  registerAnswer: (category: CategoryId, correct: boolean) => void;
  registerMatchResult: (won: boolean) => void;
  onExit: () => void;
  onRematch: () => void;
}

function MatchContainer({
  match,
  registerAnswer,
  registerMatchResult,
  onExit,
  onRematch,
}: MatchContainerProps) {
  const { state, requestSpin, wheelLanded, selectCrownCategory, answer, advance } =
    useMatchEngine(match);

  const resultRecorded = useRef(false);

  useEffect(() => {
    if (
      (state.phase === "question-result" || state.phase === "crown-result") &&
      state.lastAnswer &&
      state.currentCategory
    ) {
      registerAnswer(state.currentCategory, state.lastAnswer.correct);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [state.phase]);

  useEffect(() => {
    if (state.match.status === "finished" && !resultRecorded.current) {
      resultRecorded.current = true;
      registerMatchResult(state.match.winner === "player");
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [state.match.status, state.match.winner]);

  useEffect(() => {
    if (state.pendingExit) onExit();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [state.pendingExit]);

  if (state.phase === "match-end") {
    return (
      <MatchEndScreen
        winner={state.match.winner ?? "bot"}
        player={state.match.player}
        botParticipant={state.match.botParticipant}
        onRematch={onRematch}
        onMenu={onExit}
      />
    );
  }

  return (
    <MatchScreen
      state={state}
      onBack={onExit}
      onSpinRequest={requestSpin}
      onSpinComplete={wheelLanded}
      onPickCrownCategory={selectCrownCategory}
      onAnswer={answer}
      onAdvance={advance}
    />
  );
}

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

  const openMatch = openMatchId ? matches.find((m) => m.id === openMatchId) : undefined;

  if (showReview) return <ReviewScreen onBack={() => setShowReview(false)} />;

  if (openMatchId && openMatch) {
    return (
      <MatchContainer
        key={openMatchId}
        match={openMatch}
        registerAnswer={registerAnswer}
        registerMatchResult={registerMatchResult}
        onExit={handleBackToDashboard}
        onRematch={handleNewMatch}
      />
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
