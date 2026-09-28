import type { Match } from "../types";
import { CATEGORY_ORDER } from "../data/categories";
import CharacterAvatar from "./CharacterAvatar";
import "./MatchCard.css";

function timeAgo(ts: number): string {
  const diffMs = Date.now() - ts;
  const min = Math.floor(diffMs / 60000);
  if (min < 1) return "agora";
  if (min < 60) return `há ${min} min`;
  const h = Math.floor(min / 60);
  if (h < 24) return `há ${h} h`;
  const d = Math.floor(h / 24);
  return `há ${d} d`;
}

function timeUntil(ts: number): string {
  const diffMs = ts - Date.now();
  if (diffMs <= 0) return "já já";
  const min = Math.ceil(diffMs / 60000);
  if (min < 1) return "menos de 1 min";
  return `~${min} min`;
}

interface MatchCardProps {
  match: Match;
  onOpen: () => void;
  onDelete: () => void;
}

export default function MatchCard({ match, onOpen, onDelete }: MatchCardProps) {
  const finished = match.status === "finished";
  const won = finished && match.winner === "player";
  const yourTurn = !finished && match.turn === "player";

  return (
    <div className="match-card" data-finished={finished || undefined} data-your-turn={yourTurn || undefined}>
      <button type="button" className="match-card-main" onClick={onOpen}>
        <div className="match-card-avatar">🤖</div>
        <div className="match-card-info">
          <div className="match-card-top">
            <span className="match-card-name">{match.bot.name}</span>
            {yourTurn && <span className="match-card-badge match-card-badge--turn">Sua vez</span>}
            {!finished && !yourTurn && (
              <span className="match-card-badge match-card-badge--waiting">Vez do adversário</span>
            )}
            {finished && won && <span className="match-card-badge match-card-badge--win">Vitória</span>}
            {finished && !won && <span className="match-card-badge match-card-badge--loss">Derrota</span>}
          </div>
          <div className="match-card-chars">
            {CATEGORY_ORDER.map((c) => (
              <CharacterAvatar
                key={c}
                category={c}
                size={22}
                ring={false}
                locked={!match.player.characters.includes(c)}
              />
            ))}
          </div>
          <span className="match-card-time">
            {!finished && !yourTurn && match.botTurnReadyAt
              ? `disponível em ${timeUntil(match.botTurnReadyAt)}`
              : timeAgo(match.updatedAt)}
          </span>
        </div>
      </button>
      <button type="button" className="match-card-delete" onClick={onDelete} aria-label="Excluir partida">
        ×
      </button>
    </div>
  );
}
