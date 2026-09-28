# Magistrivia — evolução do jogo

Revisão de 28/09/2026, baseada no código atual. Os ajustes estão locais; publicação continua pendente.

## Direção visual aplicada

Arena de estudo para adultos: azul profundo, cartões neutros, tipografia Inter, sombras mais leves e detalhes dourados. Personagens e cores das disciplinas continuam ajudando na identificação. A home explicita que os adversários são controlados pelo computador.

Próximo refinamento: harmonizar roleta, cabeçalho, medalhas de nível e telas de resultado com essa identidade. As insígnias do acervo usam símbolos tipográficos nesta primeira versão; arte vetorial própria daria mais personalidade. Não é necessário produzir dez novas expressões dos personagens para lançar.

## Regras implementadas nesta revisão

- Modo infinito por disciplina, sem cronômetro, com sequência persistida ao sair. Dez acertos seguidos concedem uma chave. Erro reinicia a sequência, mas não remove chave conquistada. Recordes separados dos modos de 60 segundos.
- Baú disponível após obter uma chave de cada uma das cinco disciplinas. Missões mantêm recompensas independentes. Chaves e sequências reiniciam à meia-noite local; o recorde de sequência permanece.
- Baú: 200 Honorários, 300 de Mérito e uma das oito insígnias cosméticas, todas com chance de 12,5%. Insígnia repetida é convertida automaticamente em 100 Honorários adicionais. Valores iniciais, ainda sujeitos a balanceamento com dados reais.
- Insígnias persistem no progresso e no backup. Backups antigos recebem coleção vazia. Baús já abertos antes da mudança permanecem abertos naquele dia.
- Missão de girar a roleta substituída por responder dez questões em qualquer modo.
- Sequência diária exige resposta efetiva; giro ou tempo esgotado no duelo não contam.
- Rodada vazia de Lei Seca não concede XP nem avança a missão de rodadas.
- Encerramento de Lei Seca protegido contra registro duplicado; cálculo de recompensa compartilhado entre crédito e tela de resultado.
- Missões e sequência atualizadas ao focar o app e a cada 30 segundos, inclusive após meia-noite.
- Gasto inválido, negativo ou não finito é rejeitado.
- Duelo bloqueia voltar durante giro, escolha da coroa, pergunta e resultado. Reabrir restaura a jogada, incluindo prazo absoluto e ajudas usadas; o relógio não reinicia. Resultado retomado não concede novamente o prêmio da resposta. A navegação é liberada ao avançar para a roleta ou passar a vez.

## Economia: diagnóstico

| Ação | Honorários | Mérito |
| --- | ---: | ---: |
| Acerto no duelo | 10 | 20 |
| Personagem, adicional ao acerto | 25 | 50 |
| Vitória | 100 | 200 |
| Derrota | 15 | 40 |
| Missão | 40 | 60 |
| Acerto de Lei Seca | 2 | 6 |
| Baú após cinco chaves | 200 (+100 se repetida) | 300 |

Lei Seca contra o tempo também concede 5 moedas por 100 pontos e 10 XP por rodada com respostas. No infinito, cada acerto concede 2 moedas e 6 XP, imediatamente, sem bônus por encerrar. Ajudas do duelo custam 25 para eliminar duas alternativas, 15 para adicionar 30 segundos e 40 para pular.

Três missões e um baú injetam 320–420 moedas/dia, antes dos acertos. As cinco chaves exigem pelo menos cinquenta acertos, que rendem outras 100 moedas. Não há evidência de uso suficiente para afirmar que essa proporção retém usuários ou está equilibrada. Medir saldo acumulado, frequência de compra, taxa de conquista das cinco chaves e acertos com/sem ajuda antes de reajustar preços. O desafio diário é exigente; acompanhar abandono por frustração e tempo necessário para completá-lo.

Honorários são moeda virtual, sem remuneração financeira. Hoje não compram ajudas na Lei Seca.

## Próximas entregas, em ordem

1. **Qualidade do estudo:** caderno de erros reais com revisões espaçadas. A tela de revisão atual atende relatos sobre questões; não deve ser confundida com um sistema de recuperação de aprendizagem. Separar acertos assistidos das estatísticas de domínio.
2. **Lei Seca com ajudas:** oferecer modo padrão e modo com ajudas, com recordes separados. No modo com ajudas, permitir uma extensão de tempo por rodada, exibindo preço e limite antes do início. Registrar configuração e uso da ajuda junto ao recorde. Evitar comparar recordes de durações diferentes. Implementação ainda pendente.
3. **Coleção duradoura:** conjuntos por disciplina, vitrine de item equipado e novos conjuntos após os oito iniciais. Não aumentar pontuação por raridade. Com oito itens equiprováveis e repetição, completar o acervo exige em média aproximadamente 22 baús, sem prazo garantido.
4. **Missões acessíveis:** permitir escolher trilha de duelo ou Lei Seca para quem só tem poucos minutos. Hoje as três missões podem exigir ambos os modos, e conquistar personagem depende da partida. Elas não bloqueiam o baú das chaves.
5. **Integridade do jogo:** pergunta em andamento, prazo e ajudas agora persistem. Próximos passos: validar profundamente todos os campos importados no backup e conciliar alterações entre abas.
6. **Validação de lançamento:** coroa, vitória, subida de nível, +30s, pular, resgate visual de missões, coleção completa, telefone físico, atualização PWA e funcionamento offline. A checagem de largura não substitui esses fluxos.
7. **Serviço online:** contas e sincronização antes de competição real. Pontuação validada no servidor para rankings; armazenamento local é editável. Métricas de retorno D1/D7, sessões de estudo concluídas e recuperação de erros, com controle de privacidade.

## Verificação desta entrega

- Build de produção e tipos: aprovados.
- Lint: sem erros; aviso já existente sobre atualização de estado em efeito em `App.tsx`.
- Auditoria estrutural: 468 questões cadastradas, 466 ativas. Não substitui conferência jurídica.
- Navegador: bloqueio e abertura única do baú, entrega de insígnia, backup com coleção, sequência por resposta, rodada vazia, gasto inválido e limites de nível 1–100 verificados.
- Regressão reproduzível: `node scripts/test-progress.mjs`. Inclui cinco chaves, reinício após erro, repetida convertida, persistência, meia-noite e compatibilidade com progresso antigo.
- Fluxo infinito no navegador: cinco temas disponíveis, ausência de cronômetro, dez respostas corretas pela interface concedendo chave e baú bloqueado com apenas uma chave.
- Duelo: `node scripts/test-match-resume.mjs` verifica retomada de giro, pergunta, prazo, ajudas, resultado, coroa e passagem de vez. No navegador, conferidos bloqueio de voltar, mesma pergunta após reload, eliminação e +30s persistentes, resultado retomado sem XP duplicado e navegação liberada ao avançar.
- Home inspecionada em captura de 390 px; largura sem overflow em 390 e 1280 px. Nenhuma exceção de execução capturada nesse teste.
- Conteúdo jurídico, fontes da Convenção Americana e atualização legislativa não foram alterados nesta entrega.
