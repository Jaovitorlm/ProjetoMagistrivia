import { useId, useState } from "react";
import type { Question } from "../types";
import { loadQuestionReviews, REVIEW_REASONS, saveQuestionReview } from "../game/questionReviews";
import "./QuestionReviewFlag.css";

export default function QuestionReviewFlag({ question, chosenIndex }: { question: Question; chosenIndex: number | null }) {
  const id = useId();
  const [existing] = useState(() => loadQuestionReviews().find(r => r.question.id === question.id));
  const [reason, setReason] = useState(existing?.reason ?? REVIEW_REASONS[0]);
  const [note, setNote] = useState(existing?.note ?? "");
  const [saved, setSaved] = useState(!!existing);
  const [error, setError] = useState(false);
  const [open, setOpen] = useState(false);
  return <div className="question-review-flag">
    <button className="review-flag-toggle" type="button" aria-expanded={open} aria-controls={id} onClick={() => setOpen(s => !s)}>{saved ? "✓ Salva para revisão · editar" : "⚑ Sinalizar para revisar"}</button>
    <form id={id} hidden={!open} onSubmit={event => {
      event.preventDefault();
      const ok = saveQuestionReview({ question, chosenIndex, reason, note: note.trim(), savedAt: Date.now() });
      setError(!ok);
      if (ok) { setSaved(true); setOpen(false); }
    }}>
      <p>Encontrou algo estranho ou quer voltar a esta questão? Salve na sua central de revisão.</p>
      <label htmlFor={`${id}-reason`}>Motivo</label>
      <select id={`${id}-reason`} value={reason} onChange={e => setReason(e.target.value)}>{REVIEW_REASONS.map(r => <option key={r}>{r}</option>)}</select>
      <label htmlFor={`${id}-note`}>Sua anotação <span>(opcional)</span></label>
      <textarea id={`${id}-note`} value={note} onChange={e => setNote(e.target.value)} maxLength={1000} rows={3} placeholder="O que você quer conferir depois?" />
      <p className="review-local-note">Salvo somente neste navegador. A sinalização não altera o gabarito nem envia uma denúncia à banca.</p>
      <button className="review-save" type="submit">Salvar para depois</button>
    </form>
    <p className="review-save-status" role="status">{error ? "Não foi possível salvar neste navegador. Sua anotação continua no formulário; tente novamente." : saved ? "Disponível em Revisar questões na página inicial." : ""}</p>
  </div>;
}
