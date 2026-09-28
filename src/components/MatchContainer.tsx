import { useEffect, useRef } from "react";
import MatchScreen from "./screens/MatchScreen";
import MatchEndScreen from "./screens/MatchEndScreen";
import { useMatchEngine } from "../game/useMatchEngine";
import type { CategoryId, Match } from "../types";

// Carregado sob demanda (React.lazy em App.tsx): leva junto o motor da partida
// e o banco de questões, que respondem pela maior parte do bundle.

export interface MatchContainerProps {
  match: Match;
  registerAnswer: (category: CategoryId, correct: boolean) => void;
  registerMatchResult: (won: boolean) => void;
  onExit: () => void;
  onRematch: () => void;
}

export default function MatchContainer({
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
