import { useCallback, useEffect, useReducer } from "react";
import { CATEGORIES, CATEGORY_ORDER } from "../data/categories";
import { drawQuestion } from "../data/questionBank";
import { loadMatches, rollBotCooldownMs, saveMatches, upsertMatch } from "./matches";
import type {
  CategoryId,
  DuelParticipant,
  Match,
  MatchPhase,
  Question,
  QuestionSession,
  TurnOwner,
  WheelSegmentId,
} from "../types";

const CROWN_WEIGHT = 0.1;
const FIRST_TURN_CHARACTER_CAP = 3;

function rollWheelSegment(): WheelSegmentId {
  if (Math.random() < CROWN_WEIGHT) return "crown";
  const idx = Math.floor(Math.random() * CATEGORY_ORDER.length);
  return CATEGORY_ORDER[idx];
}

function unownedCategories(p: DuelParticipant): CategoryId[] {
  return CATEGORY_ORDER.filter((c) => !p.characters.includes(c));
}

function pushLog(match: Match, message: string): string[] {
  return [...match.log.slice(-19), message];
}

interface EngineState {
  match: Match;
  phase: MatchPhase;
  pendingSegment: WheelSegmentId | null;
  currentQuestion: Question | null;
  isCrownAttempt: boolean;
  currentCategory: CategoryId | null;
  progressWasFull: boolean;
  lastAnswer: { correct: boolean; chosenIndex: number } | null;
  pendingExit: boolean;
  questionSession: QuestionSession | null;
}

type Action =
  | { type: "REQUEST_SPIN" }
  | { type: "WHEEL_LANDED" }
  | { type: "SELECT_CROWN_CATEGORY"; category: CategoryId }
  | { type: "ANSWER"; chosenIndex: number }
  | { type: "SKIP" }
  | { type: "UPDATE_QUESTION_SESSION"; session: QuestionSession }
  | { type: "ADVANCE" };

export function initialState(match: Match): EngineState {
  if (match.status === "ongoing" && match.turn === "player" && match.activeTurn) {
    return { ...match.activeTurn, match, pendingExit: false };
  }
  const phase: MatchPhase =
    match.status === "finished"
      ? "match-end"
      : match.turn === "bot"
        ? "waiting"
        : "turn-idle";
  return {
    match,
    phase,
    pendingSegment: null,
    currentQuestion: null,
    isCrownAttempt: false,
    currentCategory: null,
    progressWasFull: false,
    lastAnswer: null,
    pendingExit: false,
    questionSession: null,
  };
}

/** Encerra a vez do jogador: agenda o "tempo de resposta" do adversário e sinaliza saída pro dashboard. */
function endPlayerTurn(state: EngineState): EngineState {
  const now = Date.now();
  return {
    ...state,
    match: {
      ...state.match,
      turn: "bot" as TurnOwner,
      botTurnReadyAt: now + rollBotCooldownMs(),
      playerFirstTurnDone: true,
      updatedAt: now,
    },
    pendingExit: true,
    currentQuestion: null,
    isCrownAttempt: false,
    currentCategory: null,
    progressWasFull: false,
  };
}

