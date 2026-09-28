import { levelFor, rankFor, useProgress, xpForLevel } from "../../game/progress";
import { CoinIcon, FlameIcon } from "./icons";
import "./TopBar.css";

/** Barra fixa no topo: nível/patente (Mérito), Expediente e Honorários. */
export default function TopBar({ onProfile }: { onProfile?: () => void }) {
  const p = useProgress();
  const level = levelFor(p.xp);
  const from = xpForLevel(level);
  const to = xpForLevel(level + 1);
  const pct = Math.round(((p.xp - from) / (to - from)) * 100);
  const rank = rankFor(level);
  const streakLit = p.streak.lastDay === p.daily.day;

  return (
    <header className="topbar">
      <button type="button" className="topbar-level" onClick={onProfile} aria-label={`Nível ${level}, ${rank.name}. ${p.xp - from} de ${to - from} pontos de Mérito para o próximo nível.`}>
        <span className="topbar-level-badge">{level}</span>
        <span className="topbar-level-info">
          <span className="topbar-rank">{rank.name}</span>
          <span className="topbar-xp" aria-hidden="true"><span style={{ width: `${pct}%` }} /></span>
        </span>
      </button>
      <div className="topbar-chip topbar-streak" title="Expediente: dias seguidos jogando" aria-label={`Expediente: ${p.streak.count} ${p.streak.count === 1 ? "dia seguido" : "dias seguidos"}${streakLit ? "" : ". Jogue hoje para manter"}`}>
        <FlameIcon size={22} lit={streakLit} />
        <strong>{p.streak.count}</strong>
      </div>
      <div className="topbar-chip topbar-coins" title="Honorários" aria-label={`${p.coins} Honorários`}>
        <CoinIcon size={22} />
        <strong>{p.coins}</strong>
      </div>
    </header>
  );
}
