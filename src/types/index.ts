export type CategoryId =
  | "constitucional"
  | "civil"
  | "penal"
  | "administrativo"
  | "diversos";

export type Difficulty = 1 | 2 | 3;

export interface QuestionSource {
  banca: string;
  prova: string;
  ano: number;
  questionNumber?: number;
  booklet?: string;
  url?: string;
  answerKeyUrl?: string;
  answerKeyCheckedAt?: string;
}

export interface Question {
  id: string;
  category: CategoryId;
  difficulty: Difficulty;
  question: string;
  options: string[];
  correctIndex: number;
  source: QuestionSource;
  status?: "active" | "annulled";
  reviewNote?: string;
}

export interface CategoryDef {
  id: CategoryId;
  name: string;
  shortName: string;
  color: string;
  colorSoft: string;
  character: {
    name: string;
    tagline: string;
    portrait: string;
    motto: string;
  };
}

export type WheelSegmentId = CategoryId | "crown";

export type TurnOwner = "player" | "bot";

export type MatchPhase =
  | "waiting"
  | "turn-idle"
  | "wheel-spinning"
  | "question"
  | "question-result"
  | "crown-select"
  | "crown-question"
  | "crown-result"
  | "match-end";

export interface DuelParticipant {
  id: string;
  name: string;
  isBot: boolean;
  avatarSeed: string;
  crownProgress: number;
  characters: CategoryId[];
}

export interface BotProfileData {
  name: string;
  avatarSeed: string;
  skill: number;
  bio: string;
}

export interface Match {
  /** Estado da jogada em andamento, retomado sem sortear outra questão. */
  activeTurn?: MatchTurnSnapshot;
  id: string;
  createdAt: number;
  updatedAt: number;
  bot: BotProfileData;
  player: DuelParticipant;
  botParticipant: DuelParticipant;
  usedQuestionIds: string[];
  status: "ongoing" | "finished";
  winner: TurnOwner | null;
  log: string[];
  /** De quem é a vez agora. Quando "bot", a partida está "processando" a resposta do adversário. */
  turn: TurnOwner;
  /** Timestamp a partir do qual o turno do bot pode ser resolvido (simula o tempo de resposta do adversário). */
  botTurnReadyAt: number | null;
  playerFirstTurnDone: boolean;
  botFirstTurnDone: boolean;
}

export interface QuestionSession {
  deadline: number;
  limit: number;
  hidden: number[];
}

export interface MatchTurnSnapshot {
  phase: MatchPhase;
  pendingSegment: WheelSegmentId | null;
  currentQuestion: Question | null;
  isCrownAttempt: boolean;
  currentCategory: CategoryId | null;
  progressWasFull: boolean;
  lastAnswer: { correct: boolean; chosenIndex: number } | null;
  questionSession: QuestionSession | null;
}

export interface PlayerStats {
  matchesPlayed: number;
  matchesWon: number;
  currentWinStreak: number;
  bestWinStreak: number;
  totalCorrect: number;
  totalAnswered: number;
  perCategory: Record<CategoryId, { correct: number; total: number }>;
}
