import { describe, it, expect } from 'vitest';
import { buildQueue } from './review-queue';
import { createCardState } from './spaced-review';
import type { VocabularyItem } from '@/domain/types';

const NOW = new Date('2024-01-10T12:00:00Z');
const DAY = 86_400_000;

const vi = (id: string, lessonId = 'l1'): VocabularyItem => ({
  id,
  lessonId,
  arabic: id,
  englishMeanings: [id],
  category: 'c',
  exampleAyahIds: [],
  source: { sourceFile: 'f' },
  verified: true,
});

describe('buildQueue', () => {
  const vocab = [vi('a'), vi('b'), vi('c')];

  it('due preset returns only due cards', () => {
    const dueCard = createCardState('a', 'arabic_to_english', NOW);
    const futureCard = {
      ...createCardState('b', 'arabic_to_english', NOW),
      dueAt: new Date(NOW.getTime() + 5 * DAY).toISOString(),
    };
    const q = buildQueue({
      now: NOW,
      preset: 'due',
      vocab,
      cards: [dueCard, futureCard],
      examples: [],
      introducedItemIds: new Set(['a', 'b']),
      cardsFor: () => ({}),
    });
    expect(q).toEqual([{ vocabularyItemId: 'a', direction: 'arabic_to_english' }]);
  });

  it('lesson preset includes new words up to maxNew', () => {
    const q = buildQueue({
      now: NOW,
      preset: 'lesson',
      vocab,
      cards: [],
      examples: [],
      introducedItemIds: new Set(),
      cardsFor: () => ({}),
      lessonId: 'l1',
      maxNew: 2,
    });
    // 2 new words × 2 directions = 4 entries
    expect(q).toHaveLength(4);
  });

  it('dedupes and respects the limit', () => {
    const q = buildQueue({
      now: NOW,
      preset: 'mixed',
      vocab,
      cards: [],
      examples: [],
      introducedItemIds: new Set(),
      cardsFor: () => ({}),
      maxNew: 10,
      limit: 3,
    });
    expect(q.length).toBeLessThanOrEqual(3);
    const keys = q.map((e) => `${e.vocabularyItemId}:${e.direction}`);
    expect(new Set(keys).size).toBe(keys.length);
  });
});
