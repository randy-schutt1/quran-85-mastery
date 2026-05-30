import { db, patchAppState } from '@/db/database';
import { ROADMAP_LESSONS } from '@/data/curriculum-roadmap';

/**
 * Ensure appState.activeLessonId points at a sensible lesson: the first
 * roadmap lesson that has imported vocabulary, else the very first lesson.
 */
export async function ensureActiveLesson(): Promise<string | undefined> {
  const state = await db.appState.get('singleton');
  if (state?.activeLessonId) {
    // Validate it still exists in the roadmap.
    if (ROADMAP_LESSONS.some((l) => l.id === state.activeLessonId)) {
      return state.activeLessonId;
    }
  }

  const vocab = await db.vocabularyItems.toArray();
  const lessonsWithContent = new Set(vocab.map((v) => v.lessonId));
  const firstWithContent = ROADMAP_LESSONS.find((l) =>
    lessonsWithContent.has(l.id),
  );
  const chosen = firstWithContent?.id ?? ROADMAP_LESSONS[0]?.id;
  if (chosen) await patchAppState({ activeLessonId: chosen });
  return chosen;
}

export async function setActiveLesson(lessonId: string): Promise<void> {
  await patchAppState({ activeLessonId: lessonId });
}
