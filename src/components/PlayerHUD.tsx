import type { DuelParticipant } from "../types";
import { CATEGORIES, CATEGORY_ORDER } from "../data/categories";
import CharacterAvatar from "./CharacterAvatar";
import CrownProgress from "./CrownProgress";
import "./PlayerHUD.css";

interface PlayerHUDProps {
  participant: DuelParticipant;
  isTurn: boolean;
  align: "left" | "right";
  subtitle?: string;
}

export default function PlayerHUD({
  participant,
  isTurn,
  align,
  subtitle,
}: PlayerHUDProps) {
  return (
    <div className={`player-hud player-hud--${align}`} data-active={isTurn || undefined}>
      <div className="player-hud-identity">
        <div className="player-hud-badge">
          {participant.isBot ? "🤖" : "🧑‍⚖️"}
        </div>
        <div>
          <div className="player-hud-name">{participant.name}</div>
          {subtitle && <div className="player-hud-subtitle">{subtitle}</div>}
          <CrownProgress progress={participant.crownProgress} />
        </div>
      </div>
      <div className="player-hud-collection-heading"><span>{participant.isBot ? "Time adversário" : "Seu time"}</span><strong>{participant.characters.length}/5 conquistados</strong></div>
      <div className="player-hud-characters" aria-label={`Personagens de ${participant.name}`}>
        {CATEGORY_ORDER.map((cat) => (
          <div className="player-hud-slot" key={cat} data-owned={participant.characters.includes(cat) || undefined}>
          <CharacterAvatar
            category={cat}
            size={44}
            locked={!participant.characters.includes(cat)}
            ring={false}
          />
          <span className="player-hud-character-name">{CATEGORIES[cat].character.name}</span>
          <span className="player-hud-character-status">{participant.characters.includes(cat) ? "✓" : "—"}</span>
          </div>
        ))}
      </div>
    </div>
  );
}
