import { useEffect, useId, useRef, useState } from "react";
import type { Question } from "../types";
import { CATEGORIES } from "../data/categories";
import CharacterAvatar from "./CharacterAvatar";
import QuestionReviewFlag from "./QuestionReviewFlag";
import "./QuestionPanel.css";

const TIME_LIMIT = 120;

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
}

export default function QuestionPanel({
  question,
  isCrownAttempt,
  interactive,
  revealed,
  chosenIndex,
  onAnswer,
}: QuestionPanelProps) {
  const [timeLeft, setTimeLeft] = useState(TIME_LIMIT);
  const id = useId();
  const feedbackRef = useRef<HTMLDivElement>(null);
  const answeredRef = useRef(false);

  useEffect(() => { window.scrollTo({ top: 0, behavior: "instant" }); }, []);
  useEffect(() => {
    if (revealed) feedbackRef.current?.scrollIntoView({ block: "nearest", behavior: "instant" });
  }, [revealed]);

  useEffect(() => {
    if (!interactive || revealed) return;
    if (timeLeft <= 0) {
      if (!answeredRef.current) {
        answeredRef.current = true;
        onAnswer(-1);
      }
      return;
    }
    const t = setTimeout(() => setTimeLeft((s) => s - 1), 1000);
    return () => clearTimeout(t);
  }, [timeLeft, interactive, revealed, onAnswer]);

  const category = CATEGORIES[question.category];
  const correct = chosenIndex === question.correctIndex;

  function handlePick(idx: number) {
    if (!interactive || revealed || answeredRef.current) return;
    answeredRef.current = true;
    onAnswer(idx);
  }

  return (
    <div className="question-panel" style={{ ["--cat-color" as string]: category.color }}>
      <div className="question-panel-header">
        <div className="question-guide">
          <CharacterAvatar category={question.category} size={40} />
          <div><strong>{category.character.name} <span className="question-guide-category">· {category.shortName}</span></strong><span>{isCrownAttempt ? "Acerte para conquistar este personagem" : "Uma questão por vez. Você está avançando."}</span></div>
        </div>
        {interactive && !revealed && (
          <span className="question-panel-timer" role="timer" aria-label={`Tempo restante: ${formatTime(timeLeft)}`}>{formatTime(timeLeft)}</span>
        )}
        {!interactive && !revealed && (
          <span className="question-panel-timer question-panel-timer--thinking">
            pensando…
          </span>
        )}
      </div>
      {interactive && !revealed && (
        <div className="question-panel-timerbar">
          <div
            className="question-panel-timerbar-fill"
            style={{ width: `${(timeLeft / TIME_LIMIT) * 100}%` }}
          />
        </div>
      )}
      <section className="question-reading" aria-labelledby={`${id}-reading`}>
        <div className="question-section-heading"><h2 id={`${id}-reading`} tabIndex={-1}>Enunciado</h2><a className="question-jump" href={`#${id}-answers`}>Ir às alternativas ↓</a></div>
        <div className="question-panel-text">{question.question.split(/\s+(?=(?:I|II|III|IV|V|VI)\.\s)/).map((paragraph, index) => <p key={index}>{paragraph}</p>)}</div>
      </section>
      <section className="question-panel-options" aria-labelledby={`${id}-answers`}>
        <div className="question-section-heading"><h2 id={`${id}-answers`} tabIndex={-1}>{revealed ? "Confira as alternativas" : "Qual é a sua resposta?"}</h2><a className="question-jump" href={`#${id}-reading`}>Reler enunciado ↑</a></div>
        {question.options.map((opt, idx) => {
          let state = "";
          if (revealed) {
            if (idx === question.correctIndex) state = "correct";
            else if (idx === chosenIndex) state = "wrong";
          } else if (idx === chosenIndex) {
            state = "picked";
          }
          return (
            <button
              key={idx}
              type="button"
              className={`question-panel-option${state ? ` is-${state}` : ""}`}
              onClick={() => handlePick(idx)}
              disabled={!interactive || revealed}
            >
              <span className="question-panel-option-letter">
                {String.fromCharCode(65 + idx)}
              </span>
              <span>{opt}</span>
            </button>
          );
        })}
      </section>
      {revealed && (
        <div ref={feedbackRef} className={`question-feedback ${correct ? "is-success" : "is-retry"}`} role="status">
          <span className="question-feedback-icon" aria-hidden="true">{correct ? "✦" : "↗"}</span>
          <div><strong>{correct ? (isCrownAttempt ? `${category.character.name} entrou para o time!` : "Boa! Mais um passo na sua jornada.") : chosenIndex === -1 ? "O tempo acabou. Vamos aprender com esta?" : "Essa vira aprendizado. Siga em frente!"}</strong>
            <p>{correct ? (isCrownAttempt ? "Personagem conquistado. Sua coleção está crescendo!" : "Resposta certa! Continue para o próximo desafio.") : `Resposta correta: ${String.fromCharCode(65 + question.correctIndex)}. Confira a alternativa destacada e a fonte abaixo.`}</p></div>
        </div>
      )}
      {revealed && (
        <div className="question-panel-source">
          Fonte: {question.source.banca} — {question.source.prova} (
          {question.source.ano})
          {question.source.questionNumber && <span> · Questão {question.source.questionNumber} · {question.source.booklet}</span>}
          {question.source.url && <div className="question-source-links"><a href={question.source.url} target="_blank" rel="noopener noreferrer">Consultar prova ↗</a>{question.source.answerKeyUrl && <a href={question.source.answerKeyUrl} target="_blank" rel="noopener noreferrer">Gabarito oficial ↗</a>}</div>}
        </div>
      )}
      {revealed && <QuestionReviewFlag question={question} chosenIndex={chosenIndex} />}
    </div>
  );
}
