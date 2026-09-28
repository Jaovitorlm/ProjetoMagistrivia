import { useEffect, useRef, useState } from "react";
import type { Question, QuestionSession } from "../types";
import { CATEGORIES } from "../data/categories";
import { POWERUP_COST, spend, useProgress } from "../game/progress";
import { buzz, play } from "../game/sfx";
import QuestionReviewFlag from "./QuestionReviewFlag";
import { CoinIcon } from "./app/icons";
import "./QuestionPanel.css";

const EXTRA_TIME = 30;

function formatTime(seconds: number): string {
  const m = Math.floor(seconds / 60);
  const s = seconds % 60;
  return `${m}:${String(s).padStart(2, "0")}`;
}

interface QuestionPanelProps {
  question: Question;
  isCrownAttempt: boolean;
  interactive: boolean;
  revealed: boolean;
  chosenIndex: number | null;
  onAnswer: (index: number) => void;
  onSkip: () => void;
  session: QuestionSession;
  onSessionChange: (session: QuestionSession) => void;
}

export default function QuestionPanel({ question, isCrownAttempt, interactive, revealed, chosenIndex, onAnswer, onSkip, session, onSessionChange }: QuestionPanelProps) {
  const [now, setNow] = useState(Date.now);
  const timeLeft = Math.max(0, Math.ceil((session.deadline - now) / 1000));
  const { limit, hidden } = session;
  const [poor, setPoor] = useState<string | null>(null);
  const answeredRef = useRef(false);
  const resultRef = useRef<HTMLDivElement>(null);
  const coins = useProgress().coins;

  useEffect(() => { window.scrollTo({ top: 0, behavior: "instant" }); }, []);

  useEffect(() => {
    if (!revealed) return;
    const correct = chosenIndex === question.correctIndex;
    resultRef.current?.scrollIntoView({ block: "center", behavior: "smooth" });
    play(correct ? "correct" : "wrong");
    buzz(correct ? 30 : [40, 50, 40]);
  }, [revealed, chosenIndex, question.correctIndex]);

  useEffect(() => {
    if (!interactive || revealed) return;
    if (timeLeft <= 0) {
      if (!answeredRef.current) {
        answeredRef.current = true;
        onAnswer(-1);
      }
      return;
    }
    const t = setInterval(() => setNow(Date.now()), 250);
    return () => clearInterval(t);
  }, [timeLeft, interactive, revealed, onAnswer]);

  const category = CATEGORIES[question.category];
  const correct = chosenIndex === question.correctIndex;
  const active = interactive && !revealed;

  function handlePick(idx: number) {
    if (!active || answeredRef.current) return;
    answeredRef.current = true;
    play("tap");
    onAnswer(idx); // O motor confere o prazo no instante em que recebe a resposta.
  }

  function buyPowerup(kind: keyof typeof POWERUP_COST, apply: () => void) {
    if (!active || answeredRef.current || Date.now() >= session.deadline) return;
    if (!spend(POWERUP_COST[kind])) {
      setPoor(kind);
      play("wrong");
      setTimeout(() => setPoor(null), 600);
      return;
    }
    play("coin");
    apply();
  }

  const eliminate = () => buyPowerup("eliminate", () => {
    const wrong = question.options.map((_, i) => i).filter(i => i !== question.correctIndex);
    const shuffled = wrong.sort(() => Math.random() - 0.5);
    onSessionChange({ ...session, hidden: shuffled.slice(0, 2) });
  });
  const addTime = () => buyPowerup("time", () => {
    onSessionChange({ ...session, deadline: session.deadline + EXTRA_TIME * 1000, limit: session.limit + EXTRA_TIME });
  });
  const skip = () => buyPowerup("skip", () => {
    answeredRef.current = true;
    onSkip();
  });

  const low = timeLeft <= 15;

  return (
    <div className="qp" style={{ ["--cat-color" as string]: category.color }}>
      <header className="qp-head">
        <img className="qp-avatar" src={category.character.portrait} alt="" width={52} height={52} />
        <div className="qp-head-text">
          <strong>{category.shortName}</strong>
          <span>{isCrownAttempt ? `Acerte para conquistar ${category.character.name}!` : `com ${category.character.name}`}</span>
        </div>
        {isCrownAttempt && <span className="qp-crown-badge" aria-hidden="true">♛</span>}
      </header>

      {active && (
        <div className="qp-timer" role="timer" aria-label={`Tempo restante: ${formatTime(timeLeft)}`} data-low={low || undefined}>
          <div className="qp-timer-fill" style={{ width: `${(timeLeft / limit) * 100}%` }} />
          <span>{formatTime(timeLeft)}</span>
        </div>
      )}

      <article className="qp-question card">
        {question.question.split(/\s+(?=(?:I|II|III|IV|V|VI)\.\s)/).map((paragraph, index) => <p key={index}>{paragraph}</p>)}
      </article>

      <div className="qp-options" role="group" aria-label={revealed ? "Alternativas corrigidas" : "Escolha uma alternativa"}>
        {question.options.map((opt, idx) => {
          if (hidden.includes(idx) && !revealed) return null;
          let state = "";
          if (revealed) {
            if (idx === question.correctIndex) state = "correct";
            else if (idx === chosenIndex) state = "wrong";
            else state = "dim";
          }
          return (
            <button key={idx} type="button" className={`qp-option${state ? ` is-${state}` : ""}`} onClick={() => handlePick(idx)} disabled={!active}>
              <span className="qp-option-letter">{String.fromCharCode(65 + idx)}</span>
              <span className="qp-option-text">{opt}</span>
            </button>
          );
        })}
      </div>

      {active && (
        <div className="qp-powerups" aria-label="Ajudas">
          <PowerupButton label="Eliminar 2" icon="✂" cost={POWERUP_COST.eliminate} onClick={eliminate} disabled={hidden.length > 0 || coins < POWERUP_COST.eliminate} shake={poor === "eliminate"} />
          <PowerupButton label={`+${EXTRA_TIME}s`} icon="⏱" cost={POWERUP_COST.time} onClick={addTime} disabled={coins < POWERUP_COST.time} shake={poor === "time"} />
          <PowerupButton label="Pular" icon="⤼" cost={POWERUP_COST.skip} onClick={skip} disabled={coins < POWERUP_COST.skip} shake={poor === "skip"} />
        </div>
      )}

      {revealed && (
        <div ref={resultRef} className={`qp-result ${correct ? "is-success" : "is-fail"}`} role="status">
          <strong>{correct ? (isCrownAttempt ? `${category.character.name} entrou para o time!` : "Resposta certa!") : chosenIndex === -1 ? "O tempo acabou!" : "Não foi dessa vez"}</strong>
          <span>{correct ? "Continue para girar de novo." : `A correta era a ${String.fromCharCode(65 + question.correctIndex)}. A vez passa para o adversário.`}</span>
        </div>
      )}

      {revealed && (
        <details className="qp-source card">
          <summary>Fonte da questão e revisão</summary>
          <p>
            {question.source.banca} — {question.source.prova} ({question.source.ano})
            {question.source.questionNumber && <> · Questão {question.source.questionNumber} · {question.source.booklet}</>}
          </p>
          {question.source.url && (
            <p className="qp-source-links">
              <a href={question.source.url} target="_blank" rel="noopener noreferrer">Consultar prova ↗</a>
              {question.source.answerKeyUrl && <a href={question.source.answerKeyUrl} target="_blank" rel="noopener noreferrer">Gabarito oficial ↗</a>}
            </p>
          )}
          <QuestionReviewFlag question={question} chosenIndex={chosenIndex} />
        </details>
      )}
    </div>
  );
}

function PowerupButton({ label, icon, cost, onClick, disabled, shake }: { label: string; icon: string; cost: number; onClick: () => void; disabled: boolean; shake: boolean }) {
  return (
    <button type="button" className="qp-powerup" onClick={onClick} disabled={disabled} data-shake={shake || undefined} aria-label={`${label} por ${cost} Honorários`}>
      <span className="qp-powerup-icon" aria-hidden="true">{icon}</span>
      <span className="qp-powerup-label">{label}</span>
      <span className="qp-powerup-cost" aria-hidden="true"><CoinIcon size={15} />{cost}</span>
    </button>
  );
}
