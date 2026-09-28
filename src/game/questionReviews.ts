import type { Question } from "../types";

export const REVIEWS_STORAGE_KEY = "magistrivia:question-reviews:v1";
export const REVIEW_REASONS = ["Suspeita de gabarito incorreto", "Enunciado ou alternativas com problema", "Possível mudança na legislação", "Quero estudar esta questão novamente"] as const;
export interface QuestionReview {
  question: Question;
  chosenIndex: number | null;
  reason: string;
  note: string;
  savedAt: number;
}

export function loadQuestionReviews(): QuestionReview[] {
  try {
    const parsed: unknown = JSON.parse(localStorage.getItem(REVIEWS_STORAGE_KEY) ?? "[]");
    if (!Array.isArray(parsed)) return [];
    return parsed.filter((r): r is QuestionReview => !!r && typeof r.question?.id === "string" && typeof r.question.question === "string" && Array.isArray(r.question.options) && r.question.options.every((o: unknown) => typeof o === "string") && !!r.question.source && typeof r.reason === "string" && typeof r.note === "string" && typeof r.savedAt === "number");
  } catch { return []; }
}

function persist(reviews: QuestionReview[]): boolean {
  try { localStorage.setItem(REVIEWS_STORAGE_KEY, JSON.stringify(reviews)); return true; }
  catch { return false; }
}

export function saveQuestionReview(review: QuestionReview): boolean {
  return persist([review, ...loadQuestionReviews().filter(r => r.question.id !== review.question.id)]);
}

export function removeQuestionReview(id: string): boolean {
  return persist(loadQuestionReviews().filter(r => r.question.id !== id));
}
