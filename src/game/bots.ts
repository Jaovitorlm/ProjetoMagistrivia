import { CATEGORY_ORDER } from "../data/categories";
import type { BotProfileData, CategoryId, DuelParticipant } from "../types";

export type BotProfile = BotProfileData;

const BOT_POOL: BotProfile[] = [
  { name: "Larissa M.", avatarSeed: "larissa", skill: 1.15, bio: "3ª tentativa no TJ-SP" },
  { name: "Rafael C.", avatarSeed: "rafael", skill: 0.9, bio: "estudando há 8 meses" },
  { name: "Beatriz A.", avatarSeed: "beatriz", skill: 1.2, bio: "ex-defensoria, foco em juiz" },
  { name: "Thiago S.", avatarSeed: "thiago", skill: 0.85, bio: "primeira prova de magistratura" },
  { name: "Camila R.", avatarSeed: "camila", skill: 1.05, bio: "aprovada em cartório, quer TJ" },
  { name: "Bruno F.", avatarSeed: "bruno", skill: 0.95, bio: "servidor do TJ estudando p/ juiz" },
  { name: "Juliana P.", avatarSeed: "juliana", skill: 1.25, bio: "mestranda em direito constitucional" },
  { name: "Diego N.", avatarSeed: "diego", skill: 1.0, bio: "cursinho intensivo há 1 ano" },
  { name: "Fernanda L.", avatarSeed: "fernanda", skill: 1.1, bio: "procuradoria, migrando p/ magistratura" },
  { name: "Marcos V.", avatarSeed: "marcos", skill: 0.9, bio: "concurseiro de plantão" },
];

export function pickRandomBot(): BotProfile {
  return BOT_POOL[Math.floor(Math.random() * BOT_POOL.length)];
}

/** Probabilidade-base de acerto por dificuldade (1 fácil, 3 difícil), antes do multiplicador de skill. */
const BASE_ACCURACY: Record<1 | 2 | 3, number> = {
  1: 0.8,
  2: 0.62,
  3: 0.45,
};

function randomDifficulty(): 1 | 2 | 3 {
  const r = Math.random();
  if (r < 0.4) return 1;
  if (r < 0.75) return 2;
  return 3;
}

function botAnswersCorrectly(bot: BotProfile, difficulty: 1 | 2 | 3): boolean {
  const chance = Math.min(0.95, BASE_ACCURACY[difficulty] * bot.skill);
  return Math.random() < chance;
}

const CROWN_WEIGHT = 0.1;
const MAX_SPINS_PER_TURN = 8;

function unownedCategories(p: DuelParticipant): CategoryId[] {
  return CATEGORY_ORDER.filter((c) => !p.characters.includes(c));
}

export interface BotTurnResult {
  participant: DuelParticipant;
  wonCategory: CategoryId | null;
}

/**
 * Resolve o turno inteiro do bot de uma vez, nos bastidores — o jogador nunca
 * vê pergunta por pergunta do adversário, só o resultado final na partida.
 * `isFirstTurn` limita a 3 personagens conquistados no primeiro turno do bot,
 * espelhando a mesma regra aplicada ao turno inicial do jogador.
 */
export function simulateBotTurn(
  bot: BotProfile,
  participant: DuelParticipant,
  isFirstTurn: boolean,
): BotTurnResult {
  let current = participant;
  let wonCategory: CategoryId | null = null;

  for (let spin = 0; spin < MAX_SPINS_PER_TURN; spin++) {
    const options = unownedCategories(current);
    if (options.length === 0) break;

    const landedCrown = current.crownProgress >= 3 || Math.random() < CROWN_WEIGHT;

    if (landedCrown) {
      const category = options[Math.floor(Math.random() * options.length)];
      const success = botAnswersCorrectly(bot, randomDifficulty());
      if (success) {
        current = {
          ...current,
          crownProgress: 0,
          characters: [...current.characters, category],
        };
        wonCategory = category;
        if (isFirstTurn && current.characters.length >= 3) break;
      } else {
        current = { ...current, crownProgress: 0 };
        break;
      }
      continue;
    }

    const success = botAnswersCorrectly(bot, randomDifficulty());
    if (success) {
      const nextProgress = Math.min(3, current.crownProgress + 1);
      current = { ...current, crownProgress: nextProgress };
    } else {
      break;
    }
  }

  return { participant: current, wonCategory };
}
