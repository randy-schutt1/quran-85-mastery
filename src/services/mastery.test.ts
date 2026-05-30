import { describe, it, expect } from 'vitest';
import {
  vocabularyMastery,
  isVocabularyStable,
  lessonMastery,
  wordStatus,
  toPercent,
  type CardsByDirection,
} from './mastery';
import { createCardState } from './spaced-review';
import type { VocabularyItem } from '@/domain/types';

const NOW = new Date('2024-01-01T00:00:00Z');

function card(streak: number, interval: number, lapses = 0, reviews = 1) {
  return {
    ...createCardState('v', 'arabic_to_english', NOW),
    correctStreak: streak,
    intervalDays: interval,
    lapseCount: lapses,
    reviewCount: reviews,
  };
}

describe('vocabularyMastery', () => {
  it('is 0 for an unreviewed item', () => {
    expect(vocabularyMastery({})).toBe(0);
  });

  it('rewards streak and interval on both directions', () => {
    const cards: CardsByDirection = {
      arabic_to_english: card(3, 14),
      english_to_arabic: card(3, 14),
    };
    expect(vocabularyMastery(cards)).toBeCloseTo(1, 5);
  });

  it('penalises lapses', () => {
    const clean = vocabularyMastery({
      arabic_to_english: card(3, 14),
      english_to_arabic: card(3, 14),
    });
    const lapsed = vocabularyMastery({
      arabic_to_english: card(3, 14, 2),
      english_to_arabic: card(3, 14, 2),
    });
    expect(lapsed).toBeLessThan(clean);
  });

  it('context only adds a bonus, never blocks', () => {
    const base: CardsByDirection = {
      arabic_to_english: card(3, 14),
      english_to_arabic: card(3, 14),
    };
    const withCtx = vocabularyMastery({ ...base, ayah_context: card(3, 14) });
    expect(withCtx).toBeGreaterThanOrEqual(vocabularyMastery(base));
    expect(withCtx).toBeLessThanOrEqual(1);
  });
});

describe('isVocabularyStable', () => {
  it('requires both directions stable', () => {
    expect(
      isVocabularyStable({
        arabic_to_english: card(3, 14),
        english_to_arabic: card(3, 14),
      }),
    ).toBe(true);
    expect(
      isVocabularyStable({
        arabic_to_english: card(3, 14),
        english_to_arabic: card(1, 2),
      }),
    ).toBe(false);
  });
});

describe('lessonMastery', () => {
  const items: VocabularyItem[] = [
    { id: 'a' } as VocabularyItem,
    { id: 'b' } as VocabularyItem,
  ];

  it('returns null when no items (avoids misleading 0%)', () => {
    expect(lessonMastery([], () => ({}))).toBeNull();
  });

  it('averages item mastery', () => {
    const m = lessonMastery(items, (id) =>
      id === 'a'
        ? { arabic_to_english: card(3, 14), english_to_arabic: card(3, 14) }
        : {},
    );
    expect(m).toBeCloseTo(0.5, 5);
  });
});

describe('wordStatus', () => {
  it('classifies new/seen/reviewing/stable', () => {
    expect(wordStatus(false, {})).toBe('new');
    expect(wordStatus(true, {})).toBe('seen');
    expect(wordStatus(true, { arabic_to_english: card(1, 1) })).toBe('reviewing');
    expect(
      wordStatus(true, {
        arabic_to_english: card(3, 14),
        english_to_arabic: card(3, 14),
      }),
    ).toBe('stable');
  });
});

describe('toPercent', () => {
  it('rounds to a percentage', () => {
    expect(toPercent(0.5)).toBe(50);
    expect(toPercent(0.337)).toBe(34);
  });
});
