import { useState } from "react";
import type { Match } from "../../types";
import { CATEGORY_LIST } from "../../data/categories";
import { sortMatches } from "../../game/matches";
import { claimChest, claimMission, dailyKeyCount, DAILY_CHEST_REWARD, MISSION_REWARD, missionsForDay, useProgress } from "../../game/progress";
import { play } from "../../game/sfx";
import MatchCard from "../MatchCard";
import { BoltIcon, ChestIcon, CoinIcon, StarIcon } from "../app/icons";
import "./Pages.css";

interface HomePageProps {
  matches: Match[];
  onNewMatch: () => void;
  onOpenMatch: (id: string) => void;
  onDeleteMatch: (id: string) => void;
  onLeiSeca: () => void;
}

export default function HomePage({ matches, onNewMatch, onOpenMatch, onDeleteMatch, onLeiSeca }: HomePageProps) {
  const [showFinished, setShowFinished] = useState(false);
  const ordered = sortMatches(matches);
  const yourTurn = ordered.filter(m => m.status === "ongoing" && m.turn === "player");
  const theirTurn = ordered.filter(m => m.status === "ongoing" && m.turn === "bot");
  const finished = ordered.filter(m => m.status === "finished");

  return (
    <div className="page">
      <section className="home-hero card" aria-labelledby="home-hero-title">
        <div className="home-hero-cast" aria-hidden="true">
          {CATEGORY_LIST.map((c, i) => (
            <img key={c.id} src={c.character.portrait} alt="" width={64} height={64} style={{ ["--i" as string]: i, borderColor: c.color }} />
          ))}
        </div>
        <span className="home-eyebrow">MAGISTRIVIA · ARENA DE ESTUDO</span>
        <h1 id="home-hero-title">Conhecimento em jogo.</h1>
        <p>Questões reais da FGV. Cinco disciplinas. Conquiste os personagens em duelos contra o computador.</p>
        <button type="button" className="btn btn--green btn--big btn--block home-play" onClick={() => { play("tap"); onNewMatch(); }}>
          Nova partida
        </button>
        <button type="button" className="btn btn--orange btn--block" onClick={onLeiSeca}>
          <BoltIcon /> Lei Seca relâmpago
        </button>
      </section>

      <DailyPanel onLeiSeca={onLeiSeca} />

      {yourTurn.length > 0 && (
        <section aria-labelledby="your-turn-title">
          <h2 id="your-turn-title" className="section-title">Sua vez <span className="count-bubble">{yourTurn.length}</span></h2>
          <div className="match-list">{yourTurn.map(m => <MatchCard key={m.id} match={m} onOpen={() => onOpenMatch(m.id)} onDelete={() => onDeleteMatch(m.id)} />)}</div>
        </section>
      )}

      {theirTurn.length > 0 && (
        <section aria-labelledby="their-turn-title">
          <h2 id="their-turn-title" className="section-title">Vez do adversário</h2>
          <div className="match-list">{theirTurn.map(m => <MatchCard key={m.id} match={m} onOpen={() => onOpenMatch(m.id)} onDelete={() => onDeleteMatch(m.id)} />)}</div>
        </section>
      )}

      {matches.length === 0 && (
        <p className="home-empty">Nenhuma partida ainda. Toque em <strong>Nova partida</strong> e encare seu primeiro duelo!</p>
      )}

      {finished.length > 0 && (
        <section aria-labelledby="finished-title">
          <h2 id="finished-title" className="section-title">
            Finalizadas
            <button type="button" className="btn btn--ghost btn--small" aria-expanded={showFinished} onClick={() => setShowFinished(s => !s)}>
              {showFinished ? "Esconder" : `Ver ${finished.length}`}
            </button>
          </h2>
          {showFinished && <div className="match-list">{finished.map(m => <MatchCard key={m.id} match={m} onOpen={() => onOpenMatch(m.id)} onDelete={() => onDeleteMatch(m.id)} />)}</div>}
        </section>
      )}
    </div>
  );
}

