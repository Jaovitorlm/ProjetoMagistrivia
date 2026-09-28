import { useEffect, useRef } from "react";
import MatchScreen from "./screens/MatchScreen";
import MatchEndScreen from "./screens/MatchEndScreen";
import { useMatchEngine } from "../game/useMatchEngine";
import { grant, recordConquest, REWARDS, track } from "../game/progress";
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
  const { state, requestSpin, wheelLanded, selectCrownCategory, answer, advance, skip, updateQuestionSession } =
    useMatchEngine(match);

  const resultRecorded = useRef(match.status === "finished");
  const recordedAnswer = useRef(match.activeTurn?.phase === "question-result" || match.activeTurn?.phase === "crown-result" ? match.activeTurn.currentQuestion?.id : undefined);

  // Cada resposta conta para as estatísticas e rende Mérito/Honorários.
  useEffect(() => {
    const { phase, lastAnswer, currentCategory } = state;
    if ((phase !== "question-result" && phase !== "crown-result") || !lastAnswer || !currentCategory) return;
    if (recordedAnswer.current === state.currentQuestion?.id) return;
    recordedAnswer.current = state.currentQuestion?.id;
    registerAnswer(currentCategory, lastAnswer.correct);
    if (lastAnswer.chosenIndex >= 0) track("study-answer");
    if (!lastAnswer.correct) {
      grant({ ...REWARDS.matchWrong, silent: true });
      return;
    }
    track("match-correct");
    if (phase === "crown-result") {
      recordConquest(currentCategory);
      track("crown-won");
      grant({ coins: REWARDS.matchCorrect.coins + REWARDS.crownWon.coins, xp: REWARDS.matchCorrect.xp + REWARDS.crownWon.xp, label: "Personagem conquistado" });
    } else {
      grant({ ...REWARDS.matchCorrect, label: "Acertou" });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [state.phase]);

  useEffect(() => {
    if (state.phase === "wheel-spinning") track("spin");
  }, [state.phase]);

  useEffect(() => {
    if (state.match.status === "finished" && !resultRecorded.current) {
      resultRecorded.current = true;
      const won = state.match.winner === "player";
      registerMatchResult(won);
      grant({ ...(won ? REWARDS.matchWon : REWARDS.matchLost), label: won ? "Vitória" : "Partida encerrada" });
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
        justFinished={match.status !== "finished"}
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
      onSkip={skip}
      onQuestionSessionChange={updateQuestionSession}
      onAdvance={advance}
    />
  );
}
