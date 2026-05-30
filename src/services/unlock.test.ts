import { describe, it, expect } from 'vitest';
import { computeUnlockStates } from './unlock';
import type { Lesson } from '@/domain/types';

const lesson = (id: string, order: number): Lesson => ({
  id,
  partId: 'p',
  order,
  title: id,
  vocabularyItemIds: [],
  prerequisiteLessonIds: [],
});

describe('computeUnlockStates', () => {
  it('unlocks the first lesson and recommends it', () => {
    const states = computeUnlockStates([
      { lesson: lesson('l1', 0), order: 0, mastery: 0 },
      { lesson: lesson('l2', 1), order: 1, mastery: null },
    ]);
    expect(states.get('l1')).toBe('recommended');
    expect(states.get('l2')).toBe('preview');
  });

  it('unlocks the next lesson once the previous reaches 70%', () => {
    const states = computeUnlockStates([
      { lesson: lesson('l1', 0), order: 0, mastery: 0.75 },
      { lesson: lesson('l2', 1), order: 1, mastery: 0 },
    ]);
    expect(states.get('l1')).toBe('unlocked'); // complete enough, not "recommended"
    expect(states.get('l2')).toBe('recommended');
  });

  it('keeps later lessons locked below threshold', () => {
    const states = computeUnlockStates([
      { lesson: lesson('l1', 0), order: 0, mastery: 0.5 },
      { lesson: lesson('l2', 1), order: 1, mastery: 0 },
      { lesson: lesson('l3', 2), order: 2, mastery: 0 },
    ]);
    expect(states.get('l2')).toBe('preview');
    expect(states.get('l3')).toBe('preview');
  });

  it('unlockAll overrides everything', () => {
    const states = computeUnlockStates(
      [
        { lesson: lesson('l1', 0), order: 0, mastery: 0 },
        { lesson: lesson('l2', 1), order: 1, mastery: 0 },
        { lesson: lesson('l3', 2), order: 2, mastery: 0 },
      ],
      { unlockAll: true },
    );
    expect([...states.values()].every((s) => s !== 'preview')).toBe(true);
  });
});
