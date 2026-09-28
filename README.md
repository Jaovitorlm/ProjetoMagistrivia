# Magistrivia

Jogo de trivia para quem estuda para a magistratura, no estilo Perguntados. Tem dois modos:

- **Duelo:** gire a roleta de matérias, responda questões reais de provas da FGV e dispute contra bots os cinco personagens do time: Magna (Constitucional), Codex (Civil), Marcial (Penal), Erário (Administrativo) e Sofia (Diversos).
- **Lei Seca:** rodadas de 60 segundos de "certo ou errado" e "complete" com o texto literal das leis mais cobradas no ENAM. Veja [`docs/lei-seca.md`](docs/lei-seca.md).

Cada acerto rende **Mérito** (XP, que sobe o nível e a patente, de Estagiário a Ministro do STF) e **Honorários** (moedas para as ajudas "Eliminar 2", "+30s" e "Pular"). Há ainda **Expediente** (dias seguidos jogando), três missões diárias e um baú por dia.

Aplicação 100% front-end (React + TypeScript + Vite): não há servidor nem contas. Partidas, progresso (nível, Honorários, missões), estatísticas e questões salvas para revisão ficam no `localStorage` do navegador. O app é instalável (PWA) e funciona sem internet depois do primeiro acesso, com exportação/importação de backup na aba Perfil.

## Rodando localmente

Requer Node.js 20.19+ ou 22.12+ (exigência do Vite 8).

```bash
npm install
npm run dev        # http://localhost:5173
```

No PowerShell do Windows, se `npm` for bloqueado pela política de execução, use `npm.cmd`.

| Comando | O que faz |
| --- | --- |
| `npm run dev` | Servidor de desenvolvimento com recarga automática |
| `npm run build` | Checagem de tipos e build de produção em `dist/` |
| `npm run preview` | Serve o build de produção localmente |
| `npm run lint` | Lint com oxlint |
| `npm run audit:questions` | Valida a integridade estrutural do banco de questões |
| `npm run lei-seca:build` | Gera o banco da Lei Seca a partir dos textos oficiais ([detalhes](docs/lei-seca.md)) |

## Banco de questões

- 468 questões em `src/data/questions/*.json`, uma lista por categoria; 466 ativas e 2 anuladas (mantidas para histórico, fora dos sorteios).
- Fontes: ENAM 2025.1 e 2025.2 e concursos de Juiz Substituto do TJ-SC, TJ-PE, TJ-SE, TJ-MS e TJ-GO, todos da FGV.
- Todas foram conferidas, palavra por palavra e pela letra do gabarito, com o caderno tipo 1 e o gabarito definitivo oficiais. Cada questão registra número original, caderno e links para a prova e o gabarito.
- Processo, correções e fontes: [`docs/question-bank-review.md`](docs/question-bank-review.md). Hashes de controle por questão: [`docs/question-bank-progress.json`](docs/question-bank-progress.json).
- A conferência garante fidelidade à prova original, **não** atualização jurídica posterior (mudanças de lei ou jurisprudência).

Ao editar ou importar questões, rode `npm run audit:questions`. Questões anuladas recebem `"status": "annulled"`, justificativa em `reviewNote` e link do gabarito oficial.

## Estrutura

```
src/
  App.tsx                 abas do app e telas em tela cheia (partida, Lei Seca, revisão)
  components/
    app/                  casca estilo app: barra de status, abas, recompensas, ícones
    pages/                abas: Partidas, Lei Seca, Coleção, Perfil
    leiSeca/              jogo da Lei Seca (cartões, lacunas, correção)
    MatchContainer.tsx    partida; carregada sob demanda junto com o banco
    screens/              telas da partida: Match, MatchEnd, Review
  data/                   categorias, personagens, banco de questões e banco da Lei Seca
  game/                   regras, bots, progresso (Mérito/Honorários/missões), sons, backup
scripts/lei-seca/         extração dos textos oficiais e geração das pegadinhas
docs/                     revisão do banco, Lei Seca e pedidos de arte
public/                   ícones, imagem de prévia (Open Graph), manifest, retratos
```

## Publicação

Site estático: o conteúdo de `dist/` pode ir para qualquer hospedagem estática (Vercel, Netlify, Cloudflare Pages). Defina `VITE_SITE_URL` (em `.env` ou nas variáveis do provedor) com o endereço público, sem barra final; ele monta as URLs absolutas da prévia de link no `index.html`.
