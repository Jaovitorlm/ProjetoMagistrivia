import { useState } from "react";
import type { PlayerStats } from "../../types";
import { CATEGORIES, CATEGORY_ORDER } from "../../data/categories";
import { levelFor, rankFor, useProgress, xpForLevel } from "../../game/progress";
import { isMuted, play, setMuted } from "../../game/sfx";
import BackupPanel from "../BackupPanel";
import { CoinIcon, FlameIcon, SoundIcon, StarIcon } from "../app/icons";
import "./Pages.css";

export default function ProfilePage({ stats, onReview }: { stats: PlayerStats; onReview: () => void }) {
  const p = useProgress();
  const [muted, setMutedState] = useState(isMuted);
  const level = levelFor(p.xp);
  const rank = rankFor(level);
  const toNext = xpForLevel(level + 1) - p.xp;
  const accuracy = stats.totalAnswered ? Math.round((stats.totalCorrect / stats.totalAnswered) * 100) : null;
  const lsAccuracy = p.leiSeca.answered ? Math.round((p.leiSeca.correct / p.leiSeca.answered) * 100) : null;

  const toggleSound = () => {
    setMuted(!muted);
    setMutedState(!muted);
    if (muted) play("tap");
  };

  return (
    <div className="page">
      <section className="profile-head card">
        <div className="profile-level">{level}</div>
        <div>
          <h1>{rank.name}</h1>
          <p>{toNext} de Mérito para o nível {level + 1}</p>
        </div>
      </section>

      <div className="profile-wallet">
        <div className="card"><StarIcon size={26} /><strong>{p.xp}</strong><span>Mérito</span></div>
        <div className="card"><CoinIcon size={26} /><strong>{p.coins}</strong><span>Honorários</span></div>
        <div className="card"><FlameIcon size={26} /><strong>{p.streak.best}</strong><span>maior Expediente</span></div>
      </div>

      <h2 className="section-title">Duelos</h2>
      <div className="profile-stats card">
        <div><strong>{stats.matchesPlayed}</strong><span>partidas</span></div>
        <div><strong>{stats.matchesWon}</strong><span>vitórias</span></div>
        <div><strong>{stats.bestWinStreak}</strong><span>melhor sequência</span></div>
        <div><strong>{accuracy !== null ? `${accuracy}%` : "—"}</strong><span>de acerto</span></div>
      </div>

      <h2 className="section-title">Desempenho por matéria</h2>
      <div className="profile-subjects card">
        {CATEGORY_ORDER.map(c => {
          const s = stats.perCategory[c];
          const pct = s.total ? Math.round((s.correct / s.total) * 100) : 0;
          return (
            <div key={c} className="subject-row" style={{ ["--c" as string]: CATEGORIES[c].color }}>
              <img src={CATEGORIES[c].character.portrait} alt="" width={34} height={34} />
              <span className="subject-name">{CATEGORIES[c].shortName}</span>
              <div className="subject-bar" role="img" aria-label={s.total ? `${pct}% de acerto em ${s.total} questões` : "Sem questões respondidas"}>
                <div style={{ width: `${pct}%` }} />
              </div>
              <span className="subject-pct">{s.total ? `${pct}%` : "—"}</span>
            </div>
          );
        })}
      </div>

      <h2 className="section-title">Lei Seca</h2>
      <div className="profile-stats card">
        <div><strong>{p.leiSeca.rounds}</strong><span>rodadas</span></div>
        <div><strong>{p.leiSeca.bestScore}</strong><span>recorde</span></div>
        <div><strong>{p.leiSeca.bestCombo}</strong><span>maior combo</span></div>
        <div><strong>{lsAccuracy !== null ? `${lsAccuracy}%` : "—"}</strong><span>de acerto</span></div>
      </div>

      <h2 className="section-title">Ajustes</h2>
      <div className="profile-actions">
        <button type="button" className="btn btn--white btn--block" onClick={onReview}>⚑ Questões salvas para revisar</button>
        <button type="button" className="btn btn--white btn--block" onClick={toggleSound} aria-pressed={!muted}>
          <SoundIcon muted={muted} /> {muted ? "Som desligado" : "Som ligado"}
        </button>
      </div>

      <BackupPanel />

      <p className="page-footnote">Magistrivia · questões reais da FGV (ENAM e TJs) conferidas com os gabaritos oficiais. Seu progresso fica salvo neste aparelho.</p>
    </div>
  );
}
