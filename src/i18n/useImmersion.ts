import { useLiveQuery } from 'dexie-react-hooks';
import { db } from '@/db/database';
import { useSettingsStore } from '@/state/settings-store';
import {
  computeAutoImmersionLevel,
  presentationFor,
  type LabelPresentation,
} from '@/services/immersion';
import {
  ROADMAP_PARTS,
  lessonById,
  partForLesson,
} from '@/data/curriculum-roadmap';
import type { ImmersionLevel } from '@/domain/types';

export type ImmersionInfo = {
  level: ImmersionLevel;
  presentation: LabelPresentation;
  isAuto: boolean;
};

/**
 * The live immersion level. In manual mode it is pinned by the user; in auto
 * mode it is derived from the active lesson's position in the roadmap.
 */
export function useImmersion(): ImmersionInfo {
  const settings = useSettingsStore((s) => s.settings);

  const activeLessonId = useLiveQuery(
    async () => (await db.appState.get('singleton'))?.activeLessonId,
    [],
  );

  if (settings.immersionMode === 'manual') {
    const level = settings.manualImmersionLevel;
    return { level, presentation: presentationFor(level), isAuto: false };
  }

  // Auto: derive from the active lesson, defaulting to the very beginning.
  let level: ImmersionLevel = 0;
  const lesson = activeLessonId ? lessonById(activeLessonId) : undefined;
  if (lesson) {
    const part = partForLesson(lesson.id);
    if (part) {
      const partLessonCount = part.lessonIds.length || 1;
      const indexInPart = part.lessonIds.indexOf(lesson.id);
      const fraction = partLessonCount > 1 ? indexInPart / (partLessonCount - 1) : 0;
      level = computeAutoImmersionLevel(part.order, fraction);
    }
  }

  return { level, presentation: presentationFor(level), isAuto: true };
}

export { ROADMAP_PARTS };
