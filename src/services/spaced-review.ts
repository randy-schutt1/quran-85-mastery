import type {
  ReviewCardState,
  ReviewDirection,
  ReviewRating,
} from '@/domain/types';

// A simple, explainable spaced-review engine. Kept isolated behind this module
// so it can be swapped for FSRS/SM-2 later without touching the UI.
// All functions are pure and take an explicit `now` for deterministic testing.

export const MAX_INTERVAL_DAYS = 180;
const AGAIN_MINUTES = 10;
const STABLE_MIN_REVIEWS = 3;
const STABLE_MIN_INTERVAL_DAYS = 14;
const DEFAULT_EASE = 2.5;

const MINUTE_MS = 60_000;
const DAY_MS = 86_400_000;

function addMinutes(now: Date, minutes: number): string {
  return new Date(now.getTime() + minutes * MINUTE_MS).toISOString();
}

function addDays(now: Date, days: number): string {
  return new Date(now.getTime() + days * DAY_MS).toISOString();
}

function clampInterval(days: number): number {
  return Math.min(MAX_INTERVAL_DAYS, Math.max(0, days));
}

export function newCardId(
  vocabularyItemId: string,
  direction: ReviewDirection,
): string {
  return `${vocabularyItemId}:${direction}`;
}

export function createCardState(
  vocabularyItemId: string,
  direction: ReviewDirection,
  now: Date,
): ReviewCardState {
  return {
    id: newCardId(vocabularyItemId, direction),
    vocabularyItemId,
    direction,
    dueAt: now.toISOString(),
    intervalDays: 0,
    ease: DEFAULT_EASE,
    correctStreak: 0,
    lapseCount: 0,
    reviewCount: 0,
  };
}

/**
 * Apply a self-graded rating to a card and return the next card state.
 * Documented algorithm (see docs/architecture.md):
 *
 * New card (intervalDays === 0):
 *   again -> +10min, interval stays 0
 *   hard  -> 1 day
 *   good  -> 1 day
 *   easy  -> 4 days
 *
 * Existing card:
 *   again -> +10min, interval reset to 0, streak reset, lapse++
 *   hard  -> max(1, round(prev * 1.2))
 *   good  -> max(1, round(prev * 2.4))
 *   easy  -> max(4, round(prev * 3.5))
 *
 * Intervals are capped at MAX_INTERVAL_DAYS.
 */
export function applyRating(
  card: ReviewCardState,
  rating: ReviewRating,
  now: Date,
): ReviewCardState {
  const isNew = card.intervalDays === 0 && card.reviewCount === 0;
  const prev = card.intervalDays;
  const reviewCount = card.reviewCount + 1;
  const lastReviewedAt = now.toISOString();

  if (rating === 'again') {
    return {
      ...card,
      dueAt: addMinutes(now, AGAIN_MINUTES),
      intervalDays: 0,
      correctStreak: 0,
      lapseCount: card.lapseCount + (isNew ? 0 : 1),
      reviewCount,
      lastReviewedAt,
    };
  }

  let nextInterval: number;
  if (isNew) {
    nextInterval = rating === 'easy' ? 4 : 1;
  } else if (rating === 'hard') {
    nextInterval = Math.max(1, Math.round(prev * 1.2));
  } else if (rating === 'good') {
    nextInterval = Math.max(1, Math.round(prev * 2.4));
  } else {
    nextInterval = Math.max(4, Math.round(prev * 3.5));
  }
  nextInterval = clampInterval(nextInterval);

  // Light ease nudging — kept gentle and bounded.
  let ease = card.ease;
  if (rating === 'hard') ease = Math.max(1.3, ease - 0.15);
  if (rating === 'easy') ease = Math.min(3.0, ease + 0.1);

  return {
    ...card,
    dueAt: addDays(now, nextInterval),
    intervalDays: nextInterval,
    ease,
    correctStreak: card.correctStreak + 1,
    reviewCount,
    lastReviewedAt,
  };
}

export function isCorrect(rating: ReviewRating): boolean {
  return rating !== 'again';
}

/** A card is "stable" after enough successful reps at a long enough interval. */
export function isCardStable(card: ReviewCardState): boolean {
  return (
    card.correctStreak >= STABLE_MIN_REVIEWS &&
    card.intervalDays >= STABLE_MIN_INTERVAL_DAYS
  );
}

export function isDue(card: ReviewCardState, now: Date): boolean {
  return new Date(card.dueAt).getTime() <= now.getTime();
}

export function isOverdue(card: ReviewCardState, now: Date): boolean {
  // Overdue = due more than a day ago (distinct from "due today").
  return new Date(card.dueAt).getTime() < now.getTime() - DAY_MS;
}
