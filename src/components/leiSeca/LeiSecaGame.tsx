import { useCallback, useEffect, useRef, useState } from "react";
import { AnimatePresence, motion, useMotionValue, useTransform, type PanInfo } from "motion/react";
import { CATEGORIES } from "../../data/categories";
import { citation, comboMultiplier, loadPool, makeItem, ROUND_SECONDS, type LeiSecaItem, type LeiSecaPool } from "../../game/leiSeca";
import { getProgress, grant, recordLeiSecaRound, leiSecaReward, track } from "../../game/progress";
import { buzz, play } from "../../game/sfx";
import { celebrate } from "../../game/celebrate";
import { CoinIcon, StarIcon } from "../app/icons";
import "./LeiSecaGame.css";

export interface LeiSecaRoundConfig {
  mode?: "timed" | "infinite";
  category?: import("../../types").CategoryId;
  /** Chave do recorde (id da lei ou "geral"). */
  key: string;
  title: string;
  diplomaIds: string[];
  color: string;
}

export interface Answered {
  item: LeiSecaItem;
  correct: boolean;
  chosen: string;
}

const SWIPE_THRESHOLD = 110;
const POINTS = 10;

type Phase = "loading" | "ready" | "playing" | "feedback" | "over" | "error";

export default function LeiSecaGame({ config, onExit }: { config: LeiSecaRoundConfig; onExit: () => void }) {
  const [phase, setPhase] = useState<Phase>("loading");
  const [pool, setPool] = useState<LeiSecaPool | null>(null);
  const [item, setItem] = useState<LeiSecaItem | null>(null);
  const [timeLeft, setTimeLeft] = useState(ROUND_SECONDS * 1000);
  const [score, setScore] = useState(0);
  const [combo, setCombo] = useState(0);
  const [bestCombo, setBestCombo] = useState(0);
  const [history, setHistory] = useState<Answered[]>([]);
  const [flash, setFlash] = useState<"ok" | "bad" | null>(null);
  const [gain, setGain] = useState<{ id: number; points: number } | null>(null);
  const finishedRef = useRef(false);
  const recent = useRef(new Set<string>());
  const [previousBest, setPreviousBest] = useState(() => getProgress().leiSeca.bestByDiploma[config.key] ?? 0);

  useEffect(() => {
    let alive = true;
    loadPool(config.diplomaIds)
      .then(p => { if (alive) { setPool(p); setPhase("ready"); } })
      .catch(() => { if (alive) setPhase("error"); });
    return () => { alive = false; };
  }, [config.diplomaIds]);

  const nextItem = useCallback((p: LeiSecaPool) => {
    const it = makeItem(p, recent.current);
    recent.current.add(it.diploma.id + it.ref);
    if (recent.current.size > 40) recent.current.delete(recent.current.values().next().value!);
    setItem(it);
  }, []);

  const start = () => {
    if (!pool) return;
    play("whoosh");
    finishedRef.current = false;
    setPreviousBest(getProgress().leiSeca.bestByDiploma[config.key] ?? 0);
    setScore(0); setCombo(0); setBestCombo(0); setHistory([]); setTimeLeft(ROUND_SECONDS * 1000);
    nextItem(pool);
    setPhase("playing");
  };

  // Relógio: só corre durante "playing" (pausa na correção de um erro).
  useEffect(() => {
    if (phase !== "playing") return;
    let last = performance.now();
    const t = setInterval(() => {
      const now = performance.now();
      const dt = now - last;
      last = now;
      setTimeLeft(v => Math.max(0, v - dt));
    }, 100);
    return () => clearInterval(t);
  }, [phase]);

  const finish = useCallback(() => {
    if (finishedRef.current) return;
    finishedRef.current = true;
    setPhase("over");
    const correct = history.filter(h => h.correct).length;
    recordLeiSecaRound({ diplomaKey: config.key, score, correct, answered: history.length, bestCombo });
    if (history.length > 0) track("lei-seca-round");
    if (correct) track("lei-seca-correct", correct);
    track("lei-seca-combo", bestCombo);
    const { coins, xp } = leiSecaReward(correct, score, history.length);
    grant({ coins, xp, label: "Rodada de Lei Seca" });
    if (score > previousBest && score > 0) {
      play("win");
      celebrate();
    }
  }, [history, score, bestCombo, config.key, previousBest]);

  useEffect(() => {
    if (phase === "playing" && timeLeft <= 0) finish();
  }, [phase, timeLeft, finish]);

  const answer = useCallback((chosen: string, correct: boolean) => {
    if (phase !== "playing" || !item || !pool) return;
    track("study-answer");
    setHistory(h => [...h, { item, correct, chosen }]);
    if (correct) {
      const nextCombo = combo + 1;
      const points = POINTS * comboMultiplier(nextCombo);
      setCombo(nextCombo);
      setBestCombo(b => Math.max(b, nextCombo));
      setScore(s => s + points);
      setGain({ id: Date.now(), points });
      setFlash("ok");
      play("correct");
      buzz(20);
      setTimeout(() => setFlash(null), 350);
      nextItem(pool);
    } else {
      setCombo(0);
      setFlash("bad");
      play("wrong");
      buzz([30, 40, 30]);
      setPhase("feedback");
    }
  }, [phase, item, pool, combo, nextItem]);

  const dismissFeedback = () => {
    if (!pool) return;
    setFlash(null);
    nextItem(pool);
    setPhase("playing");
  };

  // Teclado: ← errado, → certo, 1–4 para lacunas, Enter para continuar.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (phase === "feedback" && (e.key === "Enter" || e.key === " ")) { e.preventDefault(); dismissFeedback(); return; }
      if (phase !== "playing" || !item) return;
      if (item.type === "certo-errado") {
        if (e.key === "ArrowRight") answer("Certo", item.isTrue);
        if (e.key === "ArrowLeft") answer("Errado", !item.isTrue);
      } else {
        const n = Number(e.key) - 1;
        if (n >= 0 && n < item.options.length) answer(item.options[n], n === item.answer);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  });

  const last = history[history.length - 1];
  const correctCount = history.filter(h => h.correct).length;
  const seconds = Math.ceil(timeLeft / 1000);

  return (
    <div className="ls-game" style={{ ["--ls-color" as string]: config.color }} data-flash={flash ?? undefined}>
      <header className="ls-header">
        <button type="button" className="ls-close" onClick={onExit} aria-label="Sair da rodada">✕</button>
        <div className="ls-timer" role="timer" aria-label={`${seconds} segundos restantes`}>
          <div className="ls-timer-fill" style={{ width: `${(timeLeft / (ROUND_SECONDS * 1000)) * 100}%` }} data-low={seconds <= 10 || undefined} />
          <span>{seconds}s</span>
        </div>
        <div className="ls-score" aria-label={`${score} pontos`}>
          {score}
          <AnimatePresence>{gain && <motion.span key={gain.id} className="ls-gain" initial={{ opacity: 1, y: 0 }} animate={{ opacity: 0, y: -26 }} transition={{ duration: 0.7 }}>+{gain.points}</motion.span>}</AnimatePresence>
        </div>
      </header>

      <div className="ls-subheader">
        <span className="ls-title">{config.title}</span>
        {combo >= 2 && phase !== "over" && <span className="ls-combo" key={combo}>Combo {combo} · x{comboMultiplier(combo)}</span>}
      </div>

      <main className="ls-stage">
        {phase === "loading" && <p className="ls-status">Abrindo o Vade Mecum…</p>}
        {phase === "error" && <div className="ls-status"><p>Não foi possível carregar esta lei. Verifique a conexão e tente de novo.</p><button type="button" className="btn btn--white" onClick={onExit}>Voltar</button></div>}

        {phase === "ready" && (
          <div className="ls-intro card">
            <h1>Rodada relâmpago</h1>
            <p>{ROUND_SECONDS} segundos. Diga se o texto está <strong>igual à lei</strong> ou se tem <strong>pegadinha</strong>, e complete as lacunas.</p>
            <ul>
              <li><span className="ls-key ls-key--ok">→</span> arraste para a direita: <strong>Certo</strong></li>
              <li><span className="ls-key ls-key--bad">←</span> arraste para a esquerda: <strong>Errado</strong></li>
              <li>Acertos seguidos multiplicam os pontos.</li>
            </ul>
            {previousBest > 0 && <p className="ls-best">Seu recorde: <strong>{previousBest}</strong> pontos</p>}
            <button type="button" className="btn btn--green btn--big btn--block" onClick={start} autoFocus>Começar</button>
          </div>
        )}

        {(phase === "playing" || phase === "feedback") && item && (
          <AnimatePresence mode="wait">
            {item.type === "certo-errado"
              ? <SwipeCard key={item.key} item={item} disabled={phase !== "playing"} onAnswer={answer} />
              : <ClozeCard key={item.key} item={item} disabled={phase !== "playing"} onAnswer={answer} chosen={phase === "feedback" ? last?.chosen : undefined} />}
          </AnimatePresence>
        )}

        {phase === "feedback" && last && <Correction answered={last} onContinue={dismissFeedback} />}

        {phase === "over" && (
          <Results
            score={score}
            previousBest={previousBest}
            correct={correctCount}
            answered={history.length}
            bestCombo={bestCombo}
            mistakes={history.filter(h => !h.correct).map(h => h.item)}
            onAgain={start}
            onExit={onExit}
          />
        )}
      </main>

      {phase === "playing" && item?.type === "certo-errado" && (
        <footer className="ls-actions">
          <button type="button" className="btn btn--red btn--big" onClick={() => answer("Errado", !item.isTrue)}>✗ Errado</button>
          <button type="button" className="btn btn--green btn--big" onClick={() => answer("Certo", item.isTrue)}>✓ Certo</button>
        </footer>
      )}
    </div>
  );
}

