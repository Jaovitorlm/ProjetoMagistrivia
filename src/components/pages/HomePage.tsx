import { useState } from "react";
import type { Match } from "../../types";
import { CATEGORY_LIST } from "../../data/categories";
import { sortMatches } from "../../game/matches";
import { claimChest, claimMission, MISSION_REWARD, missionsForDay, useProgress } from "../../game/progress";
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
        <h1 id="home-hero-title">Duelo de Magistratura</h1>
        <p>Gire a roleta, responda questões reais da FGV e conquiste os 5 personagens antes do adversário.</p>
        <button type="button" className="btn btn--green btn--big btn--block home-play" onClick={() => { play("tap"); onNewMatch(); }}>
          Nova partida
        </button>
        <button type="button" className="btn btn--orange btn--block" onClick={onLeiSeca}>
          <BoltIcon /> Lei Seca relâmpago
        </button>
      </section>

      <DailyPanel />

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

function DailyPanel() {
  const p = useProgress();
  const missions = missionsForDay(p.daily.day);
  const [opening, setOpening] = useState(false);

  const openChest = () => {
    if (p.daily.chestClaimed || opening) return;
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
        <h2 id="daily-title">Missões do dia</h2>
        <button
          type="button"
          className="daily-chest"
          data-claimed={p.daily.chestClaimed || undefined}
          data-opening={opening || undefined}
          onClick={openChest}
          disabled={p.daily.chestClaimed}
          aria-label={p.daily.chestClaimed ? "Baú do dia já aberto. Volte amanhã." : "Abrir o baú do dia"}
        >
          <ChestIcon size={46} open={p.daily.chestClaimed} />
          <span>{p.daily.chestClaimed ? "Aberto" : "Abrir baú!"}</span>
        </button>
      </div>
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
      <p className="daily-note"><StarIcon size={16} /> Cada missão também vale {MISSION_REWARD.xp} de Mérito.</p>
    </section>
  );
}
