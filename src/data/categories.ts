import type { CategoryDef, CategoryId } from "../types";

export const CATEGORY_ORDER: CategoryId[] = [
  "constitucional",
  "civil",
  "penal",
  "administrativo",
  "diversos",
];

export const CATEGORIES: Record<CategoryId, CategoryDef> = {
  constitucional: {
    id: "constitucional",
    name: "Direito Constitucional",
    shortName: "Constitucional",
    color: "#4f7cf6",
    colorSoft: "#e3ebfd",
    character: {
      name: "Magna",
      portrait: "/characters/magna.webp",
      motto: "Toda grande conquista começa com uma boa base. Vamos construir a sua?",
      tagline: "Guardiã da Constituição",
    },
  },
  civil: {
    id: "civil",
    name: "Direito Civil e Processual Civil",
    shortName: "Civil",
    color: "#22b57e",
    colorSoft: "#e1f5ec",
    character: {
      name: "Codex",
      portrait: "/characters/codex.webp",
      motto: "Cada caso é um quebra-cabeça. A próxima peça está na sua resposta!",
      tagline: "Mestre dos contratos e do CPC",
    },
  },
  penal: {
    id: "penal",
    name: "Direito Penal",
    shortName: "Penal",
    color: "#ef476f",
    colorSoft: "#fbe4e8",
    character: {
      name: "Marcial",
      portrait: "/characters/marcial.webp",
      motto: "Foco, estratégia e uma questão por vez. Você está no caminho.",
      tagline: "Implacável com o Código Penal",
    },
  },
  administrativo: {
    id: "administrativo",
    name: "Direito Administrativo e Tributário",
    shortName: "Administrativo",
    color: "#f2ab27",
    colorSoft: "#faf0da",
    character: {
      name: "Erário",
      portrait: "/characters/erario.webp",
      motto: "O segredo está nos detalhes. Vamos transformar atenção em conquista!",
      tagline: "Fiscal da máquina pública",
    },
  },
  diversos: {
    id: "diversos",
    name: "Ética, LINDB, Direitos Humanos e Atualidades",
    shortName: "Diversos",
    color: "#a374ea",
    colorSoft: "#efe4fa",
    character: {
      name: "Sofia",
      portrait: "/characters/sofia.webp",
      motto: "A curiosidade abre caminhos. Que tal descobrir algo novo hoje?",
      tagline: "Sabedoria além dos códigos",
    },
  },
};

export const CATEGORY_LIST: CategoryDef[] = CATEGORY_ORDER.map(
  (id) => CATEGORIES[id],
);
