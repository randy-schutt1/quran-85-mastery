import { describe, it, expect } from 'vitest';
import { buildDailyPlan } from './recommendations';
import { createCardState } from './spaced-review';
import type { QuranExample, VocabularyItem } from '@/domain/types';

const NOW = new Date('2024-01-10T12:00:00Z');
const DAY = 86_400_000;

const vi = (id: string): VocabularyItem => ({
  id,
  lessonId: 'l1',
  arabic: 'x',
  englishMeanings: ['x'],
  category: 'c',
  exampleAyahIds: [],
  source: { sourceFile: 'f' },
  verified: true,
});

describe('buildDailyPlan', () => {
  it('counts due and overdue cards', () => {
    const overdue = {
      ...createCardState('a', 'arabic_to_english', NOW),
      dueAt: new Date(NOW.getTime() - 3 * DAY).toISOString(),
    };
    const dueNow = createCardState('b', 'english_to_arabic', NOW);
    const plan = buildDailyPlan({
      now: NOW,
      cards: [overdue, dueNow],
      cardsFor: () => ({}),
      activeLessonItems: [],
      introducedItemIds: new Set(),
      recentlyStudiedItemIds: [],
      verifiedExamples: [],
      dailyNewWordTarget: 8,
    });
    expect(plan.dueCount).toBe(2);
    expect(plan.overdueCount).toBe(1);
  });

  it('caps new words at the daily target', () => {
    const items = ['w1', 'w2', 'w3', 'w4', 'w5'].map(vi);
    const plan = buildDailyPlan({
      now: NOW,
      cards: [],
      cardsFor: () => ({}),
      activeLessonItems: items,
      introducedItemIds: new Set(),
      recentlyStudiedItemIds: [],
      verifiedExamples: [],
      dailyNewWordTarget: 3,
    });
    expect(plan.newWordIds).toHaveLength(3);
  });

  it('suggests ayat connected to recently studied words', () => {
    const example: QuranExample = {
      id: 'a1',
      surahNumber: 2,
      ayahNumber: 255,
      arabicText: 'x',
      highlightedSegments: [{ text: 'x', vocabularyItemId: 'studied' }],
      source: { sourceFile: 'f' },
      verified: true,
    };
    const plan = buildDailyPlan({
      now: NOW,
      cards: [],
      cardsFor: () => ({}),
      activeLessonItems: [],
      introducedItemIds: new Set(['studied']),
      recentlyStudiedItemIds: ['studied'],
      verifiedExamples: [example],
      dailyNewWordTarget: 8,
    });
    expect(plan.suggestedAyahIds).toContain('a1');
  });
});
