# Revisão do banco de questões — 22/09/2026

## Continuação ENAM — 28/09/2026 (conferência textual completa)

- Os 159 registros ENAM, antes conferidos apenas pela letra (`legacy-answer-only`), foram comparados integralmente com os cadernos tipo 1 (Branca) e os gabaritos definitivos retificados: 79 do ENAM 2025.1 e 80 do ENAM 2025.2. Nenhum registro havia sido alterado desde o checkpoint TJ-GO.
- Todos os números originais registrados coincidem com a posição no caderno e todas as letras coincidem com o gabarito definitivo. Anuladas: 2025.1, questão 34 (não está no banco); 2025.2, questão 28 (`admin-012`, já arquivada).
- Corrigidos hífens ausentes em 8 registros: `civil-043` (51) `sextafeira`; `civil-048` (56, C) `boafé`; `civil-053` (61) `excompanheiro` e, nas alternativas D e E, `prófamília`; `const-012` (2025.2, 12, B) `pedopornográfico` → `pedo-pornográfico`; `const-017` (1, A) `licençapaternidade`; `const-023` (7, D) `segurodesemprego`; `div-015` (36) `intoleranciareligiosa` na URL citada; `penal-003` (2025.2, 71) `pósgraduação`.
- Após as correções, a única diferença é o título do bloco "Noções Gerais de Direito e Formação Humanística" após a questão 26 do 2025.2, que não integra a alternativa.
- O link do caderno ENAM 2025.1 nos registros passou da página do exame para o PDF: [caderno 2025.1 tipo 1](https://conhecimento.fgv.br/sites/default/files/concursos/magistraturacns001-tipo-1_2.pdf).
- Auditoria aprovada: 468 registros, 466 ativos. **Situação final: 468 registros com texto e gabarito conferidos; nenhum pendente.** Resta apenas, se desejado, revisão de atualização jurídica posterior às provas. Scripts: `tmp/pdfs/compare-enam.py` e `save-enam-review.mjs` (não reaplicar o de gravação).

## Continuação TJ-GO — 28/09/2026 (fim da conferência dos cadernos)

- Nenhum registro alterado desde o checkpoint TJ-MS. Os 86 registros TJ-GO (59º concurso, prova objetiva de 29/03/2026) foram comparados com o caderno tipo 1 (Branca) e o gabarito definitivo publicado em 28/04/2026.
- 86 números distintos; todas as letras coincidem. Enunciados e as cinco alternativas coincidem integralmente, desconsiderando espaços/quebras de linha; a única diferença de extração é o rodapé "Realização" após a questão 100. Nenhuma correção textual foi necessária.
- Anuladas no tipo 1: questões 62 e 99. Nenhuma delas está no banco.
- Fontes: [página oficial](https://conhecimento.fgv.br/concursos/tjgo2025), [caderno tipo 1](https://conhecimento.fgv.br/sites/default/files/concursos/juiz-substituto-j-sub-tipo-1.pdf), [gabarito definitivo](https://conhecimento.fgv.br/sites/default/files/concursos/tjgo-juiz-substituto-gabarito-definitivo.pdf).
- Metadados de fonte/numeração e hashes atualizados. Auditoria estrutural aprovada: 468 registros, 466 ativos, 468 gabaritos conferidos.
- **Situação final: nenhum registro pendente.** 309 registros com texto e gabarito conferidos (TJ-SC, TJ-PE, TJ-SE, TJ-MS, TJ-GO) e 159 ENAM apenas com gabarito conferido (`legacy-answer-only`). Pendências possíveis: conferir o texto dos 159 ENAM com os cadernos e revisar atualização jurídica posterior às provas.

## Continuação TJ-MS — 28/09/2026

- Nenhum registro alterado desde o checkpoint anterior (468 hashes coincidentes; auditoria aprovada antes da rodada).
- O edital oficial da FGV com o gabarito definitivo é um PDF digitalizado (≈13,6 MB), sem texto extraível. Em vez de renderizá-lo, foi usada a mesma publicação do DJE-TJMS (Edição 5792, 21/01/2026, Edital SEI nº 01/2026, 23 páginas) em versão com texto, [espelhada pela Midiamax](https://cdn.midiamax.com.br/wp-content/uploads/2026/01/Concurso-TJMS.pdf). O link canônico registrado nos registros continua sendo o da FGV; o espelho e seu hash ficam em `docs/question-bank-progress.json`.
- Anulações do definitivo: questões 46 (tipo 1), 49 (tipo 2), 43 (tipo 3) e 46 (tipo 4) — a mesma questão nos quatro tipos. Nenhuma outra letra foi alterada em relação ao preliminar (Edital nº 06/2025).
- Os 91 registros TJ-MS 2025 foram comparados com o caderno tipo 1 e o gabarito definitivo: 91 números distintos, todas as letras coincidem.
- `penal-053` (questão 46) arquivada como anulada, com justificativa e fonte; excluída dos sorteios.
- Corrigidos: `civil-128` (19), trechos "atuar no" e "atuarão," que estavam no fim da alternativa E foram devolvidos ao enunciado; `admin-067` (83), `jurídicoambiental` → `jurídico-ambiental`; `const-050` (62), `argumentavase` → `argumentava-se`.
- Após as correções, a única diferença textual restante é o rodapé "Realização" após a questão 100, que não integra a alternativa.
- Fontes: [página oficial](https://conhecimento.fgv.br/concursos/tjmsjuiz25), [caderno tipo 1](https://conhecimento.fgv.br/sites/default/files/concursos/tjms-t1.pdf), [gabarito definitivo (FGV)](https://conhecimento.fgv.br/sites/default/files/concursos/edital-1.2026-gabarito-definitivo-e-resultado-preliminar-da-prova-objetiva.pdf).
- Auditoria estrutural aprovada: 468 registros, 466 ativos.
- Situação atual: **382 gabaritos conferidos**, incluindo 223 registros com texto conferido; **86 pendentes**. Próxima prova: **TJ-GO, 86 registros**. Scripts desta rodada: `tmp/pdfs/compare-tjms.py` e `save-tjms-review.mjs` (não reaplicar o de gravação). Usar `npm.cmd` no PowerShell. Sem revisão de atualização jurídica posterior à prova.

## Continuação TJ-SE — 28/09/2026

- Nenhum registro alterado desde o checkpoint anterior. Os 87 registros TJ-SE 2025 foram comparados com o caderno tipo 1 e o gabarito definitivo publicado em 12/05/2025. Todas as letras coincidem e não há anulações no gabarito desse tipo.
- Restaurado o Texto 1 compartilhado, incluindo referência e instrução, nos enunciados de `admin-054` (92) e `admin-055` (93). Ambos faziam referência ao texto ausente. A comparação inicial por questão isolada precisou ser complementada pela identificação desse texto comum, situado antes do número 92 no PDF.
- Corrigidos `civil-096` (36), alternativa E: `excompanheiros` → `ex-companheiros`; e `civil-102` (72), alternativa A: `cartapatente` → `carta-patente`.
- Após as correções, os 87 enunciados e suas cinco alternativas coincidem desconsiderando espaços/quebras de linha. As únicas diferenças de extração restantes são o título do Bloco II após a questão 40 e o rodapé após a questão 100, que não fazem parte das alternativas.
- Fontes: [página oficial](https://conhecimento.fgv.br/concursos/tjse24), [caderno tipo 1](https://conhecimento.fgv.br/sites/default/files/concursos/juiz-substitutotjse-jsub-tipo-1.pdf), [gabarito definitivo](https://conhecimento.fgv.br/sites/default/files/concursos/tj-se-gabaritos-definitivo.pdf).
- Metadados e hashes atualizados, preservando as conferências anteriores. Auditoria estrutural aprovada: 468 registros, 467 ativos.
- Situação atual: **291 gabaritos conferidos**, incluindo 132 registros com texto conferido; **177 pendentes**. Próxima prova: **TJ-MS, 91 registros**. Sem revisão de atualização jurídica posterior à prova.

## Continuação TJ-PE — 28/09/2026

- Nenhum dos 468 registros havia sido alterado desde o checkpoint anterior. Auditoria estrutural aprovada antes e depois da rodada.
- Os 14 registros TJ-PE 2024 foram comparados integralmente com o caderno tipo 1 da prova de 01/12/2024 e o gabarito definitivo publicado em 23/01/2025. Todas as respostas coincidem; nenhuma dessas 14 questões foi anulada.
- Única divergência textual: `const-040` (questão 77), `fáticosjurídicos` → `fáticos-jurídicos`, corrigida conforme o caderno. Após a correção, nenhuma diferença textual além de espaços/quebras de linha.
- Fontes: [página oficial](https://conhecimento.fgv.br/concursos/tjpe24), [caderno tipo 1](https://conhecimento.fgv.br/sites/default/files/concursos/juiz-substituto-tjpeobj01jz-subst-pe-tipo-1.pdf), [gabarito definitivo](https://conhecimento.fgv.br/sites/default/files/concursos/gabarito_definitivo_tjpe.pdf).
- Metadados de fonte, numeração e conferência adicionados aos 14 registros; hashes atualizados em `docs/question-bank-progress.json`, preservando as demais conferências.
- Situação atual: **204 gabaritos conferidos**, incluindo 45 registros com texto conferido; **264 pendentes**. Próxima prova: **TJ-SE, 87 registros**. A conferência trata da fidelidade à prova original, sem revisão de atualização jurídica posterior.

## Continuação — 28/09/2026

- Auditoria estrutural aprovada antes e depois das alterações: 468 registros, 467 ativos.
- TJ-SC 2024 foi a próxima prova pendente na ordem de aparição do banco: 31 registros comparados integralmente com o caderno tipo 1 e o gabarito definitivo retificado em 14/11/2024, da prova aplicada em 13/10/2024. Todas as 31 letras coincidem; nenhuma das questões cadastradas dessa prova está anulada.
- Corrigidos dois hífens ausentes: `penal-028`, alternativa E, `admitese` → `admite-se`; `penal-033`, enunciado, `postaremse` → `postarem-se`. Sem alteração de gabaritos.
- Comparação textual automatizada desconsiderando espaços e quebras de linha. As diferenças restantes são um rodapé após a questão 100 e um ponto isolado excedente no próprio PDF após a questão 49; não foram incorporados ao banco.
- Fontes: [página oficial](https://conhecimento.fgv.br/concursos/tjscjuiz24), [caderno tipo 1](https://conhecimento.fgv.br/sites/default/files/concursos/juiz-substitutojz-subst-tipo-1.pdf), [gabarito definitivo retificado](https://conhecimento.fgv.br/sites/default/files/concursos/tjscjuizsub2024_gabarito_definitivov2.pdf).
- Progresso incremental: `docs/question-bank-progress.json`. Contém hashes SHA-256 de `JSON.stringify(question)` em UTF-8, números originais, situação de cada registro e hashes dos PDFs oficiais. Nas próximas rodadas, comparar os hashes atuais e revisar somente registros pendentes ou alterados.
- Os 159 registros ENAM conservam a conferência anterior apenas de gabarito (`legacy-answer-only`); não foram reanalisados. Seus hashes são uma referência criada nesta rodada, sem comprovar ausência de alterações anteriores a ela.
- Situação atual: 190 gabaritos conferidos (31 também com texto conferido); 278 registros dos demais concursos pendentes. Próxima prova: **TJ-PE, 14 registros**. A revisão não avalia atualização legislativa/jurisprudencial posterior à prova.

Os tópicos abaixo preservam o resultado histórico de 22/09/2026.

## Escopo e resultado

468 registros examinados estruturalmente, sem IDs ou enunciados duplicados, alternativas vazias/duplicadas ou índices de resposta fora dos limites. Após a revisão, 467 estão ativos e um está arquivado como anulado.

| Categoria | Questões ativas |
| --- | ---: |
| Constitucional | 64 |
| Civil | 200 |
| Penal | 73 |
| Administrativo | 85 |
| Diversos | 45 |

As letras dos gabaritos de 159 registros ENAM (2025.1 e 2025.2, tipo 1) foram comparadas com os gabaritos definitivos abaixo: 158 coincidem e um corresponde a questão anulada. A conferência não equivale à revisão jurídica atualizada de todos os enunciados e alternativas. Os 309 registros dos outros concursos FGV ainda precisam de conferência individual com os cadernos e gabaritos definitivos correspondentes.

## Correções e rastreabilidade

- `admin-012`: questão 28 do ENAM 2025.2, tipo 1, anulada no gabarito definitivo retificado em 03/12/2025. O registro foi mantido para histórico e excluído de todo sorteio, inclusive quando a categoria esgota as questões inéditas. O índice antigo não deve ser interpretado como resposta válida.
- `admin-011`, `admin-014`, `admin-015` e `admin-016`: transferidas para Diversos por integrarem formação geral/humanística (IA no Judiciário, direitos fundamentais, sociologia/mediação e gênero). IDs mantidos para compatibilidade com partidas existentes. Estatísticas históricas não foram recalculadas.
- Nos registros ENAM conferidos, foram adicionados número da questão, tipo de caderno, links oficiais e data da conferência do gabarito.
- Não foram adicionadas questões novas nesta rodada: a prioridade foi retirar uma questão anulada da pontuação e tornar as fontes rastreáveis.

## Fontes oficiais

- [ENAM 2025.2 — FGV](https://conhecimento.fgv.br/exames/enam/4exame)
- [Caderno 2025.2 tipo 1](https://conhecimento.fgv.br/sites/default/files/concursos/magistraturacns001-tipo-1_3.pdf)
- [Gabarito definitivo 2025.2 retificado](https://conhecimento.fgv.br/sites/default/files/concursos/gabarito-definitivo-v2.pdf)
- [ENAM 2025.1 — FGV, com cadernos](https://conhecimento.fgv.br/exames/enam/3exame)
- [Gabarito definitivo 2025.1 retificado](https://conhecimento.fgv.br/sites/default/files/concursos/gabarito-definitivo-enam-2025.1_v2.pdf)

## Manutenção

Execute `npm run audit:questions` após editar/importar o banco. O comando valida integridade, categorias, alternativas, metadados e justificativa de anulação; não valida interpretação jurídica. Questões anuladas devem receber `status: "annulled"`, justificativa e link oficial. Antes de adicionar provas, use o caderno e o gabarito definitivo do mesmo tipo, confira anulações/retificações e registre a numeração original. A quantidade por categoria é desigual; a roleta sorteia categorias, de modo que a maior quantidade de Civil não aumenta sua probabilidade por giro, mas Diversos se repete mais cedo em partidas longas.

## Central de revisão do aluno

Após uma resposta, o aluno pode salvar uma cópia da questão, sua alternativa, motivo e anotação. A lista persiste somente em `localStorage` neste navegador e não altera o gabarito ou a pontuação, nem envia relatos à FGV ou a uma equipe remota. Uma questão aparece uma única vez por ID; salvar novamente atualiza a anotação. O gabarito exibido na central é o snapshot salvo, devendo ser comparado com a publicação oficial. Concluir a revisão remove o item local, sem excluir a questão do banco.
