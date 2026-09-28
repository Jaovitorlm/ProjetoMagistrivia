// Leis usadas no modo Lei Seca, escolhidas pelo que o ENAM (FGV) cobra.
// Textos oficiais do Planalto e do CNJ (domínio público: Lei 9.610/98, art. 8º, IV).
//
// Por que estas leis e estes artigos (levantamento de set/2026):
// - O ENAM tem 8 disciplinas: Constitucional (16 questões), Civil, Processo Civil e
//   Penal (12 cada), Administrativo (10), Formação Humanística, Direitos Humanos e
//   Empresarial (6 cada). Processo Penal, CTN, ECA e CDC não fazem parte do exame.
// - Lei seca é ~58% das questões; é quase absoluta em Processo Civil (~74%) e
//   Civil (~69%). Fontes: Blog do Mege, "ENAM VI: peso de cada disciplina" e
//   "Raio-X dos últimos exames"; "Entenda as 16 questões de Direito Constitucional".
// - `focus` limita a lei aos artigos mais cobrados (faixas de números de artigo).
//
// A categoria liga cada lei a um personagem do jogo.
const B = "https://www.planalto.gov.br/ccivil_03";

export const DIPLOMAS = [
  {
    id: "cf", name: "Constituição Federal", short: "CF/88", category: "constitucional",
    url: `${B}/constituicao/constituicao.htm`,
    stopAt: /ATO DAS DISPOSI[ÇC][ÕO]ES CONSTITUCIONAIS TRANSIT[ÓO]RIAS/,
    // Direitos fundamentais, nacionalidade e direitos políticos; Administração Pública;
    // Judiciário, CNJ e MP; limitações ao poder de tributar; saúde.
    focus: [[1, 17], [37, 41], [92, 130], [150, 152], [196, 200]],
  },
  { id: "cc", name: "Código Civil", short: "CC", category: "civil", url: `${B}/leis/2002/l10406compilada.htm` },
  { id: "cpc", name: "Código de Processo Civil", short: "CPC", category: "civil", url: `${B}/_ato2015-2018/2015/lei/l13105.htm` },
  { id: "falencia", name: "Lei de Falências e Recuperação", short: "Lei 11.101/05", category: "civil", url: `${B}/_ato2004-2006/2005/lei/l11101.htm` },
  {
    id: "cp", name: "Código Penal", short: "CP", category: "penal", url: `${B}/decreto-lei/del2848compilado.htm`,
    // Parte Geral e crimes contra a Administração Pública.
    focus: [[1, 120], [312, 359]],
  },
  { id: "abuso", name: "Lei de Abuso de Autoridade", short: "Lei 13.869/19", category: "penal", url: `${B}/_ato2019-2022/2019/lei/l13869.htm` },
  { id: "licitacoes", name: "Lei de Licitações e Contratos", short: "Lei 14.133/21", category: "administrativo", url: `${B}/_ato2019-2022/2021/lei/l14133.htm` },
  { id: "lia", name: "Lei de Improbidade Administrativa", short: "Lei 8.429/92", category: "administrativo", url: `${B}/leis/l8429.htm` },
  { id: "processo-adm", name: "Lei do Processo Administrativo", short: "Lei 9.784/99", category: "administrativo", url: `${B}/leis/l9784.htm` },
  { id: "lindb", name: "Lei de Introdução às Normas do Direito Brasileiro", short: "LINDB", category: "administrativo", url: `${B}/decreto-lei/del4657compilado.htm` },
  { id: "etica", name: "Código de Ética da Magistratura Nacional", short: "Código de Ética", category: "diversos", url: "https://atos.cnj.jus.br/atos/detalhar/127",
    // A página traz a resolução (arts. 1º e 2º) antes do Código; começa no Código.
    startAt: /^CAP[ÍI]TULO I$/ },
  { id: "loman", name: "Lei Orgânica da Magistratura", short: "LOMAN", category: "diversos", url: `${B}/leis/lcp/lcp35.htm` },
];
