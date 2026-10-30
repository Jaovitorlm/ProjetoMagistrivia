# Modo Lei Seca

Rodadas de 60 segundos com o texto literal das leis. Dois formatos:

- **Certo ou errado** (arrastar o cartão): "certo" é sempre a letra da lei; "errado" troca **um único** trecho.
- **Complete**: o trecho vira lacuna e as alternativas são as trocas possíveis.

Ao errar, o relógio pausa e o jogo mostra o texto literal com o trecho da pegadinha destacado.

## Quais leis e por quê

Levantamento feito em set/2026 sobre o ENAM (FGV):

| Disciplina no ENAM | Questões | Leis no jogo |
| --- | --- | --- |
| Constitucional | 16 | CF/88: arts. 1–17, 37–41, 92–130-A, 150–152, 196–200 |
| Civil / Processo Civil / Empresarial | 12 + 12 + 6 | CC, CPC, Lei 11.101/05 |
| Penal | 12 | CP (Parte Geral e crimes contra a Administração Pública), Lei 13.869/19 |
| Administrativo | 10 | Lei 14.133/21, Lei 8.429/92, Lei 9.784/99, LINDB |
| Formação Humanística | 6 | Código de Ética da Magistratura (CNJ), LOMAN |

- Processo Penal, CTN, ECA e CDC **não** fazem parte do ENAM e ficaram de fora.
- Lei seca responde por cerca de 58% das questões do exame, e por ~74% em Processo Civil e ~69% em Civil.
- Fontes: Blog do Mege: ["ENAM VI: peso de cada disciplina"](https://blog.mege.com.br/enam-vi-fgv-80-questoes-8-disciplinas-2026/), ["Raio-X dos últimos exames"](https://blog.mege.com.br/enam-raio-x-ultimos-exames-fgv-questoes-materias/) e ["As 16 questões de Constitucional"](https://blog.mege.com.br/enam-entenda-16-questoes-direito-constitucional/).
- Listas públicas de "artigos mais cobrados" artigo por artigo são material pago e não foram usadas.
- **Pendente:** a Convenção Americana de Direitos Humanos (Direitos Humanos, 6 questões). O PDF do Planalto é uma imagem escaneada, e o site da CIDH/OEA recusou a conexão segura. Dá para incluir a partir de outra fonte oficial em texto.

## Como o banco é gerado

```bash
npm run lei-seca:build            # usa os HTML já baixados em tmp/leis/
node scripts/lei-seca/build.mjs --fresh   # baixa de novo do Planalto/CNJ
```

1. **`scripts/lei-seca/diplomas.mjs`**: a lista de leis, com URL oficial, personagem e faixa de artigos em foco.
2. **`extract.mjs`**: converte o HTML compilado em dispositivos (caput, parágrafo, inciso, alínea). Ele:
   - descarta o texto riscado (redação revogada);
   - remove as notas "(Redação dada pela…)";
   - guarda o caput como contexto dos incisos (e caput + inciso como contexto das alíneas).
3. **`mutations.mjs`**: encontra os pontos de pegadinha:
   - prazos ("10 (dez) dias" → "15 (quinze) dias");
   - frações e quóruns;
   - pares de termos (poderá/deverá, reclusão/detenção, Senado/Câmara, nulo/anulável, doloso/culposo…);
   - retirada de um "não".

   As trocas que viram absurdo evidente ou que entregam a resposta são filtradas.
4. **`build.mjs`**: aplica os filtros de segurança e grava `src/data/leiSeca/*.json`. Os filtros descartam:
   - texto vetado ou revogado;
   - inciso ou alínea sem o caput que o introduz, ou com caput longo demais para a tela;
   - parênteses desbalanceados;
   - referência repetida, que indica versões concorrentes no HTML.

Os textos oficiais são de domínio público (Lei 9.610/98, art. 8º, IV). A tela da Lei Seca mostra a data da conferência. Alterações legislativas posteriores exigem rodar o build de novo.
