import { CATEGORIES, CATEGORY_ORDER } from "../../data/categories";
import { DIPLOMAS } from "../../game/leiSeca";
import { useProgress } from "../../game/progress";
import type { LeiSecaRoundConfig } from "../leiSeca/LeiSecaGame";
import { BoltIcon } from "../app/icons";
import "./Pages.css";

const ALL_IDS = DIPLOMAS.map(d => d.id);
const TOTAL = DIPLOMAS.reduce((sum, d) => sum + d.count, 0);
const CHECKED_AT = DIPLOMAS[0]?.checkedAt.split("-").reverse().join("/");

export default function LeiSecaPage({ onStart }: { onStart: (config: LeiSecaRoundConfig) => void }) {
  const p = useProgress();
  const best = p.leiSeca.bestByDiploma;

  return (
    <div className="page">
      <section className="ls-hero card" aria-labelledby="ls-page-title">
        <span className="ls-hero-tag">Foco ENAM</span>
        <h1 id="ls-page-title">Lei Seca</h1>
        <p>Certo ou errado? Rodadas de 60 segundos com o texto literal das leis que mais caem no ENAM. Acertos seguidos multiplicam os pontos.</p>
        <button
          type="button"
          className="btn btn--orange btn--big btn--block"
          onClick={() => onStart({ key: "geral", title: "Todas as leis", diplomaIds: ALL_IDS, color: "#ff8a1f" })}
        >
          <BoltIcon /> Rodada com tudo
        </button>
        <p className="ls-hero-best">Recorde geral: <strong>{best.geral ?? 0}</strong> · {TOTAL.toLocaleString("pt-BR")} dispositivos</p>
      </section>

      <section aria-labelledby="infinite-heading">
        <h2 id="infinite-heading" className="section-title">Infinito · cinco chaves</h2>
        <p className="page-footnote">Escolha um tema e faça 10 acertos seguidos, sem cronômetro. Uma chave por tema libera o baú diário. Um erro zera somente a sequência.</p>
        <div className="infinite-categories">
          {CATEGORY_ORDER.map(category => {
            const def = CATEGORIES[category];
            const ids = DIPLOMAS.filter(d => d.category === category).map(d => d.id);
            const owned = p.daily.keys.includes(category);
            return <button key={category} type="button" className="infinite-category card" disabled={!ids.length}
              onClick={() => onStart({ mode: "infinite", category, key: `infinite-${category}`, title: def.shortName, diplomaIds: ids, color: def.color })}>
              <img src={def.character.portrait} alt="" width={44} height={44} />
              <span><strong>{def.shortName}</strong><small>{owned ? "Chave conquistada hoje" : `${Math.min(p.daily.infiniteStreaks[category] ?? 0, 10)}/10 acertos para a chave`}</small></span>
              <span aria-hidden="true">{owned ? "⚿" : "→"}</span>
            </button>;
          })}
        </div>
      </section>
      <h2 className="section-title">Contra o tempo · por lei</h2>

      {CATEGORY_ORDER.map(cat => {
        const def = CATEGORIES[cat];
        const list = DIPLOMAS.filter(d => d.category === cat);
        if (!list.length) return null;
        return (
          <section key={cat} aria-labelledby={`ls-cat-${cat}`}>
            <h2 id={`ls-cat-${cat}`} className="section-title ls-cat-title">
              <span><img src={def.character.portrait} alt="" width={34} height={34} style={{ borderColor: def.color }} />{def.character.name} · {def.shortName}</span>
            </h2>
            <div className="ls-grid">
              {list.map(d => (
                <button
                  key={d.id}
                  type="button"
                  className="ls-diploma card"
                  style={{ ["--c" as string]: def.color }}
                  onClick={() => onStart({ key: d.id, title: d.short, diplomaIds: [d.id], color: def.color })}
                >
                  <span className="ls-diploma-short">{d.short}</span>
                  <span className="ls-diploma-name">{d.name}</span>
                  <span className="ls-diploma-meta">{d.count} dispositivos · recorde {best[d.id] ?? 0}</span>
                </button>
              ))}
            </div>
          </section>
        );
      })}

      <p className="page-footnote">
        Texto oficial compilado do Planalto e do CNJ, conferido em {CHECKED_AT}. Cada “pegadinha” troca um único trecho do artigo; a versão certa é sempre a letra da lei. Alterações legislativas posteriores podem não estar refletidas.
      </p>
    </div>
  );
}
