import { useEffect, useRef, useState } from "react";
import { CATEGORIES } from "../../data/categories";
import { loadPool, makeItem, type LeiSecaItem, type LeiSecaPool } from "../../game/leiSeca";
import { recordInfiniteAnswer, useProgress } from "../../game/progress";
import { play } from "../../game/sfx";
import { ClozeCard, Correction, SwipeCard, type Answered, type LeiSecaRoundConfig } from "./LeiSecaGame";

/** Sem cronômetro. Sequência persistida por tema; recordes separados do modo de 60s. */
export default function LeiSecaInfinite({ config, onExit }: { config: LeiSecaRoundConfig; onExit: () => void }) {
  const p = useProgress();
  const [pool, setPool] = useState<LeiSecaPool | null>(null);
  const [item, setItem] = useState<LeiSecaItem | null>(null);
  const [feedback, setFeedback] = useState<Answered | null>(null);
  const [error, setError] = useState(false);
  const [keyNotice, setKeyNotice] = useState(false);
  const recent = useRef(new Set<string>());
  const answeredItem = useRef<string | null>(null);
  const category = config.category!;
  const streak = p.daily.infiniteStreaks[category] ?? 0;
  const hasKey = p.daily.keys.includes(category);

  useEffect(() => {
    let alive = true;
    loadPool(config.diplomaIds).then(loaded => {
      if (!alive) return;
      setPool(loaded);
      const first = makeItem(loaded, recent.current);
      recent.current.add(first.diploma.id + first.ref);
      setItem(first);
    }).catch(() => { if (alive) setError(true); });
    return () => { alive = false; };
  }, [config.diplomaIds]);

  function next() {
    if (!pool) return;
    const nextItem = makeItem(pool, recent.current);
    recent.current.add(nextItem.diploma.id + nextItem.ref);
    if (recent.current.size > 40) recent.current.delete(recent.current.values().next().value!);
    setItem(nextItem);
    setFeedback(null);
  }

  function answer(chosen: string, correct: boolean) {
    if (!item || feedback || answeredItem.current === item.key) return;
    answeredItem.current = item.key;
    const earned = recordInfiniteAnswer(category, correct);
    setKeyNotice(earned);
    play(correct ? "correct" : "wrong");
    if (correct) next();
    else setFeedback({ item, correct, chosen });
  }

  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      if (e.repeat || e.target instanceof HTMLButtonElement) return;
      if (feedback && e.key === "Enter") { e.preventDefault(); next(); return; }
      if (!item || feedback) return;
      if (item.type === "certo-errado") {
        if (e.key === "ArrowRight") { e.preventDefault(); answer("Certo", item.isTrue); }
        if (e.key === "ArrowLeft") { e.preventDefault(); answer("Errado", !item.isTrue); }
      } else {
        const i = Number(e.key) - 1;
        if (i >= 0 && i < item.options.length) answer(item.options[i], i === item.answer);
      }
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  });

  return <div className="ls-game" style={{ ["--ls-color" as string]: config.color }}>
    <header className="ls-header">
      <button type="button" className="ls-close" onClick={onExit} aria-label="Voltar às disciplinas">✕</button>
      <strong className="infinite-title">Lei Seca · Infinito</strong>
      <span className="infinite-count">{streak} seguidas</span>
    </header>
    <div className="ls-subheader infinite-subheader"><span>{CATEGORIES[category].shortName}</span><span>Melhor sequência: {p.infinite.bestByCategory[category] ?? 0}</span></div>
    <main className="ls-stage">
      <section className="infinite-progress card" aria-label="Progresso da chave">
        <strong>{hasKey ? "Chave do dia conquistada" : `${Math.min(streak, 10)}/10 para a chave do tema`}</strong>
        <div className="progress-track" role="progressbar" aria-label="Acertos para conquistar a chave" aria-valuemin={0} aria-valuemax={10} aria-valuenow={hasKey ? 10 : Math.min(streak, 10)}><div className="progress-fill" style={{ width: `${hasKey ? 100 : Math.min(streak, 10) * 10}%` }} /></div>
        <p>Sem limite de tempo. Errar zera a sequência, mas preserva a chave já conquistada. Você pode sair e continuar hoje. Chaves e sequências reiniciam à meia-noite.</p>
      </section>
      {keyNotice && <p className="infinite-key-notice" role="status">Chave conquistada! Volte às disciplinas para buscar as outras.</p>}
      {error ? <p className="ls-status">Não foi possível carregar esta disciplina. Volte e tente novamente.</p> : !item ? <p className="ls-status">Carregando questões…</p> : item.type === "certo-errado"
        ? <SwipeCard key={item.key} item={item} disabled={!!feedback} onAnswer={answer} />
        : <ClozeCard key={item.key} item={item} disabled={!!feedback} onAnswer={answer} chosen={feedback?.chosen} />}
      {feedback && <Correction answered={feedback} onContinue={next} timed={false} />}
    </main>
    {item?.type === "certo-errado" && !feedback && <footer className="ls-actions">
      <button type="button" className="btn btn--red btn--big" onClick={() => answer("Errado", !item.isTrue)}>✗ Errado</button>
      <button type="button" className="btn btn--green btn--big" onClick={() => answer("Certo", item.isTrue)}>✓ Certo</button>
    </footer>}
  </div>;
}
