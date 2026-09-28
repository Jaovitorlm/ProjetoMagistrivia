import { useEffect, useId, useRef, useState } from "react";
import { CATEGORIES, CATEGORY_ORDER } from "../data/categories";
import type { WheelSegmentId } from "../types";
import { buzz, play } from "../game/sfx";
import "./Wheel.css";

const SEGMENTS: WheelSegmentId[] = [...CATEGORY_ORDER, "crown"];
const SEGMENT_ANGLE = 360 / SEGMENTS.length;
const EXTRA_SPINS = 5;
const SPIN_MS = 3600;
const CROWN_COLOR = "#16bdd4";

function polarToCartesian(cx: number, cy: number, r: number, angleDeg: number) {
  const rad = ((angleDeg - 90) * Math.PI) / 180;
  return { x: cx + r * Math.cos(rad), y: cy + r * Math.sin(rad) };
}

function wedgePath(cx: number, cy: number, r: number, startAngle: number, endAngle: number) {
  const start = polarToCartesian(cx, cy, r, startAngle);
  const end = polarToCartesian(cx, cy, r, endAngle);
  const largeArc = endAngle - startAngle > 180 ? 1 : 0;
  return `M ${cx} ${cy} L ${start.x} ${start.y} A ${r} ${r} 0 ${largeArc} 1 ${end.x} ${end.y} Z`;
}

/** Tique-taque desacelerando junto com a curva de easing da roleta. */
function scheduleTicks(total: number): number[] {
  const timers: number[] = [];
  let t = 0;
  let gap = 45;
  while (t < total - 150) {
    timers.push(window.setTimeout(() => play("tick"), t));
    t += gap;
    gap *= 1.09;
  }
  return timers;
}

interface WheelProps {
  spinning: boolean;
  target: WheelSegmentId | null;
  disabled: boolean;
  onSpinRequest: () => void;
  onSpinComplete: () => void;
}

