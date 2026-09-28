import { CATEGORY_ORDER, CATEGORIES } from "../data/categories";
import type { CategoryId } from "../types";
import { play } from "../game/sfx";
import { CrownIcon } from "./app/icons";
import "./CrownSelect.css";

interface CrownSelectProps {
  owned: CategoryId[];
  onPick: (category: CategoryId) => void;
}

export default function CrownSelect({ owned, onPick }: CrownSelectProps) {
  return (
    <section className="crown-select" aria-labelledby="crown-select-title">
      <div className="crown-select-head">
        <CrownIcon size={54} />
        <h2 id="crown-select-title">Coroa!</h2>
        <p>Escolha o personagem que você quer disputar.</p>
      </div>
      <div className="crown-select-grid">
        {CATEGORY_ORDER.map((cat, i) => {
          const isOwned = owned.includes(cat);
          const def = CATEGORIES[cat];
          return (
            <button
              key={cat}
              type="button"
              className="crown-select-card card"
              style={{ ["--c" as string]: def.color, ["--i" as string]: i }}
              disabled={isOwned}
              onClick={() => { play("tap"); onPick(cat); }}
            >
              <img src={def.character.portrait} alt="" width={84} height={84} />
              <span className="crown-select-name">{def.character.name}</span>
              <span className="crown-select-sub">{isOwned ? "✓ Já é seu" : def.shortName}</span>
            </button>
          );
        })}
      </div>
    </section>
  );
}
