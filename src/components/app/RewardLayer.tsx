import { useEffect, useState } from "react";
import { onReward, type RewardNotice } from "../../game/progress";
import { play } from "../../game/sfx";
import { celebrate } from "../../game/celebrate";
import { CoinIcon, StarIcon } from "./icons";
import "./RewardLayer.css";

const TOAST_MS = 1800;

/** Mostra os ganhos flutuando no topo e comemora subida de nível. */
export default function RewardLayer() {
  const [toasts, setToasts] = useState<RewardNotice[]>([]);
  const [levelUp, setLevelUp] = useState<RewardNotice["levelUp"] | null>(null);

  useEffect(() => onReward(notice => {
    if (notice.coins || notice.xp) {
      setToasts(t => [...t.slice(-2), notice]);
      setTimeout(() => setToasts(t => t.filter(x => x.id !== notice.id)), TOAST_MS);
      if (notice.coins) play("coin");
    }
    if (notice.levelUp) {
      setLevelUp(notice.levelUp);
      play("levelUp");
      celebrate();
    }
  }), []);

  return (
    <>
      <div className="reward-toasts" aria-live="polite">
        {toasts.map(t => (
          <div key={t.id} className="reward-toast">
            {t.label && <span className="reward-toast-label">{t.label}</span>}
            {t.coins > 0 && <span className="reward-toast-chip"><CoinIcon size={20} />+{t.coins}</span>}
            {t.xp > 0 && <span className="reward-toast-chip"><StarIcon size={20} />+{t.xp}</span>}
          </div>
        ))}
      </div>
      {levelUp && (
        <div className="levelup-backdrop" role="dialog" aria-modal="true" aria-labelledby="levelup-title" onClick={() => setLevelUp(null)}>
          <div className="levelup-card card" onClick={e => e.stopPropagation()}>
            <div className="levelup-badge">{levelUp.level}</div>
            <h2 id="levelup-title">Subiu de nível!</h2>
            <p>{levelUp.newRank ? <>Nova patente: <strong>{levelUp.rank.name}</strong></> : <>Você é <strong>{levelUp.rank.name}</strong> nível {levelUp.level}.</>}</p>
            <button type="button" className="btn btn--green btn--block" autoFocus onClick={() => setLevelUp(null)}>Continuar</button>
          </div>
        </div>
      )}
    </>
  );
}
