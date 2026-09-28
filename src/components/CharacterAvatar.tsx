import type { CategoryId } from "../types";
import { CATEGORIES } from "../data/categories";
import "./CharacterAvatar.css";

interface CharacterAvatarProps {
  category: CategoryId;
  size?: number;
  locked?: boolean;
  ring?: boolean;
}

export default function CharacterAvatar({ category, size = 72, locked = false, ring = true }: CharacterAvatarProps) {
  const def = CATEGORIES[category];
  return (
    <div className="character-avatar"
      style={{ width: size, height: size, ["--avatar-color" as string]: def.color }}
      data-locked={locked || undefined} data-ring={ring || undefined}
      title={`${def.character.name} · ${def.shortName}${locked ? " · A conquistar" : ""}`}>
      <img className="character-avatar-portrait" src={def.character.portrait}
        width={size} height={size} draggable={false}
        alt={`${def.character.name}, ${def.character.tagline}${locked ? ", a conquistar" : ""}`} />
      {locked && <span className="avatar-lock" aria-hidden="true">
        <svg viewBox="0 0 24 24" width="65%" height="65%"><path d="M7 10V8a5 5 0 0 1 10 0v2m-12 0h14v9a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2v-9Z" fill="none" stroke="currentColor" strokeWidth="2" strokeLinejoin="round" /></svg>
      </span>}
    </div>
  );
}
