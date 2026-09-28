// Efeitos sonoros sintetizados na hora (Web Audio): nenhum arquivo para baixar
// nem licença para conferir. Para trocar por sons gravados, basta reimplementar
// `play` mantendo os mesmos nomes.

const SETTINGS_KEY = "magistrivia:settings:v1";

type Sound = "tap" | "tick" | "correct" | "wrong" | "coin" | "levelUp" | "win" | "lose" | "whoosh";

let ctx: AudioContext | null = null;
let muted = readMuted();

function readMuted(): boolean {
  try {
    return JSON.parse(localStorage.getItem(SETTINGS_KEY) ?? "{}").muted === true;
  } catch {
    return false;
  }
}

export function isMuted() {
  return muted;
}

export function setMuted(value: boolean) {
  muted = value;
  try {
    localStorage.setItem(SETTINGS_KEY, JSON.stringify({ muted: value }));
  } catch {
    /* sem persistência */
  }
}

function audio(): AudioContext | null {
  if (muted || typeof window === "undefined" || !("AudioContext" in window)) return null;
  ctx ??= new AudioContext();
  if (ctx.state === "suspended") void ctx.resume();
  return ctx;
}

function tone(ac: AudioContext, freq: number, start: number, dur: number, type: OscillatorType = "sine", gain = 0.18, slideTo?: number) {
  const osc = ac.createOscillator();
  const g = ac.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, ac.currentTime + start);
  if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, ac.currentTime + start + dur);
  g.gain.setValueAtTime(0.0001, ac.currentTime + start);
  g.gain.exponentialRampToValueAtTime(gain, ac.currentTime + start + 0.012);
  g.gain.exponentialRampToValueAtTime(0.0001, ac.currentTime + start + dur);
  osc.connect(g).connect(ac.destination);
  osc.start(ac.currentTime + start);
  osc.stop(ac.currentTime + start + dur + 0.02);
}

export function play(sound: Sound) {
  const ac = audio();
  if (!ac) return;
  switch (sound) {
    case "tap": tone(ac, 520, 0, 0.06, "triangle", 0.08); break;
    case "tick": tone(ac, 1400, 0, 0.025, "square", 0.035); break;
    case "whoosh": tone(ac, 300, 0, 0.25, "sawtooth", 0.05, 900); break;
    case "correct": [660, 880, 1175].forEach((f, i) => tone(ac, f, i * 0.07, 0.16, "triangle", 0.16)); break;
    case "wrong": tone(ac, 220, 0, 0.28, "sawtooth", 0.08, 130); break;
    case "coin": tone(ac, 1320, 0, 0.07, "square", 0.06); tone(ac, 1760, 0.06, 0.14, "square", 0.06); break;
    case "levelUp": [523, 659, 784, 1047, 1319].forEach((f, i) => tone(ac, f, i * 0.09, 0.22, "triangle", 0.15)); break;
    case "win": [523, 659, 784, 659, 784, 1047].forEach((f, i) => tone(ac, f, i * 0.12, 0.25, "triangle", 0.15)); break;
    case "lose": [392, 330, 262].forEach((f, i) => tone(ac, f, i * 0.16, 0.3, "triangle", 0.12)); break;
  }
}

/** Vibração curta (Android; iOS ignora). */
export function buzz(pattern: number | number[]) {
  if (muted) return;
  try {
    navigator.vibrate?.(pattern);
  } catch {
    /* sem suporte */
  }
}
