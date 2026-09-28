import { useEffect, useRef, type ReactNode } from "react";
import type { Match, PlayerStats } from "../../types";
import type { LeiSecaRoundConfig } from "../leiSeca/LeiSecaGame";
import HomePage from "../pages/HomePage";
import LeiSecaPage from "../pages/LeiSecaPage";
import CollectionPage from "../pages/CollectionPage";
import ProfilePage from "../pages/ProfilePage";
import TopBar from "./TopBar";
import { BookIcon, CardsIcon, HomeIcon, UserIcon } from "./icons";
import { play } from "../../game/sfx";
import "./AppShell.css";

export type TabId = "inicio" | "lei-seca" | "colecao" | "perfil";

const TABS: { id: TabId; label: string; icon: ReactNode }[] = [
  { id: "inicio", label: "Partidas", icon: <HomeIcon /> },
  { id: "lei-seca", label: "Lei Seca", icon: <BookIcon /> },
  { id: "colecao", label: "Coleção", icon: <CardsIcon /> },
  { id: "perfil", label: "Perfil", icon: <UserIcon /> },
];

interface AppShellProps {
  tab: TabId;
  onTabChange: (tab: TabId) => void;
  stats: PlayerStats;
  matches: Match[];
  onNewMatch: () => void;
  onOpenMatch: (id: string) => void;
  onDeleteMatch: (id: string) => void;
  onReview: () => void;
  onStartLeiSeca: (config: LeiSecaRoundConfig) => void;
}

/**
 * Casca estilo app: barra de status no topo, páginas lado a lado que se
 * arrastam na horizontal (scroll-snap nativo) e barra de abas embaixo.
 */
export default function AppShell({ tab, onTabChange, stats, matches, onNewMatch, onOpenMatch, onDeleteMatch, onReview, onStartLeiSeca }: AppShellProps) {
  const pager = useRef<HTMLDivElement>(null);
  // Durante a rolagem animada disparada pela barra de abas, ignora as páginas intermediárias.
  const scrollTarget = useRef<number | null>(null);
  const index = TABS.findIndex(t => t.id === tab);

  // Ao voltar de uma partida, reabre na aba em que o jogador estava; ao girar o
  // aparelho (largura muda), realinha a página atual.
  const indexRef = useRef(index);
  useEffect(() => {
    indexRef.current = index;
  }, [index]);
  useEffect(() => {
    const align = () => {
      const el = pager.current;
      if (el) el.scrollLeft = indexRef.current * el.clientWidth;
    };
    align();
    window.addEventListener("resize", align);
    return () => window.removeEventListener("resize", align);
  }, []);

  const goTo = (id: TabId) => {
    const el = pager.current;
    const i = TABS.findIndex(t => t.id === id);
    if (el && Math.round(el.scrollLeft / el.clientWidth) !== i) {
      scrollTarget.current = i;
      el.scrollTo({ left: i * el.clientWidth, behavior: "smooth" });
    }
    if (id !== tab) play("tap");
    onTabChange(id);
  };

  const onScroll = () => {
    const el = pager.current;
    if (!el) return;
    const i = Math.round(el.scrollLeft / el.clientWidth);
    if (scrollTarget.current !== null) {
      if (i !== scrollTarget.current) return;
      scrollTarget.current = null;
    }
    const id = TABS[i]?.id;
    if (id && id !== tab) onTabChange(id);
  };

  return (
    <div className="shell">
      <TopBar onProfile={() => goTo("perfil")} />
      <div className="pager" ref={pager} onScroll={onScroll}>
        <section className="pager-page" aria-label="Partidas" inert={tab !== "inicio"}>
          <HomePage matches={matches} onNewMatch={onNewMatch} onOpenMatch={onOpenMatch} onDeleteMatch={onDeleteMatch} onLeiSeca={() => goTo("lei-seca")} />
        </section>
        <section className="pager-page" aria-label="Lei Seca" inert={tab !== "lei-seca"}>
          <LeiSecaPage onStart={onStartLeiSeca} />
        </section>
        <section className="pager-page" aria-label="Coleção" inert={tab !== "colecao"}>
          <CollectionPage stats={stats} />
        </section>
        <section className="pager-page" aria-label="Perfil" inert={tab !== "perfil"}>
          <ProfilePage stats={stats} onReview={onReview} />
        </section>
      </div>
      <nav className="tabbar" aria-label="Navegação principal">
        {TABS.map(t => (
          <button key={t.id} type="button" className="tabbar-item" aria-current={t.id === tab ? "page" : undefined} onClick={() => goTo(t.id)}>
            <span className="tabbar-icon">{t.icon}</span>
            <span className="tabbar-label">{t.label}</span>
          </button>
        ))}
      </nav>
    </div>
  );
}