function CardHead({ item }: { item: LeiSecaItem }) {
  const cat = CATEGORIES[item.diploma.category];
  return (
    <div className="ls-card-head">
      <img src={cat.character.portrait} alt="" width={36} height={36} />
      <span className="ls-cite">{citation(item)}</span>
    </div>
  );
}

export function SwipeCard({ item, disabled, onAnswer }: { item: Extract<LeiSecaItem, { type: "certo-errado" }>; disabled: boolean; onAnswer: (chosen: string, correct: boolean) => void }) {
  const x = useMotionValue(0);
  const rotate = useTransform(x, [-220, 220], [-14, 14]);
  const okOpacity = useTransform(x, [30, SWIPE_THRESHOLD], [0, 1]);
  const badOpacity = useTransform(x, [-SWIPE_THRESHOLD, -30], [1, 0]);

  const onDragEnd = (_: unknown, info: PanInfo) => {
    if (info.offset.x > SWIPE_THRESHOLD) onAnswer("Certo", item.isTrue);
    else if (info.offset.x < -SWIPE_THRESHOLD) onAnswer("Errado", !item.isTrue);
  };

  return (
    <motion.article
      className="ls-card card"
      style={{ x, rotate }}
      drag={disabled ? false : "x"}
      dragConstraints={{ left: 0, right: 0 }}
      dragElastic={0.9}
      onDragEnd={onDragEnd}
      initial={{ scale: 0.85, opacity: 0, y: 20 }}
      animate={{ scale: 1, opacity: 1, y: 0 }}
      exit={{ opacity: 0, scale: 0.9, transition: { duration: 0.15 } }}
      transition={{ type: "spring", stiffness: 380, damping: 28 }}
      aria-label="Afirmação para julgar"
    >
      <motion.span className="ls-stamp ls-stamp--ok" style={{ opacity: okOpacity }} aria-hidden="true">CERTO</motion.span>
      <motion.span className="ls-stamp ls-stamp--bad" style={{ opacity: badOpacity }} aria-hidden="true">ERRADO</motion.span>
      <CardHead item={item} />
      <p className="ls-prompt">Segundo a letra da lei:</p>
      {item.lead && <p className="ls-lead">{item.lead}</p>}
      <p className="ls-statement">{item.statement}</p>
    </motion.article>
  );
}