function DailyPanel({ onLeiSeca }: { onLeiSeca: () => void }) {
  const p = useProgress();
  const missions = missionsForDay(p.daily.day);
  const completed = dailyKeyCount(p);
  const [opening, setOpening] = useState(false);

  const openChest = () => {
    if (p.daily.chestClaimed || opening || completed < 5) return;
    setOpening(true);
    play("whoosh");
    setTimeout(() => {
      claimChest();
      setOpening(false);
    }, 650);
  };

  return (
    <section className="daily card" aria-labelledby="daily-title">
      <div className="daily-head">
        <h2 id="daily-title">Baú das cinco chaves</h2>
        <button
          type="button"
          className="daily-chest"
          data-claimed={p.daily.chestClaimed || undefined}
          data-opening={opening || undefined}
          onClick={openChest}
          disabled={p.daily.chestClaimed || completed < 5 || opening}
          aria-label={p.daily.chestClaimed ? "Baú do dia já aberto. Volte amanhã." : completed < 5 ? `Conquiste as cinco chaves. ${completed} obtidas.` : "Abrir o baú do dia"}
        >
          <ChestIcon size={46} open={p.daily.chestClaimed} />
          <span>{p.daily.chestClaimed ? "Aberto" : completed < 5 ? `${completed}/5 chaves` : "Abrir baú"}</span>
        </button>
      </div>
      <p className="daily-note">No modo infinito, faça 10 acertos seguidos em cada disciplina. As cinco chaves liberam {DAILY_CHEST_REWARD.coins} Honorários, {DAILY_CHEST_REWARD.xp} de Mérito e uma insígnia. Repetidas viram +{DAILY_CHEST_REWARD.duplicateCoins} Honorários.</p>
      <ul className="daily-keys" aria-label="Chaves do dia">
        {CATEGORY_LIST.map(c => <li key={c.id} data-owned={p.daily.keys.includes(c.id) || undefined}>
          <span aria-hidden="true">{p.daily.keys.includes(c.id) ? "⚿" : "○"}</span> {c.shortName}
          <span className="visually-hidden">{p.daily.keys.includes(c.id) ? ": conquistada" : ": pendente"}</span>
        </li>)}
      </ul>
      <p className="daily-note">Chaves e sequências reiniciam à meia-noite do aparelho. Resgate o baú antes disso.</p>
      <button type="button" className="btn btn--block" onClick={onLeiSeca}>Conquistar chaves</button>
      <h3 className="daily-missions-title">Missões extras</h3>
      <ul className="missions">
        {missions.map(m => {
          const value = Math.min(p.daily.missions[m.id] ?? 0, m.target);
          const done = value >= m.target;
          const claimed = p.daily.claimed.includes(m.id);
          return (
            <li key={m.id} className="mission" data-done={done || undefined}>
              <div className="mission-info">
                <span className="mission-title">{m.title}</span>
                <div className="progress-track" role="progressbar" aria-valuemin={0} aria-valuemax={m.target} aria-valuenow={value} aria-label={m.title}>
                  <div className="progress-fill" style={{ width: `${(value / m.target) * 100}%` }} />
                </div>
                <span className="mission-count">{value}/{m.target}</span>
              </div>
              {claimed
                ? <span className="mission-claimed">✓</span>
                : <button type="button" className="btn btn--gold btn--small" disabled={!done} onClick={() => claimMission(m.id)} aria-label={`Resgatar ${MISSION_REWARD.coins} Honorários e ${MISSION_REWARD.xp} de Mérito`}>
                    <CoinIcon size={18} />{MISSION_REWARD.coins}
                  </button>}
            </li>
          );
        })}
      </ul>
      <p className="daily-note">Sua sequência diária conta quando você responde uma questão. Honorários são moedas virtuais para ajudas, sem valor em dinheiro.</p>
      <p className="daily-note"><StarIcon size={16} /> Cada missão também vale {MISSION_REWARD.xp} de Mérito.</p>
    </section>
  );
}
