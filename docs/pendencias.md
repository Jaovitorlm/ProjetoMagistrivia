# Pendências para finalizar o redesenho

## Revisão de produto e economia — 28/09/2026

Veja o [plano de evolução](plano-evolucao.md) para diagnóstico, regras e prioridades.

- [x] Primeira passagem de visual adulto: azul profundo, Inter e sombras discretas.
- [x] Baú condicionado às cinco chaves diárias, com explicação na interface; missões mantêm recompensas independentes.
- [x] Modo infinito de Lei Seca por disciplina: dez acertos seguidos concedem a chave; erro reinicia sequência.
- [x] Acervo com oito insígnias, repetidas convertidas em moedas e persistência no backup.
- [x] Sequência diária ligada a respostas; missão de giros substituída por estudo.
- [x] Remover recompensa de rodada vazia e proteger encerramento duplicado na Lei Seca.
- [x] Verificar regras do baú e restauração de backup com coleção no navegador.
- [x] Testar chaves, repetidas, compatibilidade com progresso antigo e virada do dia (`node scripts/test-progress.mjs`).
- [x] Impedir saída durante jogada do duelo e restaurar pergunta, resultado, prazo e ajudas após recarregar (`node scripts/test-match-resume.mjs` e fluxo no navegador).
- [ ] Implementar ajudas na Lei Seca com recordes separados por modo.
- [ ] Harmonizar as demais telas e produzir arte própria para o acervo.
- [ ] Concluir fluxos manuais e testes em aparelho físico listados abaixo.

As pendências originais abaixo continuam valendo onde não foram encerradas explicitamente. Novas expressões e mascote são opcionais para a primeira publicação.

Estado em 28/09/2026. O redesenho está no branch `game-redesign`, com 2 commits ainda não enviados ao GitHub e não publicados.

## Sua parte

- [ ] **Testar no celular.** Rode `npm run dev -- --host` e abra no telefone o endereço "Network" que aparecer no terminal (o celular precisa estar na mesma rede Wi-Fi). Vale conferir:
  - arrastar as abas para os lados;
  - girar a roleta;
  - responder uma questão;
  - jogar uma rodada de Lei Seca, arrastando os cartões;
  - abrir o baú do dia.
- [ ] **Gerar as imagens** pedidas em [`art-requests.md`](art-requests.md) e colocar os arquivos em `public/`. Por prioridade:
  1. Personagens comemorando e tristes (10 imagens).
  2. Ícone novo do app em 1024 px. O ícone atual e a prévia de link (`og-image.png`) ainda estão no visual escuro antigo.
  3. Insígnias das 8 patentes.
  4. Mascote "Vade Mecum" (opcional).
- [ ] **Aprovar** o visual e as regras de recompensa (valores em `src/game/progress.ts`, em `REWARDS`, `POWERUP_COST` e `MISSIONS`). Se quiser mudar algum valor, é só dizer.

## Minha parte (depois da sua)

- [ ] Integrar as imagens:
  - expressões nas telas de acerto, erro e vitória;
  - insígnias na aba Coleção;
  - ícones em todos os tamanhos e nova `og-image.png`.
- [ ] Testar no navegador os fluxos que ainda não foram exercitados manualmente (a lógica compila e passou na checagem de tipos, mas não vi na tela):
  - [ ] cair na **coroa** e escolher um personagem;
  - [ ] **vencer** uma partida (tela de vitória com confete);
  - [ ] **subir de nível** (janela de "Subiu de nível!");
  - [ ] ajudas **"+30s"** e **"Pular"** ("Eliminar 2" já foi testada);
  - [ ] **resgatar uma missão** completa;
  - [ ] exportar e importar **backup** com o progresso novo.
- [ ] Juntar `game-redesign` no `master` e publicar (Vercel), depois da sua aprovação.

## Conteúdo da Lei Seca

- [ ] **Convenção Americana de Direitos Humanos** (Direitos Humanos no ENAM). O PDF do Planalto é imagem escaneada e o site da CIDH/OEA recusou a conexão. Opções: outra fonte oficial em texto ou transcrição conferida. Prioridade baixa, porque essa disciplina é mais doutrina do que lei.
- [ ] **Revisão amostral por você:** jogue algumas rodadas e anote pegadinhas estranhas. Cada tipo de troca pode ser ajustado em `scripts/lei-seca/mutations.mjs`, sem mexer no texto da lei.
- [ ] **Atualização legislativa:** rodar `node scripts/lei-seca/build.mjs --fresh` de tempos em tempos (por exemplo, antes de cada edição do ENAM) para buscar os textos atualizados.

## Próxima fase (precisa de servidor, decidir depois)

- [ ] Contas de usuário e progresso sincronizado entre aparelhos.
- [ ] Ranking e desafiar amigos de verdade (hoje os adversários são bots).
- [ ] Notificações de "sua vez" e lembrete do Expediente.
- [ ] Métricas de uso, para medir se a retenção melhorou.
