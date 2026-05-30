import type {
  QuranExample,
  ReviewCardState,
  ReviewDirection,
  VocabularyItem,
} from '@/domain/types';
import { isDue, isOverdue, newCardId } from './spaced-review';
import { vocabularyMastery, type CardsByDirection } from './mastery';

export type ReviewPreset =
  | 'due'
  | 'overdue'
  | 'weak'
  | 'lesson'
  | 'part'
  | 'missed'
  | 'arabic_to_english'
  | 'english_to_arabic'
  | 'context'
  | 'mixed';

export type QueueEntry = {
  vocabularyItemId: string;
  direction: ReviewDirection;
};

export type QueueInput = {
  now: Date;
  preset: ReviewPreset;
  vocab: VocabularyItem[];
  cards: ReviewCardState[];
  examples: QuranExample[];
  introducedItemIds: Set<string>;
  cardsFor: (id: string) => CardsByDirection;
  lessonId?: string;
  partLessonIds?: string[];
  maxNew?: number;
  limit?: number;
};

const BIDIR: ReviewDirection[] = ['arabic_to_english', 'english_to_arabic'];

export function buildQueue(input: QueueInput): QueueEntry[] {
  const {
    now,
    preset,
    vocab,
    cards,
    examples,
    introducedItemIds,
    cardsFor,
    lessonId,
    partLessonIds,
    maxNew = 8,
    limit = 60,
  } = input;

  const vocabById = new Map(vocab.map((v) => [v.id, v]));
  const cardById = new Map(cards.map((c) => [c.id, c]));
  const hasVerifiedExample = (vid: string) =>
    examples.some(
      (e) => e.verified && e.highlightedSegments.some((s) => s.vocabularyItemId === vid),
    );

  const entriesFromCards = (predicate: (c: ReviewCardState) => boolean) =>
    cards.filter(predicate).map((c) => ({
      vocabularyItemId: c.vocabularyItemId,
      direction: c.direction,
    }));

  let entries: QueueEntry[] = [];

  switch (preset) {
    case 'due':
      entries = entriesFromCards((c) => isDue(c, now));
      break;
    case 'overdue':
      entries = entriesFromCards((c) => isOverdue(c, now));
      break;
    case 'missed':
      entries = entriesFromCards((c) => c.lapseCount > 0 && c.correctStreak === 0);
      break;
    case 'arabic_to_english':
      entries = entriesFromCards(
        (c) => c.direction === 'arabic_to_english' && isDue(c, now),
      );
      break;
    case 'english_to_arabic':
      entries = entriesFromCards(
        (c) => c.direction === 'english_to_arabic' && isDue(c, now),
      );
      break;
    case 'context':
      entries = vocab
        .filter((v) => hasVerifiedExample(v.id))
        .map((v) => ({ vocabularyItemId: v.id, direction: 'ayah_context' as const }));
      break;
    case 'weak': {
      const ranked = [...introducedItemIds]
        .map((id) => ({ id, m: vocabularyMastery(cardsFor(id)) }))
        .sort((a, b) => a.m - b.m)
        .slice(0, 15);
      entries = ranked.flatMap((r) =>
        BIDIR.map((d) => ({ vocabularyItemId: r.id, direction: d })),
      );
      break;
    }
    case 'lesson':
    case 'part': {
      const ids =
        preset === 'lesson'
          ? vocab.filter((v) => v.lessonId === lessonId)
          : vocab.filter((v) => partLessonIds?.includes(v.lessonId));
      // Due existing cards first, then new words up to maxNew.
      const dueHere = ids
        .flatMap((v) => BIDIR.map((d) => cardById.get(newCardId(v.id, d))))
        .filter((c): c is ReviewCardState => !!c && isDue(c, now))
        .map((c) => ({ vocabularyItemId: c.vocabularyItemId, direction: c.direction }));
      const newWords = ids
        .filter((v) => !introducedItemIds.has(v.id))
        .slice(0, maxNew)
        .flatMap((v) => BIDIR.map((d) => ({ vocabularyItemId: v.id, direction: d })));
      entries = [...dueHere, ...newWords];
      break;
    }
    case 'mixed':
    default: {
      const due = entriesFromCards((c) => isDue(c, now));
      const newWords = vocab
        .filter((v) => !introducedItemIds.has(v.id))
        .slice(0, maxNew)
        .flatMap((v) => BIDIR.map((d) => ({ vocabularyItemId: v.id, direction: d })));
      entries = [...due, ...newWords];
      break;
    }
  }

  // Keep only entries whose vocab still exists, dedupe, and cap.
  const seen = new Set<string>();
  const out: QueueEntry[] = [];
  for (const e of entries) {
    if (!vocabById.has(e.vocabularyItemId)) continue;
    const key = `${e.vocabularyItemId}:${e.direction}`;
    if (seen.has(key)) continue;
    seen.add(key);
    out.push(e);
    if (out.length >= limit) break;
  }
  return out;
}