export function ClozeCard({ item, disabled, chosen, onAnswer }: { item: Extract<LeiSecaItem, { type: "lacuna" }>; disabled: boolean; chosen?: string; onAnswer: (chosen: string, correct: boolean) => void }) {
  return (
    <motion.article
      className="ls-card card"
      initial={{ scale: 0.85, opacity: 0, y: 20 }}
      animate={{ scale: 1, opacity: 1, y: 0 }}
      exit={{ opacity: 0, scale: 0.9, transition: { duration: 0.15 } }}
      transition={{ type: "spring", stiffness: 380, damping: 28 }}
    >
      <CardHead item={item} />
      <p className="ls-prompt">Complete com o texto da lei:</p>
      {item.lead && <p className="ls-lead">{item.lead}</p>}
      <p className="ls-statement">{item.before}<span className="ls-blank" aria-label="lacuna">{chosen && disabled ? item.options[item.answer] : "______"}</span>{item.after}</p>
      <div className="ls-options">
        {item.options.map((opt, i) => {
          const state = disabled && chosen !== undefined ? (i === item.answer ? "correct" : opt === chosen ? "wrong" : "") : "";
          return (
            <button key={opt} type="button" className={`ls-option${state ? ` is-${state}` : ""}`} disabled={disabled} onClick={() => onAnswer(opt, i === item.answer)}>
              <span className="ls-option-key" aria-hidden="true">{i + 1}</span>{opt}
            </button>
          );
        })}
      </div>
    </motion.article>
  );
}

