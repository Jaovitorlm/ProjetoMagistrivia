import { lazy, Suspense, useCallback, useEffect, useState } from "react";
import AppShell, { type TabId } from "./components/app/AppShell";
import RewardLayer from "./components/app/RewardLayer";
import ReviewScreen from "./components/screens/ReviewScreen";
import type { LeiSecaRoundConfig } from "./components/leiSeca/LeiSecaGame";
import { useStats } from "./game/useStats";
import { grant, refreshProgressDay, REWARDS } from "./game/progress";
import {
  createMatch,
  deleteMatch,
  loadMatches,
  resolvePendingBotTurns,
  saveMatches,
} from "./game/matches";
import type { Match } from "./types";

const POLL_INTERVAL_MS = 5000;

// A partida (motor + banco de questões) e a Lei Seca ficam em chunks separados
// para a tela inicial abrir rápido; a partida é pré-carregada logo em seguida.
const loadMatchContainer = () => import("./components/MatchContainer");
const MatchContainer = lazy(loadMatchContainer);
const LeiSecaGame = lazy(() => import("./components/leiSeca/LeiSecaGame"));
const LeiSecaInfinite = lazy(() => import("./components/leiSeca/LeiSecaInfinite"));

type Overlay =
  | { kind: "match"; id: string }
  | { kind: "lei-seca"; config: LeiSecaRoundConfig }
  | { kind: "review" }
  | null;

export default function App() {
  const [overlay, setOverlay] = useState<Overlay>(null);
  const [tab, setTab] = useState<TabId>("inicio");
  const [matches, setMatches] = useState<Match[]>(loadMatches);
  const { stats, registerAnswer, registerMatchResult } = useStats();

  // Resolve os turnos pendentes do adversário. Partidas que o bot venceu fora da
  // tela contam aqui como derrota (uma única vez, na transição para "finished").
  const refreshMatches = useCallback(() => {
    const before = loadMatches();
    const resolved = resolvePendingBotTurns(before);
    saveMatches(resolved);
    setMatches(resolved);
    for (const m of resolved) {
      const was = before.find(b => b.id === m.id);
      if (m.status === "finished" && was?.status === "ongoing") {
        registerMatchResult(m.winner === "player");
        grant({ ...REWARDS.matchLost, label: `${m.bot.name} venceu a partida` });
      }
    }
  }, [registerMatchResult]);

  useEffect(refreshMatches, [refreshMatches]);

  useEffect(() => {
    refreshProgressDay();
    const timer = window.setInterval(refreshProgressDay, 30_000);
    window.addEventListener("focus", refreshProgressDay);
    return () => {
      clearInterval(timer);
      window.removeEventListener("focus", refreshProgressDay);
    };
  }, []);

  // Fora de uma partida, checa periodicamente se algum turno do adversário já
  // pode ser resolvido (sem o jogador precisar recarregar).
  useEffect(() => {
    if (overlay?.kind === "match") return;
    const t = setInterval(refreshMatches, POLL_INTERVAL_MS);
    return () => clearInterval(t);
  }, [overlay, refreshMatches]);

  const handleNewMatch = useCallback(() => {
    const m = createMatch();
    const next = [m, ...loadMatches()];
    saveMatches(next);
    setMatches(next);
    setOverlay({ kind: "match", id: m.id });
  }, []);

  const handleOpenMatch = useCallback((id: string) => {
    refreshMatches();
    setOverlay({ kind: "match", id });
  }, [refreshMatches]);

  const closeOverlay = useCallback(() => {
    setOverlay(null);
    refreshMatches();
  }, [refreshMatches]);

  const handleDeleteMatch = useCallback((id: string) => {
    const next = deleteMatch(loadMatches(), id);
    saveMatches(next);
    setMatches(next);
  }, []);

  useEffect(() => {
    void loadMatchContainer();
  }, []);

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [overlay]);

  const openMatch = overlay?.kind === "match" ? matches.find(m => m.id === overlay.id) : undefined;

  let content;
  if (overlay?.kind === "review") {
    content = <ReviewScreen onBack={closeOverlay} />;
  } else if (overlay?.kind === "lei-seca") {
    content = overlay.config.mode === "infinite" && overlay.config.category
      ? <LeiSecaInfinite key={overlay.config.key} config={overlay.config} onExit={closeOverlay} />
      : <LeiSecaGame key={overlay.config.key} config={overlay.config} onExit={closeOverlay} />;
  } else if (openMatch) {
    content = (
      <MatchContainer
        key={openMatch.id}
        match={openMatch}
        registerAnswer={registerAnswer}
        registerMatchResult={registerMatchResult}
        onExit={closeOverlay}
        onRematch={handleNewMatch}
      />
    );
  } else {
    content = (
      <AppShell
        tab={tab}
        onTabChange={setTab}
        stats={stats}
        matches={matches}
        onNewMatch={handleNewMatch}
        onOpenMatch={handleOpenMatch}
        onDeleteMatch={handleDeleteMatch}
        onReview={() => setOverlay({ kind: "review" })}
        onStartLeiSeca={config => setOverlay({ kind: "lei-seca", config })}
      />
    );
  }

  return (
    <>
      <Suspense fallback={<div className="app-loading" role="status">Carregando…</div>}>{content}</Suspense>
      <RewardLayer />
    </>
  );
}
