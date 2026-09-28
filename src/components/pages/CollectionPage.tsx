import { useState } from "react";
import type { CategoryId, PlayerStats } from "../../types";
import { CATEGORIES, CATEGORY_ORDER } from "../../data/categories";
import { COLLECTIBLES, DAILY_CHEST_REWARD, levelFor, RANKS, rankFor, useProgress } from "../../game/progress";
import { CrownIcon } from "../app/icons";
import "./Pages.css";

/** Selo do personagem pelo número de vezes que foi conquistado. */
function tierFor(times: number): { name: string; color: string; next: number | null } {
  if (times >= 15) return { name: "Ouro", color: "#ffc53d", next: null };
  if (times >= 5) return { name: "Prata", color: "#c3cede", next: 15 };
  if (times >= 1) return { name: "Bronze", color: "#d9905a", next: 5 };
  return { name: "Bloqueado", color: "#b7c3dc", next: 1 };
}

export default function CollectionPage({ stats }: { stats: PlayerStats }) {
  const p = useProgress();
  const [selected, setSelected] = useState<CategoryId>("constitucional");
  const level = levelFor(p.xp);
  const rank = rankFor(level);
  const def = CATEGORIES[selected];
  const times = p.conquests[selected] ?? 0;
  const tier = tierFor(times);
  const cat = stats.perCategory[selected];
  const accuracy = cat.total ? Math.round((cat.correct / cat.total) * 100) : null;

  const achievements = [
    { title: "Primeiro passo", desc: "Responda sua primeira questão", done: stats.totalAnswered > 0 },
    { title: "Vitória na arena", desc: "Vença seu primeiro duelo", done: stats.matchesWon > 0 },
    { title: "Sem fronteiras", desc: "Responda uma questão de cada matéria", done: CATEGORY_ORDER.every(c => stats.perCategory[c].total > 0) },
    { title: "Time completo", desc: "Conquiste os 5 personagens ao menos uma vez", done: CATEGORY_ORDER.every(c => (p.conquests[c] ?? 0) > 0) },
    { title: "Leitor de lei seca", desc: "Acerte 100 itens de Lei Seca", done: p.leiSeca.correct + p.infinite.correct >= 100 },
    { title: "Combo imbatível", desc: "Faça um combo de 10 na Lei Seca", done: Math.max(p.leiSeca.bestCombo, ...Object.values(p.infinite.bestByCategory)) >= 10 },
    { title: "Expediente em dia", desc: "Jogue 7 dias seguidos", done: p.streak.best >= 7 },
    { title: "Sequência de vitórias", desc: "Vença 3 duelos seguidos", done: stats.bestWinStreak >= 3 },
  ];

  return (
    <div className="page">
      <h1 className="section-title page-title">Seu time</h1>
      <div className="collection-grid">
        {CATEGORY_ORDER.map(c => {
          const d = CATEGORIES[c];
          const n = p.conquests[c] ?? 0;
          const t = tierFor(n);
          return (
            <button key={c} type="button" className="collection-card card" aria-pressed={selected === c} data-locked={n === 0 || undefined} style={{ ["--c" as string]: d.color, ["--tier" as string]: t.color }} onClick={() => setSelected(c)}>
              <img src={d.character.portrait} alt="" width={120} height={120} />
              <span className="collection-name">{d.character.name}</span>
              <span className="collection-tier">{n > 0 ? `${t.name} · ${n}×` : "A conquistar"}</span>
            </button>
          );
        })}
      </div>

      <section className="character-sheet card" style={{ ["--c" as string]: def.color }} aria-live="polite">
        <img src={def.character.portrait} alt={`${def.character.name}, ${def.character.tagline}`} width={96} height={96} />
        <div>
          <h2>{def.character.name}</h2>
          <p className="character-sheet-tag">{def.character.tagline} · {def.shortName}</p>
          <p className="character-sheet-motto">“{def.character.motto}”</p>
          <p className="character-sheet-stats">
            {times > 0 ? `Conquistado ${times}× · selo ${tier.name}` : "Ainda não conquistado"}
            {tier.next && ` · próximo selo com ${tier.next}`}
            <br />
            {accuracy !== null ? `${accuracy}% de acerto em ${cat.total} questões` : "Nenhuma questão respondida nesta matéria"}
          </p>
        </div>
      </section>

      <h2 className="section-title">Acervo jurídico <span>{p.collectibles.length}/{COLLECTIBLES.length}</span></h2>
      <p className="page-footnote">O baú das cinco chaves sorteia uma das oito insígnias, com chances iguais. Repetidas viram {DAILY_CHEST_REWARD.duplicateCoins} Honorários extras. Itens cosméticos, sem bônus de pontuação.</p>
      <ul className="achievements collectible-grid">
        {COLLECTIBLES.map(item => {
          const owned = p.collectibles.includes(item.id);
          return <li key={item.id} className="achievement card" data-done={owned || undefined}>
            <span className="collectible-symbol" aria-hidden="true">{item.symbol}</span>
            <span><strong>{item.name}</strong><small>{item.detail}</small><small>{owned ? "No seu acervo" : "Disponível no baú das cinco chaves"}</small></span>
          </li>;
        })}
      </ul>

      <h2 className="section-title">Carreira</h2>
      <ol className="rank-ladder card">
        {RANKS.map(r => {
          const reached = level >= r.minLevel;
          const current = r.name === rank.name;
          return (
            <li key={r.name} data-reached={reached || undefined} data-current={current || undefined}>
              <CrownIcon size={22} color={reached ? "#ffc53d" : "#c9d3e8"} />
              <span className="rank-name">{r.name}</span>
              <span className="rank-level">{current ? "Você está aqui" : `Nível ${r.minLevel}`}</span>
            </li>
          );
        })}
      </ol>

      <h2 className="section-title">Conquistas</h2>
      <ul className="achievements">
        {achievements.map(a => (
          <li key={a.title} className="achievement card" data-done={a.done || undefined}>
            <span className="achievement-icon" aria-hidden="true">{a.done ? "★" : "☆"}</span>
            <span><strong>{a.title}</strong><small>{a.desc}</small></span>
            <span className="visually-hidden">{a.done ? "Conquistada" : "Ainda não conquistada"}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}
