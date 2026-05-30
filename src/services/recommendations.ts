import type {
  QuranExample,
  ReviewCardState,
  VocabularyItem,
} from '@/domain/types';
import { isDue, isOverdue } from './spaced-review';
import { vocabularyMastery, type CardsByDirection } from './mastery';

// The daily recommendation engine. Pure: given the current world state and
// `now`, it produces a prioritized study plan. Priority order (highest first):
//   1. Overdue review cards
//   2. Due review cards
//   3. Recently missed cards
//   4. Weakest vocabulary items
//   5. Quran Apply examples connected to recently studied words
//   6. New words from the current unlocked lesson (capped at the daily target)

export type DailyPlan = {
  overdueCount: number;
  dueCount: number;
  recentlyMissedCount: number;
  weakWordIds: string[];
  suggestedAyahIds: string[];
  newWordIds: string[];
  totalReviewWorkload: number;
};

export type RecommendationInput = {
  now: Date;
  cards: ReviewCardState[];
  cardsFor: (vocabularyItemId: string) => CardsByDirection;
  activeLessonItems: VocabularyItem[];
  introducedItemIds: Set<string>;
  recentlyStudiedItemIds: string[];
  verifiedExamples: QuranExample[];
  dailyNewWordTarget: number;
};

export function buildDailyPlan(input: RecommendationInput): DailyPlan {
  const {
    now,
    cards,
    cardsFor,
    activeLessonItems,
    introducedItemIds,
    recentlyStudiedItemIds,
    verifiedExamples,
    dailyNewWordTarget,
  } = input;

  const dueCards = cards.filter((c) => isDue(c, now));
  const overdue = dueCards.filter((c) => isOverdue(c, now));
  const recentlyMissed = cards.filter(
    (c) => c.lapseCount > 0 && c.correctStreak === 0,
  );

  // Weakest words: introduced items sorted by ascending mastery, lowest first.
  const weak = [...introducedItemIds]
    .map((id) => ({ id, mastery: vocabularyMastery(cardsFor(id)) }))
    .sort((a, b) => a.mastery - b.mastery)
    .slice(0, 10)
    .map((w) => w.id);

  // Suggested ayat: verified examples that highlight a recently studied word.
  const recentSet = new Set(recentlyStudiedItemIds);
  const suggestedAyahIds = verifiedExamples
    .filter((e) =>
      e.highlightedSegments.some((s) => recentSet.has(s.vocabularyItemId)),
    )
    .slice(0, 5)
    .map((e) => e.id);

  // New words: items in the active lesson not yet introduced, capped at target.
  const newWordIds = activeLessonItems
    .filter((v) => !introducedItemIds.has(v.id))
    .slice(0, Math.max(0, dailyNewWordTarget))
    .map((v) => v.id);

  return {
    overdueCount: overdue.length,
    dueCount: dueCards.length,
    recentlyMissedCount: recentlyMissed.length,
    weakWordIds: weak,
    suggestedAyahIds,
    newWordIds,
    totalReviewWorkload: dueCards.length,
  };
}
