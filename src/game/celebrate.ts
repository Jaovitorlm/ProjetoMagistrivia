import confetti from "canvas-confetti";

/** Chuva de confete nas cores das matérias (respeita "reduzir movimento"). */
export function celebrate() {
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  const colors = ["#ffc53d", "#2fc46b", "#ff4d5e", "#4f7cf6", "#a374ea"];
  void confetti({ particleCount: 90, spread: 75, origin: { y: 0.35 }, colors, disableForReducedMotion: true });
  setTimeout(() => void confetti({ particleCount: 60, spread: 110, origin: { y: 0.3 }, colors, disableForReducedMotion: true }), 250);
}
