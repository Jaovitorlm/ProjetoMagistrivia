import { useEffect } from "react";
import type { DuelParticipant, TurnOwner } from "../../types";
import { CATEGORIES, CATEGORY_ORDER } from "../../data/categories";
import { REWARDS } from "../../game/progress";
import { play } from "../../game/sfx";
import { celebrate } from "../../game/celebrate";
import { CoinIcon, CrownIcon, StarIcon } from "../app/icons";
import "./MatchEndScreen.css";

interface MatchEndScreenProps {
  winner: TurnOwner;
  player: DuelParticipant;
  botParticipant: DuelParticipant;
  /** Só comemora (som e confete) quando a partida acabou agora, não ao reabrir uma finalizada. */
  justFinished: boolean;
  onRematch: () => void;
  onMenu: () => void;
}

function Team({ title, p }: { title: string; p: DuelParticipant }) {
  return (
    <div className="end-team">
      <span className="end-team-title">{title} · {p.characters.length}/5</span>
      <div className="end-team-row">
        {CATEGORY_ORDER.map(c => (
          <img key={c} src={CATEGORIES[c].character.portrait} alt={`${CATEGORIES[c].character.name}${p.characters.includes(c) ? "" : " (não conquistado)"}`} width={44} height={44} data-locked={!p.characters.includes(c) || undefined} style={{ ["--c" as string]: CATEGORIES[c].color }} />
        ))}
      </div>
    </div>
  );
}

export default function MatchEndScreen({ winner, player, botParticipant, justFinished, onRematch, onMenu }: MatchEndScreenProps) {
  const won = winner === "player";
  const reward = won ? REWARDS.matchWon : REWARDS.matchLost;

  useEffect(() => {
    if (!justFinished) return;
    play(won ? "win" : "lose");
    if (won) celebrate();
  }, [justFinished, won]);

  return (
    <div className="match-end">
      <div className={`match-end-card card ${won ? "is-win" : "is-loss"}`}>
        <div className="match-end-emblem" aria-hidden="true">{won ? <CrownIcon size={70} /> : "⚖"}</div>
        <h1>{won ? "Vitória!" : "Não foi dessa vez"}</h1>
        <p>{won ? "Você completou o time antes do adversário." : `${botParticipant.name} completou o time primeiro. O que você aprendeu fica com você!`}</p>
        {justFinished && (
          <div className="match-end-rewards" aria-label="Recompensas">
            <span><CoinIcon size={24} /> +{reward.coins}</span>
            <span><StarIcon size={24} /> +{reward.xp}</span>
          </div>
        )}
        <Team title="Você" p={player} />
        <Team title={botParticipant.name} p={botParticipant} />
        <div className="match-end-actions">
          <button type="button" className="btn btn--green btn--big btn--block" onClick={onRematch} autoFocus>Nova partida</button>
          <button type="button" className="btn btn--white btn--block" onClick={onMenu}>Minhas partidas</button>
        </div>
      </div>
    </div>
  );
}
