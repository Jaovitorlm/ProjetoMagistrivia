// Ícones do jogo em SVG: renderizam igual em qualquer aparelho, ao contrário de emoji.
interface IconProps {
  size?: number;
  className?: string;
}

export function CoinIcon({ size = 22, className }: IconProps) {
  return (
    <svg className={className} width={size} height={size} viewBox="0 0 24 24" aria-hidden="true">
      <circle cx="12" cy="12.8" r="10" fill="#d98a06" />
      <circle cx="12" cy="11.2" r="10" fill="#ffc53d" />
      <circle cx="12" cy="11.2" r="7" fill="none" stroke="#f3a712" strokeWidth="1.6" />
      <path d="M12 6.6v8.4M8.6 9h6.8M8.6 9l-1.6 3.4h3.2Zm6.8 0-1.6 3.4h3.2ZM10 15.2h4" stroke="#9a5a00" strokeWidth="1.3" fill="none" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

export function FlameIcon({ size = 22, className, lit = true }: IconProps & { lit?: boolean }) {
  return (
    <svg className={className} width={size} height={size} viewBox="0 0 24 24" aria-hidden="true">
      <path d="M12 2c1 3.5 5.5 5.6 5.5 11a5.5 5.5 0 0 1-11 0c0-2.6 1.3-4.2 2.4-5.2.2 1.8 1 2.8 2 3.2C10.3 8.4 11 5 12 2Z" fill={lit ? "#ff8a1f" : "#b7c3dc"} />
      <path d="M12 12.5c.6 1.4 2.6 2.3 2.6 4.4a2.6 2.6 0 0 1-5.2 0c0-1.3.7-2.2 1.3-2.7.2.8.6 1.2 1 1.4-.2-1.2 0-2.3.3-3.1Z" fill={lit ? "#ffd84d" : "#e3e9f5"} />
    </svg>
  );
}

export function StarIcon({ size = 22, className }: IconProps) {
  return (
    <svg className={className} width={size} height={size} viewBox="0 0 24 24" aria-hidden="true">
      <path d="m12 3.2 2.6 5.5 6 .8-4.4 4.1 1.1 5.9L12 16.6l-5.3 2.9 1.1-5.9-4.4-4.1 6-.8Z" fill="#8b5cf6" stroke="#6a3fd4" strokeWidth="1.2" strokeLinejoin="round" />
    </svg>
  );
}

export function CrownIcon({ size = 22, className, color = "#ffc53d" }: IconProps & { color?: string }) {
  return (
    <svg className={className} width={size} height={size} viewBox="0 0 24 24" aria-hidden="true">
      <path d="M3 8.5 7.5 12 12 5l4.5 7L21 8.5 19 18H5Z" fill={color} stroke="rgba(0,0,0,.25)" strokeWidth="1.2" strokeLinejoin="round" />
      <rect x="5" y="18.5" width="14" height="2.5" rx="1.2" fill={color} />
    </svg>
  );
}

export function ChestIcon({ size = 40, className, open = false }: IconProps & { open?: boolean }) {
  return (
    <svg className={className} width={size} height={size} viewBox="0 0 48 48" aria-hidden="true">
      <rect x="6" y="20" width="36" height="22" rx="4" fill="#b8671c" />
      <rect x="6" y="20" width="36" height="6" fill="#8e4c10" />
      {open
        ? <path d="M6 20 10 8h28l4 12Z" fill="#d7863a" />
        : <path d="M6 20c0-8 6-12 18-12s18 4 18 12Z" fill="#d7863a" />}
      <rect x="4" y="18" width="40" height="5" rx="2.5" fill="#ffc53d" />
      <rect x="20" y="22" width="8" height="10" rx="2" fill="#ffc53d" stroke="#9a5a00" strokeWidth="1.2" />
      {open && <g fill="#ffe27a"><circle cx="16" cy="14" r="3" /><circle cx="24" cy="11" r="3.4" /><circle cx="32" cy="14" r="3" /></g>}
    </svg>
  );
}

export function HomeIcon({ size = 26 }: IconProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" aria-hidden="true">
      <path d="M3.5 11 12 4l8.5 7v8.5a1.5 1.5 0 0 1-1.5 1.5h-4.5v-6h-5v6H5a1.5 1.5 0 0 1-1.5-1.5Z" fill="currentColor" />
    </svg>
  );
}

export function BookIcon({ size = 26 }: IconProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" aria-hidden="true">
      <path d="M4 4.5A1.5 1.5 0 0 1 5.5 3H18a1 1 0 0 1 1 1v14H6.5a1.5 1.5 0 0 0 0 3H19v-1" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M4 4.5v15A1.5 1.5 0 0 0 5.5 21" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" />
      <path d="m13.5 6-2.5 5h3l-2.5 5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

export function CardsIcon({ size = 26 }: IconProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" aria-hidden="true">
      <rect x="3" y="6" width="11" height="15" rx="2" fill="currentColor" opacity=".55" transform="rotate(-10 8.5 13.5)" />
      <rect x="9" y="3.5" width="11" height="15" rx="2" fill="currentColor" />
    </svg>
  );
}

export function UserIcon({ size = 26 }: IconProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" aria-hidden="true">
      <circle cx="12" cy="8" r="4.2" fill="currentColor" />
      <path d="M3.8 20.5c.8-4.2 4.1-6.5 8.2-6.5s7.4 2.3 8.2 6.5Z" fill="currentColor" />
    </svg>
  );
}

export function BoltIcon({ size = 22 }: IconProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" aria-hidden="true">
      <path d="M13.5 2 5 13.5h6L9.5 22 19 9.5h-6.2Z" fill="currentColor" />
    </svg>
  );
}

export function SoundIcon({ size = 22, muted = false }: IconProps & { muted?: boolean }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" aria-hidden="true">
      <path d="M4 9h4l5-4v14l-5-4H4Z" fill="currentColor" />
      {muted
        ? <path d="m16 9 5 6m0-6-5 6" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
        : <path d="M16.5 8.5a5 5 0 0 1 0 7M19 6a8.5 8.5 0 0 1 0 12" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />}
    </svg>
  );
}
