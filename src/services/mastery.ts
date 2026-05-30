import type { ReviewCardState, VocabularyItem } from '@/domain/types';
import { isCardStable } from './spaced-review';

// Transparent, documented mastery math. Everything here is pure and testable.
// Mastery is a 0..1 score; we surface it as a percentage in the UI.

export type CardsByDirection = {
  arabic_to_english?: ReviewCardState;
  english_to_arabic?: ReviewCardState;
  ayah_context?: ReviewCardState;
};

export type WordStatus = 'new' | 'seen' | 'reviewing' | 'stable';

/** Per-direction component score in 0..1, blending streak depth and interval. */
function cardScore(card?: ReviewCardState): number {
  if (!card || card.reviewCount === 0) return 0;
  const streakScore = Math.min(1, card.correctStreak / 3); // saturates at 3
  const intervalScore = Math.min(1, card.intervalDays / 14); // saturates at 14d
  // Recent lapses pull the score down.
  const lapsePenalty = Math.min(0.4, card.lapseCount * 0.1);
  return Math.max(0, (streakScore * 0.5 + intervalScore * 0.5) - lapsePenalty);
}

/**
 * Vocabulary mastery = weighted blend of A→E and E→A card scores, with
 * ayah-context as an optional bonus (never a blocker — not every item has a
 * verified example in the first pack).
 */
export function vocabularyMastery(cards: CardsByDirection): number {
  const ae = cardScore(cards.arabic_to_english);
  const ea = cardScore(cards.english_to_arabic);
  const base = ae * 0.5 + ea * 0.5;
  if (cards.ayah_context && cards.ayah_context.reviewCount > 0) {
    const ctx = cardScore(cards.ayah_context);
    // Context adds up to a 10% lift, capped at 1.0.
    return Math.min(1, base + ctx * 0.1);
  }
  return base;
}

/** A vocabulary item is stable when both bidirectional cards are stable. */
export function isVocabularyStable(cards: CardsByDirection): boolean {
  return (
    !!cards.arabic_to_english &&
    !!cards.english_to_arabic &&
    isCardStable(cards.arabic_to_english) &&
    isCardStable(cards.english_to_arabic)
  );
}

export function wordStatus(
  introduced: boolean,
  cards: CardsByDirection,
): WordStatus {
  const anyReviewed =
    (cards.arabic_to_english?.reviewCount ?? 0) > 0 ||
    (cards.english_to_arabic?.reviewCount ?? 0) > 0;
  if (!introduced && !anyReviewed) return 'new';
  if (isVocabularyStable(cards)) return 'stable';
  if (anyReviewed) return 'reviewing';
  return 'seen';
}

/**
 * Lesson mastery = average of its items' mastery. Returns null when the lesson
 * has no imported items, so the UI can show an empty state rather than 0%.
 */
export function lessonMastery(
  items: VocabularyItem[],
  cardsFor: (vocabularyItemId: string) => CardsByDirection,
): number | null {
  if (items.length === 0) return null;
  const total = items.reduce(
    (sum, item) => sum + vocabularyMastery(cardsFor(item.id)),
    0,
  );
  return total / items.length;
}

export function toPercent(score: number): number {
  return Math.round(score * 100);
}