export default function Wheel({ spinning, target, disabled, onSpinRequest, onSpinComplete }: WheelProps) {
  const id = useId();
  const [rotation, setRotation] = useState(0);
  const rotationRef = useRef(0);
  const pendingCompleteRef = useRef(false);

  useEffect(() => {
    if (spinning && target && !pendingCompleteRef.current) {
      const idx = SEGMENTS.indexOf(target);
      const centerAngle = idx * SEGMENT_ANGLE + SEGMENT_ANGLE / 2;
      const desiredMod = (360 - centerAngle) % 360;
      const currentMod = ((rotationRef.current % 360) + 360) % 360;
      let delta = desiredMod - currentMod;
      if (delta < 0) delta += 360;
      // Um pequeno desvio dentro da fatia para não parar sempre no centro.
      const jitter = (Math.random() - 0.5) * SEGMENT_ANGLE * 0.5;
      const next = rotationRef.current + EXTRA_SPINS * 360 + delta + jitter;
      rotationRef.current = next;
      pendingCompleteRef.current = true;
      setRotation(next);
      const timers = scheduleTicks(SPIN_MS);
      return () => timers.forEach(clearTimeout);
    }
    if (!spinning) pendingCompleteRef.current = false;
  }, [spinning, target]);

  const cx = 120;
  const cy = 120;
  const r = 112;

  return (
    <section className="wheel-wrap" aria-label="Roleta de matérias">
      <div className="wheel-outer" data-spinning={spinning || undefined}>
        <svg className="wheel-rim" viewBox="0 0 260 260" aria-hidden="true">
          <circle cx="130" cy="130" r="128" fill="#fff" />
          <circle cx="130" cy="130" r="128" fill="none" stroke="#c9d8f5" strokeWidth="3" />
          {Array.from({ length: 24 }, (_, i) => {
            const p = polarToCartesian(130, 130, 122, i * 15 + 7.5);
            return <circle key={i} className="wheel-bulb" cx={p.x} cy={p.y} r="3.2" style={{ ["--i" as string]: i % 2 }} />;
          })}
        </svg>
        <svg
          className="wheel-disc"
          viewBox="0 0 240 240"
          aria-hidden="true"
          style={{ transform: `rotate(${rotation}deg)`, transitionDuration: `${SPIN_MS}ms` }}
          onTransitionEnd={event => {
            if (event.target === event.currentTarget && event.propertyName === "transform" && pendingCompleteRef.current) {
              pendingCompleteRef.current = false;
              buzz(35);
              onSpinComplete();
            }
          }}
        >
          <defs>
            {CATEGORY_ORDER.map(cat => <clipPath id={`${id}-portrait-${cat}`} key={cat}><circle r="27" /></clipPath>)}
          </defs>
          {SEGMENTS.map((seg, i) => (
            <path
              key={seg}
              d={wedgePath(cx, cy, r, i * SEGMENT_ANGLE, (i + 1) * SEGMENT_ANGLE)}
              fill={seg === "crown" ? CROWN_COLOR : CATEGORIES[seg].color}
              stroke="#fff"
              strokeWidth="3"
              strokeLinejoin="round"
            />
          ))}
          {/* Brilho suave em cada fatia, para dar volume sem escurecer as cores. */}
          <circle cx={cx} cy={cy} r={r} fill={`url(#${id}-shine)`} />
          <radialGradient id={`${id}-shine`} cx="50%" cy="30%" r="70%">
            <stop offset="0%" stopColor="#fff" stopOpacity=".28" />
            <stop offset="60%" stopColor="#fff" stopOpacity="0" />
          </radialGradient>
          {SEGMENTS.map((seg, i) => {
            const mid = i * SEGMENT_ANGLE + SEGMENT_ANGLE / 2;
            const p = polarToCartesian(cx, cy, 74, mid);
            return (
              <g key={seg} transform={`translate(${p.x} ${p.y})`}>
                <g className="wheel-upright" style={{ transform: `rotate(${-rotation}deg)`, transitionDuration: `${SPIN_MS}ms` }}>
                  <circle r="30" fill="#fff" />
                  {seg === "crown" ? (
                    <>
                      <circle r="27" fill="#fff4d6" />
                      <path d="M-17-6-9 3 0-12 9 3 17-6 13 12H-13Z" fill="#ffc53d" stroke="#c77f00" strokeWidth="2" strokeLinejoin="round" />
                      <rect x="-13" y="13" width="26" height="5" rx="2.5" fill="#ffc53d" stroke="#c77f00" strokeWidth="1.5" />
                    </>
                  ) : (
                    <image href={CATEGORIES[seg].character.portrait} x="-27" y="-27" width="54" height="54" clipPath={`url(#${id}-portrait-${seg})`} />
                  )}
                </g>
              </g>
            );
          })}
        </svg>
        <div className="wheel-pointer" aria-hidden="true">
          <svg viewBox="0 0 40 48" width="40" height="48"><path d="M20 46 4 14a16 16 0 1 1 32 0Z" fill="#ff4d5e" stroke="#fff" strokeWidth="4" strokeLinejoin="round" /><circle cx="20" cy="16" r="6" fill="#fff" /></svg>
        </div>
        <button
          className="wheel-hub"
          onClick={() => { play("whoosh"); onSpinRequest(); }}
          disabled={disabled}
          type="button"
          aria-label={spinning ? "Sorteando matéria" : "Girar roleta"}
        >
          {spinning ? "…" : "GIRAR"}
        </button>
      </div>
      <p className="wheel-caption" role="status">
        {spinning ? "Sorteando a matéria…" : "Toque em GIRAR. Caiu na coroa? Você escolhe o personagem!"}
      </p>
      <ul className="wheel-legend" aria-label="Matérias da roleta">
        {CATEGORY_ORDER.map(cat => (
          <li key={cat} style={{ ["--c" as string]: CATEGORIES[cat].color }}>
            <img src={CATEGORIES[cat].character.portrait} alt="" width={22} height={22} />{CATEGORIES[cat].shortName}
          </li>
        ))}
        <li style={{ ["--c" as string]: CROWN_COLOR }}><span className="wheel-legend-crown" aria-hidden="true">♛</span>Coroa</li>
      </ul>
    </section>
  );
}