/** Texto literal com o trecho da pegadinha destacado. */
function LiteralWithMark({ item }: { item: LeiSecaItem }) {
  if (!item.span) return <>{item.literal}</>;
  const { at, len } = item.span;
  return <>{item.literal.slice(0, at)}<mark className="ls-mark-ok">{item.literal.slice(at, at + len)}</mark>{item.literal.slice(at + len)}</>;
}

export function Correction({ answered, onContinue, timed = true }: { answered: Answered; onContinue: () => void; timed?: boolean }) {
  const { item } = answered;
  let verdict: string;
  if (item.type === "certo-errado") {
    verdict = item.isTrue ? "O texto estava igual à lei. Era CERTO." : item.replacement ? `Pegadinha: trocaram o trecho original por “${item.replacement}”.` : "Pegadinha: tiraram um “não” do texto.";
  } else {
    verdict = `A lacuna era “${item.options[item.answer]}”.`;
  }
  return (
    <motion.div className="ls-correction card" role="alertdialog" aria-labelledby="ls-correction-title" initial={{ y: 60, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ type: "spring", stiffness: 300, damping: 26 }}>
      <h2 id="ls-correction-title">Quase!</h2>
      <p className="ls-verdict">{verdict}</p>
      <p className="ls-literal-label">Texto da lei · {citation(item)}</p>
      <p className="ls-literal">{item.lead && <span className="ls-literal-lead">{item.lead} </span>}<LiteralWithMark item={item} /></p>
      <p className="ls-paused">{timed ? "O relógio está pausado." : "Sequência reiniciada. Leia a correção e tente novamente."}</p>
      <button type="button" className="btn btn--block" onClick={onContinue} autoFocus>Entendi, continuar</button>
    </motion.div>
  );
}

function Results({ score, previousBest, correct, answered, bestCombo, mistakes, onAgain, onExit }: {
  score: number; previousBest: number; correct: number; answered: number; bestCombo: number; mistakes: LeiSecaItem[]; onAgain: () => void; onExit: () => void;
}) {
  const record = score > previousBest && score > 0;
  const { coins, xp } = leiSecaReward(correct, score, answered);
  return (
    <div className="ls-results">
      <div className="ls-results-card card">
        {record && <span className="ls-record">Novo recorde!</span>}
        <p className="ls-results-label">Pontuação</p>
        <p className="ls-results-score">{score}</p>
        <div className="ls-results-stats">
          <div><strong>{correct}/{answered}</strong><span>acertos</span></div>
          <div><strong>{bestCombo}</strong><span>maior combo</span></div>
          <div><strong>{Math.max(previousBest, score)}</strong><span>recorde</span></div>
        </div>
        <div className="ls-results-rewards">
          <span><CoinIcon size={22} /> +{coins}</span>
          <span><StarIcon size={22} /> +{xp}</span>
        </div>
        <div className="ls-results-actions">
          <button type="button" className="btn btn--green btn--big btn--block" onClick={onAgain} autoFocus>Jogar de novo</button>
          <button type="button" className="btn btn--white btn--block" onClick={onExit}>Voltar</button>
        </div>
      </div>
      {mistakes.length > 0 && (
        <section className="ls-review" aria-labelledby="ls-review-title">
          <h2 id="ls-review-title" className="section-title">Revise o que errou</h2>
          {mistakes.map(m => (
            <article key={m.key} className="ls-review-item card">
              <p className="ls-literal-label">{citation(m)}</p>
              <p className="ls-literal">{m.lead && <span className="ls-literal-lead">{m.lead} </span>}<LiteralWithMark item={m} /></p>
            </article>
          ))}
        </section>
      )}
    </div>
  );
}
