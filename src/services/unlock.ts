import type { Lesson } from '@/domain/types';

export const UNLOCK_MASTERY_THRESHOLD = 0.7;

export type LessonUnlockState =
  | 'unlocked'
  | 'recommended'
  | 'preview'; // visible but not yet recommended

export type LessonUnlockInput = {
  lesson: Lesson;
  order: number; // global order across the whole roadmap
  mastery: number | null; // null = no imported items
};

/**
 * Soft-guidance unlock. The first lesson is always unlocked; each subsequent
 * lesson becomes unlocked+recommended once the previous lesson reaches the
 * mastery threshold. Everything remains previewable. Dev/manual overrides
 * unlock all lessons.
 */
export function computeUnlockStates(
  lessons: LessonUnlockInput[],
  opts: { unlockAll?: boolean } = {},
): Map<string, LessonUnlockState> {
  const ordered = [...lessons].sort((a, b) => a.order - b.order);
  const result = new Map<string, LessonUnlockState>();

  let previousMastery = 1; // so the first lesson is always unlocked
  let recommendedAssigned = false;

  for (let i = 0; i < ordered.length; i++) {
    const { lesson, mastery } = ordered[i];
    const unlocked =
      opts.unlockAll || i === 0 || previousMastery >= UNLOCK_MASTERY_THRESHOLD;

    if (!unlocked) {
      result.set(lesson.id, 'preview');
    } else if (!recommendedAssigned && (mastery ?? 0) < UNLOCK_MASTERY_THRESHOLD) {
      // First unlocked lesson below the mastery threshold is the recommended one.
      result.set(lesson.id, 'recommended');
      recommendedAssigned = true;
    } else {
      result.set(lesson.id, 'unlocked');
    }

    previousMastery = mastery ?? 0;
  }

  return result;
}

export function isStudyable(state: LessonUnlockState, unlockAll: boolean): boolean {
  return unlockAll || state !== 'preview';
}