function reduceTurn(state: EngineState, action: Action): EngineState {
  switch (action.type) {
    case "REQUEST_SPIN": {
      if (state.phase !== "turn-idle") return state;
      return { ...state, phase: "wheel-spinning", pendingSegment: rollWheelSegment() };
    }

    case "WHEEL_LANDED": {
      const segment = state.pendingSegment;
      if (!segment) return state;

      if (segment === "crown") {
        const options = unownedCategories(state.match.player);
        if (options.length === 0) return { ...state, phase: "turn-idle", pendingSegment: null };
        return {
          ...state,
          phase: "crown-select",
          isCrownAttempt: true,
          progressWasFull: false,
          pendingSegment: null,
        };
      }

      const question = drawQuestion(segment, new Set(state.match.usedQuestionIds));
      return {
        ...state,
        phase: "question",
        currentQuestion: question,
        questionSession: { deadline: Date.now() + 120_000, limit: 120, hidden: [] },
        isCrownAttempt: false,
        currentCategory: segment,
        pendingSegment: null,
      };
    }

    case "SELECT_CROWN_CATEGORY": {
      if (state.phase !== "crown-select" || state.match.player.characters.includes(action.category)) return state;
      const question = drawQuestion(action.category, new Set(state.match.usedQuestionIds));
      return {
        ...state,
        phase: "crown-question",
        currentCategory: action.category,
        currentQuestion: question,
        questionSession: { deadline: Date.now() + 120_000, limit: 120, hidden: [] },
      };
    }

    case "ANSWER": {
      if (
        (state.phase !== "question" && state.phase !== "crown-question") ||
        !state.currentQuestion
      ) {
        return state;
      }
      const chosenIndex = state.questionSession && Date.now() >= state.questionSession.deadline ? -1 : action.chosenIndex;
      const correct = chosenIndex === state.currentQuestion.correctIndex;
      const usedQuestionIds = [...state.match.usedQuestionIds, state.currentQuestion.id];
      const player = state.match.player;

      if (state.phase === "crown-question") {
        const category = state.currentCategory as CategoryId;
        const updatedPlayer: DuelParticipant = correct
          ? { ...player, characters: [...player.characters, category] }
          : player;
        return {
          ...state,
          phase: "crown-result",
          lastAnswer: { correct, chosenIndex },
          match: {
            ...state.match,
            usedQuestionIds,
            player: updatedPlayer,
            updatedAt: Date.now(),
            log: pushLog(
              state.match,
              correct
                ? `Você conquistou o personagem de ${CATEGORIES[category].shortName}!`
                : "O personagem espera pela próxima tentativa. Continue construindo seu caminho.",
            ),
          },
        };
      }

      const nextProgress = correct ? Math.min(3, player.crownProgress + 1) : player.crownProgress;
      const updatedPlayer: DuelParticipant = { ...player, crownProgress: nextProgress };
      return {
        ...state,
        phase: "question-result",
        lastAnswer: { correct, chosenIndex },
        match: {
          ...state.match,
          usedQuestionIds,
          player: updatedPlayer,
          updatedAt: Date.now(),
          log: pushLog(
            state.match,
            correct ? `Você acertou! (${nextProgress}/3 coroas)` : "Mais uma questão para aprender. Sua jornada continua.",
          ),
        },
      };
    }

    case "SKIP": {
      // Ajuda "Pular": troca a questão por outra da mesma matéria, sem contar resposta.
      if ((state.phase !== "question" && state.phase !== "crown-question") || !state.currentQuestion || !state.currentCategory) {
        return state;
      }
      const usedQuestionIds = [...state.match.usedQuestionIds, state.currentQuestion.id];
      const question = drawQuestion(state.currentCategory, new Set(usedQuestionIds));
      if (!question || question.id === state.currentQuestion.id) return state;
      return { ...state, currentQuestion: question, questionSession: { deadline: Date.now() + 120_000, limit: 120, hidden: [] }, match: { ...state.match, usedQuestionIds } };
    }

    case "UPDATE_QUESTION_SESSION": {
      if (state.phase !== "question" && state.phase !== "crown-question") return state;
      return { ...state, questionSession: action.session };
    }

    case "ADVANCE": {
      const player = state.match.player;

      if (state.phase === "crown-result") {
        if (player.characters.length >= 5) {
          return {
            ...state,
            phase: "match-end",
            match: { ...state.match, status: "finished", winner: "player" as TurnOwner },
          };
        }

        const correct = state.lastAnswer?.correct ?? false;
        const resetPlayer: DuelParticipant = state.progressWasFull
          ? { ...player, crownProgress: 0 }
          : player;

        const cappedByFirstTurn =
          correct && !state.match.playerFirstTurnDone && resetPlayer.characters.length >= FIRST_TURN_CHARACTER_CAP;

        if (!correct || cappedByFirstTurn) {
          return endPlayerTurn({ ...state, match: { ...state.match, player: resetPlayer } });
        }

        return {
          ...state,
          phase: "turn-idle",
          isCrownAttempt: false,
          currentCategory: null,
          currentQuestion: null,
          progressWasFull: false,
          match: { ...state.match, player: resetPlayer },
        };
      }

      if (state.phase === "question-result") {
        const correct = state.lastAnswer?.correct ?? false;
        if (correct && player.crownProgress >= 3) {
          return {
            ...state,
            phase: "crown-select",
            isCrownAttempt: true,
            progressWasFull: true,
            currentQuestion: null,
          };
        }
        if (correct) {
          return { ...state, phase: "turn-idle", currentQuestion: null };
        }
        return endPlayerTurn(state);
      }

      return state;
    }

    default:
      return state;
  }
}

/** Salva também as fases sem alteração de placar (giro, pergunta e escolha da coroa). */
export function reducer(state: EngineState, action: Action): EngineState {
  const next = reduceTurn(state, action);
  if (next === state) return state;
  const { match, pendingExit, ...snapshot } = next;
  return {
    ...next,
    match: { ...match, activeTurn: pendingExit || match.status === "finished" || match.turn === "bot" ? undefined : snapshot },
  };
}

export function useMatchEngine(initialMatch: Match) {
  const [state, dispatch] = useReducer(reducer, initialMatch, initialState);

  useEffect(() => {
    saveMatches(upsertMatch(loadMatches(), state.match));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [state.match]);

  const requestSpin = useCallback(() => dispatch({ type: "REQUEST_SPIN" }), []);
  const wheelLanded = useCallback(() => dispatch({ type: "WHEEL_LANDED" }), []);
  const selectCrownCategory = useCallback(
    (category: CategoryId) => dispatch({ type: "SELECT_CROWN_CATEGORY", category }),
    [],
  );
  const answer = useCallback((chosenIndex: number) => dispatch({ type: "ANSWER", chosenIndex }), []);
  const advance = useCallback(() => dispatch({ type: "ADVANCE" }), []);
  const skip = useCallback(() => dispatch({ type: "SKIP" }), []);
  const updateQuestionSession = useCallback((session: QuestionSession) => dispatch({ type: "UPDATE_QUESTION_SESSION", session }), []);

  return { state, requestSpin, wheelLanded, selectCrownCategory, answer, advance, skip, updateQuestionSession };
}

export type { EngineState };
