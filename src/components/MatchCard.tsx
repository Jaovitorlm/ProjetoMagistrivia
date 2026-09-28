import type { Match } from "../types";
import { CATEGORY_ORDER, CATEGORIES } from "../data/categories";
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
  return `~${min} min`;
}

const AVATAR_COLORS = ["#ff6b6b", "#4f7cf6", "#22b57e", "#f2ab27", "#a374ea", "#ff8a1f", "#14b8c4", "#e956a8"];

export function BotAvatar({ name, seed, size = 48 }: { name: string; seed: string; size?: number }) {
  const hash = [...seed].reduce((acc, ch) => acc + ch.charCodeAt(0), 0);
  return (
    <span className="bot-avatar" style={{ width: size, height: size, fontSize: size * 0.42, background: AVATAR_COLORS[hash % AVATAR_COLORS.length] }} aria-hidden="true">
      {name.charAt(0)}
    </span>
  );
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
  const mine = match.player.characters.length;
  const theirs = match.botParticipant.characters.length;

  let status: string;
  if (yourTurn) status = "Sua vez de jogar!";
  else if (!finished) status = match.botTurnReadyAt ? `Respondendo… volta em ${timeUntil(match.botTurnReadyAt)}` : "Vez do adversário";
  else status = won ? `Vitória · ${timeAgo(match.updatedAt)}` : `Derrota · ${timeAgo(match.updatedAt)}`;

  return (
    <div className="match-card card" data-your-turn={yourTurn || undefined} data-finished={finished || undefined}>
      <button type="button" className="match-card-main" onClick={onOpen} aria-label={`Partida contra ${match.bot.name}. Placar ${mine} a ${theirs}. ${status}`}>
        <BotAvatar name={match.bot.name} seed={match.bot.avatarSeed} />
        <span className="match-card-info">
          <span className="match-card-name">{match.bot.name}</span>
          <span className="match-card-slots" aria-hidden="true">
            {CATEGORY_ORDER.map(c => (
              <i key={c} data-owned={match.player.characters.includes(c) || undefined} style={{ ["--c" as string]: CATEGORIES[c].color }} />
            ))}
          </span>
          <span className="match-card-status">{status}</span>
        </span>
        <span className="match-card-score" aria-hidden="true">
          <strong>{mine}</strong><em>×</em><strong>{theirs}</strong>
        </span>
        {yourTurn && <span className="match-card-play" aria-hidden="true">JOGAR</span>}
      </button>
      {!yourTurn && (
        <button type="button" className="match-card-delete" onClick={onDelete} aria-label={`Excluir partida contra ${match.bot.name}`}>×</button>
      )}
    </div>
  );
}
