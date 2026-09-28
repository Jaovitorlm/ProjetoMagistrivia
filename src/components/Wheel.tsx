import { useEffect, useId, useRef, useState } from "react";
import { CATEGORIES, CATEGORY_ORDER } from "../data/categories";
import type { WheelSegmentId } from "../types";
import "./Wheel.css";

const SEGMENTS: WheelSegmentId[] = [...CATEGORY_ORDER, "crown"];
const SEGMENT_ANGLE = 360 / SEGMENTS.length;
const EXTRA_SPINS = 5;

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

interface WheelProps {
  spinning: boolean;
  target: WheelSegmentId | null;
  disabled: boolean;
  turnLabel: string;
  onSpinRequest: () => void;
  onSpinComplete: () => void;
}

export default function Wheel({
  spinning,
  target,
  disabled,
  turnLabel,
  onSpinRequest,
  onSpinComplete,
}: WheelProps) {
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
      const next = rotationRef.current + EXTRA_SPINS * 360 + delta;
      rotationRef.current = next;
      pendingCompleteRef.current = true;
      setRotation(next);
    }
    if (!spinning) {
      pendingCompleteRef.current = false;
    }
  }, [spinning, target]);

  const cx = 120;
  const cy = 120;
  const r = 110;

  return (
    <section className="wheel-wrap" aria-label="Roleta de categorias">
      <div className="wheel-heading">
        <span className="wheel-turn-label" data-spinning={spinning || undefined}>{turnLabel} · um novo desafio</span>
        <h1>Qual será o próximo desafio?</h1>
        <p>Gire para sortear a matéria. Na coroa, você escolhe.</p>
      </div>
      <div className="wheel-outer" data-spinning={spinning || undefined}>
        <div className="wheel-glow" aria-hidden="true" />
        <svg className="wheel-frame" viewBox="0 0 260 260" aria-hidden="true">
          <circle cx="130" cy="130" r="126" fill="#18223d" stroke="#8b7957" strokeWidth="1" />
          <circle cx="130" cy="130" r="117" fill="none" stroke="#f1d495" strokeWidth="1.5" />
          {Array.from({length: 36}, (_, i) => {
            const p = polarToCartesian(130, 130, 122, i * 10);
            return <circle key={i} cx={p.x} cy={p.y} r={i % 3 === 0 ? 1.7 : 1} fill={i % 3 === 0 ? "#ffe3a2" : "#807b79"} />;
          })}
        </svg>
        <div className="wheel-pointer" aria-hidden="true">
          <svg viewBox="0 0 32 40" width="32" height="40"><path d="M3 3h26v12L16 36 3 15Z" fill="#f6d58c" stroke="#fff0cb" strokeWidth="2" /><path d="M10 9h12l-6 13Z" fill="#a87732" /></svg>
        </div>
        <svg className="wheel-disc" viewBox="0 0 240 240" aria-hidden="true"
          style={{ transform: `rotate(${rotation}deg)` }}
          onTransitionEnd={event => {
            if (event.target === event.currentTarget && event.propertyName === "transform" && pendingCompleteRef.current) {
              pendingCompleteRef.current = false;
              onSpinComplete();
            }
          }}>
          <defs>
            {SEGMENTS.map(seg => <radialGradient key={seg} id={`${id}-wedge-${seg}`} cx="50%" cy="35%" r="85%">
              <stop offset="0%" stopColor={seg === "crown" ? "#b78b40" : CATEGORIES[seg].color} stopOpacity=".65" />
              <stop offset="100%" stopColor={seg === "crown" ? "#554326" : "#1d2946"} />
            </radialGradient>)}
            {CATEGORY_ORDER.map(cat => <clipPath id={`${id}-portrait-${cat}`} key={cat}><circle r="23" /></clipPath>)}
          </defs>
          {SEGMENTS.map((seg, i) => <path key={seg} d={wedgePath(cx, cy, r, i * SEGMENT_ANGLE, (i + 1) * SEGMENT_ANGLE)} fill={`url(#${id}-wedge-${seg})`} stroke="#15203b" strokeWidth="2" />)}
          {SEGMENTS.map((seg, i) => {
            const mid = i * SEGMENT_ANGLE + SEGMENT_ANGLE / 2;
            const p = polarToCartesian(cx, cy, 77, mid);
            return <g key={seg}>
              <g transform={`translate(${p.x} ${p.y})`}>
                <g className="wheel-upright" style={{ transform: `rotate(${-rotation}deg)` }}>
                {seg === "crown" ? <>
                  <circle r="23" fill="#ecd08f" stroke="#ffefc4" strokeWidth="1.5" />
                  <path d="M-15-9-10 9H10L15-9 6-2 0-13-6-2Z M-10 14H10" fill="#815721" stroke="#815721" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                </> : <>
                  <image href={CATEGORIES[seg].character.portrait} x="-23" y="-23" width="46" height="46" clipPath={`url(#${id}-portrait-${seg})`} />
                  <circle r="23.5" fill="none" stroke={CATEGORIES[seg].colorSoft} strokeWidth="1.5" />
                </>}
                <text y="34" textAnchor="middle" className="wheel-label">{seg === "crown" ? "Coroa" : CATEGORIES[seg].shortName}</text>
                </g>
              </g>
            </g>;
          })}
          <circle cx={cx} cy={cy} r={r} fill="none" stroke="#f8dfaa80" strokeWidth="1" />
        </svg>
        <button className="wheel-hub" onClick={onSpinRequest} disabled={disabled} type="button" aria-label={spinning ? "Sorteando categoria" : "Girar roleta"}>
          <span className="wheel-hub-icon" aria-hidden="true">✦</span><span>{spinning ? "..." : "Girar"}</span>
        </button>
      </div>
      <p className="wheel-caption" role="status">{spinning ? "O próximo desafio está chegando…" : "Toque no centro e dê o próximo passo."}</p>
      <div className="wheel-legend" aria-label="Matérias da roleta">
        {CATEGORY_ORDER.map(cat => <span key={cat}><i style={{background: CATEGORIES[cat].color}} aria-hidden="true" />{CATEGORIES[cat].shortName}</span>)}
        <span><i style={{background: "#efca7d"}} aria-hidden="true" />Coroa · escolha livre</span>
      </div>
    </section>
  );
}
