import type { CategoryId } from "../../types";
import type { EngineState } from "../../game/useMatchEngine";
import PlayerHUD from "../PlayerHUD";
import Wheel from "../Wheel";
import QuestionPanel from "../QuestionPanel";
import CrownSelect from "../CrownSelect";
import "./MatchScreen.css";

interface MatchScreenProps {
  state: EngineState;
  onBack: () => void;
  onSpinRequest: () => void;
  onSpinComplete: () => void;
  onPickCrownCategory: (category: CategoryId) => void;
  onAnswer: (index: number) => void;
  onAdvance: () => void;
}

export default function MatchScreen({
  state,
  onBack,
  onSpinRequest,
  onSpinComplete,
  onPickCrownCategory,
  onAnswer,
  onAdvance,
}: MatchScreenProps) {
  const { phase, match, pendingSegment, currentQuestion, isCrownAttempt, lastAnswer } = state;

  const revealed = phase === "question-result" || phase === "crown-result";
  const showWheel = phase === "turn-idle" || phase === "wheel-spinning";
  const showQuestion =
    currentQuestion &&
    (phase === "question" ||
      phase === "question-result" ||
      phase === "crown-question" ||
      phase === "crown-result");
  const showCrownSelect = phase === "crown-select";
  const showWaiting = phase === "waiting";

  return (
    <div className="match-screen" data-question={showQuestion || undefined}>
      <button type="button" className="match-back" onClick={onBack}>
        ← Partidas
      </button>

      {showQuestion ? <div className="match-compact-score" aria-label="Placar da partida"><span>Você <strong>{match.player.characters.length}/5</strong></span><span className="match-compact-caption">personagens conquistados</span><span>{match.bot.name} <strong>{match.botParticipant.characters.length}/5</strong></span></div> : <div className="match-hud-row">
        <PlayerHUD participant={match.player} isTurn align="left" />
        <span className="match-vs">vs</span>
        <PlayerHUD
          participant={match.botParticipant}
          isTurn={false}
          align="right"
          subtitle={match.bot.bio}
        />
      </div>}

      <div className="match-stage">
        {showWaiting && (
          <div className="match-waiting">
            <p className="match-waiting-title">Aguardando {match.bot.name}…</p>
            <p className="match-waiting-sub">
              Essa partida ainda não está pronta pra você jogar de novo. Volte mais
              tarde ou jogue outra partida enquanto isso.
            </p>
          </div>
        )}

        {showWheel && (
          <Wheel
            spinning={phase === "wheel-spinning"}
            target={pendingSegment}
            disabled={phase !== "turn-idle"}
            turnLabel="Sua vez"
            onSpinRequest={onSpinRequest}
            onSpinComplete={onSpinComplete}
          />
        )}

        {showQuestion && currentQuestion && (
          <QuestionPanel
            key={currentQuestion.id}
            question={currentQuestion}
            isCrownAttempt={isCrownAttempt}
            interactive={!revealed}
            revealed={revealed}
            chosenIndex={revealed ? (lastAnswer?.chosenIndex ?? null) : null}
            onAnswer={onAnswer}
          />
        )}

        {revealed && (
          <button type="button" className="match-advance" onClick={onAdvance}>
            Continuar
          </button>
        )}

        {showCrownSelect && (
          <CrownSelect owned={match.player.characters} interactive onPick={onPickCrownCategory} />
        )}
      </div>

      {match.log.length > 0 && <details className="match-log">
        <summary>Últimos acontecimentos da partida</summary>
        {match.log.slice(-3).map((line, i) => (
          <div key={i} className="match-log-line">
            {line}
          </div>
        ))}
      </details>}
    </div>
  );
}
