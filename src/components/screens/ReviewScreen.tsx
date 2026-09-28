import { useState } from "react";
import { loadQuestionReviews, removeQuestionReview } from "../../game/questionReviews";
import "./ReviewScreen.css";

export default function ReviewScreen({ onBack }: { onBack: () => void }) {
  const [reviews, setReviews] = useState(loadQuestionReviews);
  const [message, setMessage] = useState("");
  return <main className="review-screen">
    <button type="button" className="match-back" onClick={onBack}>← Voltar à arena</button>
    <span className="dashboard-eyebrow">REVISAR TAMBÉM É EVOLUIR</span>
    <h1>Sua central de revisão</h1>
    <p className="review-intro">Dúvidas fazem parte do caminho. Retome com calma, confira as fontes e transforme cada questão em aprendizado.</p>
    <p className="review-count">{reviews.length} {reviews.length === 1 ? "questão salva" : "questões salvas"} · Somente neste navegador</p>
    <p role="status">{message}</p>
    {reviews.length === 0 ? <div className="review-empty"><span aria-hidden="true">✧</span><h2>Um espaço para suas próximas descobertas</h2><p>Depois de responder uma questão, use “Sinalizar para revisar” para guardar dúvidas ou temas que merecem outra leitura.</p><button type="button" className="review-save" onClick={onBack}>Voltar e continuar a jornada</button></div> : reviews.map(({ question: q, chosenIndex, reason, note, savedAt }) => <article className="review-card" key={q.id}>
      <div className="review-card-heading"><span>{q.id} · {q.source.banca}</span><time dateTime={new Date(savedAt).toISOString()}>{new Date(savedAt).toLocaleDateString("pt-BR")}</time></div>
      <h2>{reason}</h2>
      {note && <blockquote className="review-annotation"><strong>Sua anotação</strong><p>{note}</p></blockquote>}
      <p className="review-question">{q.question}</p>
      <ol className="review-options" type="A">{q.options.map((option, i) => <li key={i} data-correct={i === q.correctIndex || undefined}><span>{option}</span>{i === q.correctIndex && <strong>Gabarito salvo</strong>}{i === chosenIndex && <em>Sua resposta</em>}</li>)}</ol>
      {chosenIndex === -1 && <p className="review-timeout">Você não respondeu dentro do tempo.</p>}
      <p className="review-source">{q.source.prova} ({q.source.ano}){q.source.questionNumber && ` · Questão ${q.source.questionNumber} · ${q.source.booklet}`}</p>
      <p className="review-snapshot-note">O gabarito acima é o que estava no jogo ao salvar. Compare com a publicação oficial, incluindo eventuais retificações.</p>
      <div className="review-actions">{q.source.url && <a href={q.source.url} target="_blank" rel="noopener noreferrer">Consultar prova ↗</a>}{q.source.answerKeyUrl && <a href={q.source.answerKeyUrl} target="_blank" rel="noopener noreferrer">Gabarito oficial ↗</a>}<button type="button" onClick={() => { if (removeQuestionReview(q.id)) { setReviews(loadQuestionReviews()); setMessage("Questão removida da lista. Mais um passo na sua jornada!"); } else setMessage("Não foi possível atualizar a lista. Tente novamente."); }}>Concluir revisão e remover</button></div>
    </article>)}
  </main>;
}
