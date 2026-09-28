import { useState } from "react";
import type { CategoryId, Match, PlayerStats } from "../../types";
import { rankFor, nextRank } from "../../game/persistence";
import { CATEGORIES, CATEGORY_ORDER } from "../../data/categories";
import CharacterAvatar from "../CharacterAvatar";
import MatchCard from "../MatchCard";
import BackupPanel from "../BackupPanel";
import { sortMatches } from "../../game/matches";
import "./DashboardScreen.css";

interface DashboardScreenProps {
  stats: PlayerStats;
  matches: Match[];
  onNewMatch: () => void;
  onOpenMatch: (id: string) => void;
  onDeleteMatch: (id: string) => void;
  onReview: () => void;
}

export default function DashboardScreen({ stats, matches, onNewMatch, onOpenMatch, onDeleteMatch, onReview }: DashboardScreenProps) {
  const [showRules, setShowRules] = useState(false);
  const [selected, setSelected] = useState<CategoryId>("constitucional");
  const [filter, setFilter] = useState<"all" | "your-turn" | "finished">("all");
  const rank = rankFor(stats.matchesWon);
  const upcoming = nextRank(stats.matchesWon);
  const accuracy = stats.totalAnswered > 0 ? Math.round(stats.totalCorrect / stats.totalAnswered * 100) : null;
  const progress = upcoming ? (stats.matchesWon - rank.minWins) / (upcoming.minWins - rank.minWins) * 100 : 100;
  const ordered = sortMatches(matches).filter(m => filter === "all" || (filter === "finished" ? m.status === "finished" : m.status === "ongoing" && m.turn === "player"));
  const yourTurnCount = matches.filter(m => m.status === "ongoing" && m.turn === "player").length;
  const character = CATEGORIES[selected];
  const categoryStats = stats.perCategory[selected];
  const categoryAccuracy = categoryStats.total ? Math.round(categoryStats.correct / categoryStats.total * 100) : null;

  return (
    <main className="dashboard-screen">
      <header className="dashboard-header">
        <a className="dashboard-brand" href="#inicio"><span aria-hidden="true">✦</span> Magistrivia<span className="brand-dot">.</span></a>
        <span className="dashboard-header-label">Aprender também é jogar.</span>
        <nav className="dashboard-nav" aria-label="Atalhos"><a className="dashboard-help" href="#personagens">Conheça o time <span aria-hidden="true">↗</span></a><button type="button" className="dashboard-review-shortcut" onClick={onReview}>⚑ Revisar questões</button></nav>
      </header>

      <section className="dashboard-hero" id="inicio" aria-labelledby="dashboard-title">
        <div className="dashboard-hero-copy">
          <span className="dashboard-eyebrow"><span aria-hidden="true">✧</span> SUA JORNADA ATÉ A MAGISTRATURA</span>
          <h1 id="dashboard-title">Conhecimento é<br />seu <em>superpoder.</em></h1>
          <p className="dashboard-intro">Gire a roleta, encare o desafio e conquiste seu time. Uma pergunta por vez, mais perto da sua aprovação.</p>
          <div className="dashboard-hero-actions">
            <button type="button" className="dashboard-new-btn" onClick={onNewMatch}><span aria-hidden="true">▶</span> Nova partida <span aria-hidden="true">↗</span></button>
            <button type="button" className="dashboard-rules-toggle" aria-expanded={showRules} aria-controls="dashboard-rules" onClick={() => setShowRules(s => !s)}>{showRules ? "Fechar regras" : "Como jogar"} <span aria-hidden="true">?</span></button>
          </div>
          <p className="dashboard-play-note">5 categorias · Duelos contra bots · No seu ritmo</p>
        </div>
        <aside className="dashboard-stats-card" aria-label="Sua evolução">
          <div className="dashboard-stats-row"><span className="dashboard-eyebrow">SUA EVOLUÇÃO</span><span className="dashboard-level-icon" aria-hidden="true">♛</span></div>
          <span className="dashboard-rank">{rank.name}</span>
          <span className="dashboard-rank-next">{upcoming ? `Mais ${upcoming.minWins - stats.matchesWon} vitórias para chegar a ${upcoming.name}` : "Você chegou ao título mais alto. Continue a jornada!"}</span>
          <progress className="dashboard-rank-progress" max={100} value={progress} aria-label={upcoming ? `Progresso até ${upcoming.name}` : "Título máximo alcançado"} />
          <div className="dashboard-stats-grid">
            <div><strong>{stats.matchesWon}</strong><span>vitórias</span></div>
            <div><strong>{stats.currentWinStreak}<span aria-hidden="true"> ⚡</span></strong><span>em sequência</span></div>
            <div><strong>{accuracy !== null ? `${accuracy}%` : "—"}</strong><span>de acerto</span></div>
          </div>
          <p className="dashboard-progress-note">{stats.totalAnswered === 0 ? "Sua primeira conquista começa no primeiro duelo." : `${stats.totalAnswered} questões respondidas. Cada tentativa conta!`}</p>
        </aside>
      </section>

      <section id="dashboard-rules" className="dashboard-rules" hidden={!showRules} aria-label="Como jogar">
        <div><span>01</span><h2>Gire & responda</h2><p>A roleta escolhe a matéria. Você tem 2 minutos para responder cada questão.</p></div>
        <div><span>02</span><h2>Conquiste o time</h2><p>Complete as 3 barras de coroa ou caia na coroa para disputar um personagem.</p></div>
        <div><span>03</span><h2>Complete a coleção</h2><p>Conquiste os 5 personagens antes do bot. Errou? A vez passa para ele, e você pode jogar outra partida enquanto espera.</p></div>
      </section>

      <div className="dashboard-bottom">
        <section className="dashboard-matches" aria-labelledby="matches-title">
          <div className="dashboard-section-heading"><h2 id="matches-title">Sua arena</h2>{yourTurnCount > 0 && <span className="dashboard-matches-count">{yourTurnCount} na sua vez</span>}</div>
          <div className="dashboard-filters" role="group" aria-label="Filtrar partidas">
            {([["all", "Todas"], ["your-turn", "Sua vez"], ["finished", "Finalizadas"]] as const).map(([value, label]) => <button key={value} type="button" aria-pressed={filter === value} onClick={() => setFilter(value)}>{label}</button>)}
          </div>
          {ordered.length === 0 ? <div className="dashboard-matches-empty"><span aria-hidden="true">⚔</span><h3>{matches.length === 0 ? "A arena está esperando por você" : "Nenhuma partida por aqui"}</h3><p>{matches.length === 0 ? "Seu primeiro adversário está a um clique. Bora colocar esse conhecimento em jogo?" : "Escolha outro filtro ou comece um novo duelo."}</p><button type="button" onClick={onNewMatch}>Começar um duelo <span aria-hidden="true">→</span></button></div> : <div className="dashboard-matches-list">{ordered.map(m => <MatchCard key={m.id} match={m} onOpen={() => onOpenMatch(m.id)} onDelete={() => onDeleteMatch(m.id)} />)}</div>}
        </section>
        <aside className="dashboard-milestones" aria-labelledby="milestones-title">
          <span className="dashboard-eyebrow">PASSO A PASSO, VOCÊ EVOLUI</span><h2 id="milestones-title">Pequenas grandes conquistas</h2>
          <button type="button" className="dashboard-review-btn" onClick={onReview}>⚑ Revisar questões salvas <span aria-hidden="true">→</span></button>
          {[{ title: "O primeiro passo", description: "Responda sua primeira questão", done: stats.totalAnswered > 0, icon: "✦" }, { title: "Vitória na arena", description: "Vença seu primeiro duelo", done: stats.matchesWon > 0, icon: "♛" }, { title: "Conhecimento sem fronteiras", description: "Responda uma questão de cada categoria", done: CATEGORY_ORDER.every(cat => stats.perCategory[cat].total > 0), icon: "◎" }].map(m => <div className="dashboard-milestone" key={m.title} data-earned={m.done || undefined}><span className="milestone-icon" aria-hidden="true">{m.icon}</span><div><strong>{m.title}</strong><p>{m.description}</p><span className="milestone-status">{m.done ? "✓ Conquistado" : "A conquistar"}</span></div></div>)}
        </aside>
      </div>

      <section className="dashboard-roster" id="personagens" aria-labelledby="roster-title">
        <div className="dashboard-section-heading"><div><span className="dashboard-eyebrow">CINCO ALIADOS. UMA GRANDE CONQUISTA.</span><h2 id="roster-title">Conheça seu próximo time</h2></div><span className="dashboard-section-hint">Toque em um personagem para explorar</span></div>
        <div className="character-roster">
          {CATEGORY_ORDER.map(cat => {
            const def = CATEGORIES[cat];
            return <button key={cat} type="button" className="character-card" style={{ ["--character-color" as string]: def.color }} aria-pressed={selected === cat} aria-controls="character-detail" onClick={() => setSelected(cat)}>
              <div className="character-card-art"><img src={def.character.portrait} alt="" width={512} height={512} draggable={false} /><span className="character-card-number" aria-hidden="true">0{CATEGORY_ORDER.indexOf(cat) + 1}</span><span className="character-card-selected" aria-hidden="true">{selected === cat ? "✓" : "+"}</span></div>
              <span className="character-card-name">{def.character.name}</span><span className="character-card-category">{def.shortName}</span>
            </button>;
          })}
        </div>
        <div className="character-detail" id="character-detail" style={{ ["--character-color" as string]: character.color }} aria-live="polite" aria-atomic="true">
          <CharacterAvatar category={selected} size={64} />
          <div className="character-detail-copy"><h3>{character.character.name} <span>· {character.character.tagline}</span></h3><p>“{character.character.motto}”</p><span className="character-detail-subject">{character.name}</span></div>
          <div className="character-detail-stats"><strong>{categoryAccuracy !== null ? `${categoryAccuracy}%` : "Vamos começar?"}</strong><span>{categoryStats.total ? `${categoryStats.correct} acertos em ${categoryStats.total} questões` : "Jogue para descobrir seu desempenho"}</span></div>
        </div>
      </section>

      <BackupPanel />

      <footer className="dashboard-footer"><span>Magistrivia <span aria-hidden="true">✦</span> Estude. Jogue. Evolua.</span><span>Seu progresso fica salvo neste navegador.</span></footer>
    </main>
  );
}
