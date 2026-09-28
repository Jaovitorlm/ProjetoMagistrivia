import { CATEGORY_ORDER, CATEGORIES } from "../data/categories";
import type { CategoryId } from "../types";
import CharacterAvatar from "./CharacterAvatar";
import "./CrownSelect.css";

interface CrownSelectProps {
  owned: CategoryId[];
  interactive: boolean;
  onPick: (category: CategoryId) => void;
}

export default function CrownSelect({ owned, interactive, onPick }: CrownSelectProps) {
  return (
    <div className="crown-select">
      <div className="crown-select-title">
        👑 Escolha um personagem para disputar
      </div>
      <div className="crown-select-grid">
        {CATEGORY_ORDER.map((cat) => {
          const isOwned = owned.includes(cat);
          const def = CATEGORIES[cat];
          return (
            <button
              key={cat}
              type="button"
              className="crown-select-card"
              disabled={isOwned || !interactive}
              onClick={() => onPick(cat)}
            >
              <CharacterAvatar category={cat} size={72} />
              <span className="crown-select-name">{def.character.name}</span>
              <span className="crown-select-sub">{def.shortName}</span>
              {isOwned && <span className="crown-select-owned">✓ Conquistado</span>}
            </button>
          );
        })}
      </div>
      {!interactive && (
        <p className="crown-select-waiting">Adversário está escolhendo…</p>
      )}
    </div>
  );
}
