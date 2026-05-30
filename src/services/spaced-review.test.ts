import { describe, it, expect } from 'vitest';
import {
  createCardState,
  applyRating,
  isCardStable,
  isDue,
  isOverdue,
  MAX_INTERVAL_DAYS,
} from './spaced-review';

const NOW = new Date('2024-01-01T12:00:00.000Z');
const DAY = 86_400_000;

describe('spaced-review: new card scheduling', () => {
  const fresh = () => createCardState('v1', 'arabic_to_english', NOW);

  it('Again keeps interval at 0 and schedules ~10 minutes out', () => {
    const next = applyRating(fresh(), 'again', NOW);
    expect(next.intervalDays).toBe(0);
    expect(next.correctStreak).toBe(0);
    const due = new Date(next.dueAt).getTime() - NOW.getTime();
    expect(due).toBe(10 * 60_000);
  });

  it('Hard and Good both schedule 1 day for a new card', () => {
    expect(applyRating(fresh(), 'hard', NOW).intervalDays).toBe(1);
    expect(applyRating(fresh(), 'good', NOW).intervalDays).toBe(1);
  });

  it('Easy schedules 4 days for a new card', () => {
    expect(applyRating(fresh(), 'easy', NOW).intervalDays).toBe(4);
  });

  it('does not count a first-attempt Again as a lapse', () => {
    expect(applyRating(fresh(), 'again', NOW).lapseCount).toBe(0);
  });
});

describe('spaced-review: existing card scheduling', () => {
  const existing = (intervalDays: number, streak = 2) => ({
    ...createCardState('v1', 'arabic_to_english', NOW),
    intervalDays,
    reviewCount: 3,
    correctStreak: streak,
  });

  it('Hard multiplies by ~1.2', () => {
    expect(applyRating(existing(10), 'hard', NOW).intervalDays).toBe(12);
  });

  it('Good multiplies by ~2.4', () => {
    expect(applyRating(existing(10), 'good', NOW).intervalDays).toBe(24);
  });

  it('Easy multiplies by ~3.5 with a floor of 4', () => {
    expect(applyRating(existing(10), 'easy', NOW).intervalDays).toBe(35);
    expect(applyRating(existing(1), 'easy', NOW).intervalDays).toBe(4);
  });

  it('Again resets streak and increments lapse on an existing card', () => {
    const next = applyRating(existing(20, 5), 'again', NOW);
    expect(next.intervalDays).toBe(0);
    expect(next.correctStreak).toBe(0);
    expect(next.lapseCount).toBe(1);
  });

  it('caps intervals at MAX_INTERVAL_DAYS', () => {
    const next = applyRating(existing(120), 'easy', NOW);
    expect(next.intervalDays).toBe(MAX_INTERVAL_DAYS);
  });
});

describe('spaced-review: stability', () => {
  it('is stable with >=3 streak and >=14 day interval', () => {
    const card = {
      ...createCardState('v', 'arabic_to_english', NOW),
      correctStreak: 3,
      intervalDays: 14,
    };
    expect(isCardStable(card)).toBe(true);
  });

  it('is not stable below either threshold', () => {
    const base = createCardState('v', 'arabic_to_english', NOW);
    expect(isCardStable({ ...base, correctStreak: 3, intervalDays: 13 })).toBe(false);
    expect(isCardStable({ ...base, correctStreak: 2, intervalDays: 30 })).toBe(false);
  });
});

describe('spaced-review: due/overdue', () => {
  it('detects due and overdue correctly', () => {
    const card = createCardState('v', 'arabic_to_english', NOW);
    expect(isDue(card, NOW)).toBe(true);
    const later = new Date(NOW.getTime() + 2 * DAY);
    expect(isOverdue(card, later)).toBe(true);
    expect(isOverdue(card, NOW)).toBe(false);
  });
});
