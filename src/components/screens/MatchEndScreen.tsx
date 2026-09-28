import type { DuelParticipant, TurnOwner } from "../../types";
import { CATEGORY_ORDER } from "../../data/categories";
import CharacterAvatar from "../CharacterAvatar";
import "./MatchEndScreen.css";

interface MatchEndScreenProps {
  winner: TurnOwner;
  player: DuelParticipant;
  botParticipant: DuelParticipant;
  onRematch: () => void;
  onMenu: () => void;
}

export default function MatchEndScreen({
  winner,
  player,
  botParticipant,
  onRematch,
  onMenu,
}: MatchEndScreenProps) {
  const won = winner === "player";
  return (
    <div className="match-end-screen">
      <div className={`match-end-banner ${won ? "is-win" : "is-loss"}`}>
        {won ? "🏆 Vitória!" : "Não foi dessa vez"}
      </div>
      <p className="match-end-sub">
        {won
          ? "Você conquistou os 5 personagens antes do adversário."
          : `${botParticipant.name} completou a coleção primeiro. Uma partida não define sua jornada. O que você aprendeu fica com você.`}
      </p>

      <div className="match-end-columns">
        <div className="match-end-col">
          <span className="match-end-col-title">Você</span>
          <div className="match-end-chars">
            {CATEGORY_ORDER.map((c) => (
              <CharacterAvatar
                key={c}
                category={c}
                size={44}
                locked={!player.characters.includes(c)}
              />
            ))}
          </div>
        </div>
        <div className="match-end-col">
          <span className="match-end-col-title">{botParticipant.name}</span>
          <div className="match-end-chars">
            {CATEGORY_ORDER.map((c) => (
              <CharacterAvatar
                key={c}
                category={c}
                size={44}
                locked={!botParticipant.characters.includes(c)}
              />
            ))}
          </div>
        </div>
      </div>

      <div className="match-end-actions">
        <button type="button" className="match-end-primary" onClick={onRematch}>
          Jogar novamente
        </button>
        <button type="button" className="match-end-secondary" onClick={onMenu}>
          Minhas partidas
        </button>
      </div>
    </div>
  );
}
