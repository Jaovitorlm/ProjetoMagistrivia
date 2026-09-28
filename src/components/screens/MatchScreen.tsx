import type { CategoryId, DuelParticipant, Match, QuestionSession } from "../../types";
import type { EngineState } from "../../game/useMatchEngine";
import { CATEGORIES, CATEGORY_ORDER } from "../../data/categories";
import Wheel from "../Wheel";
import QuestionPanel from "../QuestionPanel";
import CrownSelect from "../CrownSelect";
import { BotAvatar } from "../MatchCard";
import { CrownIcon } from "../app/icons";
import "./MatchScreen.css";

interface MatchScreenProps {
  state: EngineState;
  onBack: () => void;
  onSpinRequest: () => void;
  onSpinComplete: () => void;
  onPickCrownCategory: (category: CategoryId) => void;
  onAnswer: (index: number) => void;
  onSkip: () => void;
  onQuestionSessionChange: (session: QuestionSession) => void;
  onAdvance: () => void;
}

function Slots({ p }: { p: DuelParticipant }) {
  return (
    <span className="vs-slots" aria-label={`${p.characters.length} de 5 personagens`}>
      {CATEGORY_ORDER.map(c => (
        <span key={c} className="vs-slot" data-owned={p.characters.includes(c) || undefined} style={{ ["--c" as string]: CATEGORIES[c].color }}>
          {p.characters.includes(c) && <img src={CATEGORIES[c].character.portrait} alt="" width={22} height={22} />}
        </span>
      ))}
    </span>
  );
}

function VersusBar({ match, onBack, backLocked }: { match: Match; onBack: () => void; backLocked: boolean }) {
  return (
    <header className="vs">
      <button type="button" className="vs-back" onClick={onBack} disabled={backLocked} aria-label={backLocked ? "Conclua a jogada antes de voltar" : "Voltar para as partidas"} title={backLocked ? "Conclua a jogada antes de voltar" : "Voltar para as partidas"}>‹</button>
      <div className="vs-side">
        <span className="vs-me" aria-hidden="true">Eu</span>
        <div className="vs-info">
          <span className="vs-name">Você</span>
          <Slots p={match.player} />
        </div>
      </div>
      <span className="vs-badge" aria-hidden="true">VS</span>
      <div className="vs-side vs-side--right">
        <div className="vs-info">
          <span className="vs-name">{match.bot.name}</span>
          <Slots p={match.botParticipant} />
        </div>
        <BotAvatar name={match.bot.name} seed={match.bot.avatarSeed} size={42} />
      </div>
    </header>
  );
}

export default function MatchScreen({ state, onBack, onSpinRequest, onSpinComplete, onPickCrownCategory, onAnswer, onSkip, onQuestionSessionChange, onAdvance }: MatchScreenProps) {
  const { phase, match, pendingSegment, currentQuestion, isCrownAttempt, lastAnswer } = state;

  const revealed = phase === "question-result" || phase === "crown-result";
  const showWheel = phase === "turn-idle" || phase === "wheel-spinning";
  const showQuestion = currentQuestion && (phase === "question" || phase === "question-result" || phase === "crown-question" || phase === "crown-result");

  return (
    <div className="match-screen">
      <VersusBar match={match} onBack={onBack} backLocked={phase !== "turn-idle" && phase !== "waiting"} />

      {showWheel && (
        <div className="crown-meter" aria-label={`${match.player.crownProgress} de 3 acertos para a coroa`}>
          <span>Coroa</span>
          {[0, 1, 2].map(i => <CrownIcon key={i} size={26} color={i < match.player.crownProgress ? "#ffc53d" : "rgba(255,255,255,.3)"} />)}
        </div>
      )}

      <main className="match-stage">
        {phase === "waiting" && (
          <div className="match-waiting card">
            <BotAvatar name={match.bot.name} seed={match.bot.avatarSeed} size={72} />
            <h2>{match.bot.name} está jogando…</h2>
            <p>A vez voltará para você em alguns minutos. Enquanto isso, jogue outra partida ou uma rodada de Lei Seca!</p>
            <button type="button" className="btn btn--block" onClick={onBack}>Voltar</button>
          </div>
        )}

        {showWheel && (
          <Wheel
            spinning={phase === "wheel-spinning"}
            target={pendingSegment}
            disabled={phase !== "turn-idle"}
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
            onSkip={onSkip}
            session={state.questionSession!}
            onSessionChange={onQuestionSessionChange}
          />
        )}

        {phase === "crown-select" && <CrownSelect owned={match.player.characters} onPick={onPickCrownCategory} />}
      </main>

      {revealed && (
        <div className="match-advance-bar">
          <button type="button" className={`btn btn--big btn--block ${lastAnswer?.correct ? "btn--green" : ""}`} onClick={onAdvance} autoFocus>
            {lastAnswer?.correct ? "Continuar" : "Passar a vez"}
          </button>
        </div>
      )}
    </div>
  );
}
