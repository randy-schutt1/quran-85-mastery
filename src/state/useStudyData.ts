import { useLiveQuery } from 'dexie-react-hooks';
import { db } from '@/db/database';
import type {
  QuranExample,
  ReviewCardState,
  VocabularyItem,
} from '@/domain/types';
import { ROADMAP_LESSONS, ROADMAP_PARTS } from '@/data/curriculum-roadmap';
import { lessonMastery, type CardsByDirection } from '@/services/mastery';
import { isDue } from '@/services/spaced-review';
import { computeUnlockStates, type LessonUnlockState } from '@/services/unlock';
import { useSettingsStore } from '@/state/settings-store';

export type LessonView = {
  id: string;
  partId: string;
  order: number;
  title: string;
  titleAr?: string;
  itemCount: number;
  mastery: number | null;
  dueCount: number;
  estimatedSessions?: number;
  unlock: LessonUnlockState;
};

export type StudyData = {
  ready: boolean;
  vocab: VocabularyItem[];
  cards: ReviewCardState[];
  examples: QuranExample[];
  verifiedExamples: QuranExample[];
  introducedItemIds: Set<string>;
  cardsFor: (vocabularyItemId: string) => CardsByDirection;
  lessonViews: LessonView[];
  activeLessonId?: string;
  dueCards: ReviewCardState[];
};

export function useStudyData(): StudyData {
  const settings = useSettingsStore((s) => s.settings);

  const data = useLiveQuery(async () => {
    const [vocab, cards, examples, lessonProgress, appState] =
      await Promise.all([
        db.vocabularyItems.toArray(),
        db.reviewCardStates.toArray(),
        db.quranExamples.toArray(),
        db.lessonProgress.toArray(),
        db.appState.get('singleton'),
      ]);
    return { vocab, cards, examples, lessonProgress, appState };
  }, []);

  if (!data) {
    return {
      ready: false,
      vocab: [],
      cards: [],
      examples: [],
      verifiedExamples: [],
      introducedItemIds: new Set(),
      cardsFor: () => ({}),
      lessonViews: [],
      dueCards: [],
    };
  }

  const now = new Date();

  // Index cards by vocab id.
  const cardIndex = new Map<string, CardsByDirection>();
  for (const c of data.cards) {
    const entry = cardIndex.get(c.vocabularyItemId) ?? {};
    entry[c.direction] = c;
    cardIndex.set(c.vocabularyItemId, entry);
  }
  const cardsFor = (id: string) => cardIndex.get(id) ?? {};

  // Vocab grouped by lesson.
  const byLesson = new Map<string, VocabularyItem[]>();
  for (const v of data.vocab) {
    const arr = byLesson.get(v.lessonId) ?? [];
    arr.push(v);
    byLesson.set(v.lessonId, arr);
  }

  const vocabIdToLesson = new Map(data.vocab.map((v) => [v.id, v.lessonId]));
  const dueByLesson = new Map<string, number>();
  const dueCards: ReviewCardState[] = [];
  for (const c of data.cards) {
    if (isDue(c, now)) {
      dueCards.push(c);
      const lessonId = vocabIdToLesson.get(c.vocabularyItemId);
      if (lessonId)
        dueByLesson.set(lessonId, (dueByLesson.get(lessonId) ?? 0) + 1);
    }
  }

  const introducedItemIds = new Set<string>();
  for (const p of data.lessonProgress)
    p.introducedItemIds.forEach((id) => introducedItemIds.add(id));

  // Build per-lesson views with mastery.
  const masteryByLesson = new Map<string, number | null>();
  const lessonViews: LessonView[] = ROADMAP_LESSONS.map((l) => {
    const items = byLesson.get(l.id) ?? [];
    const mastery = lessonMastery(items, cardsFor);
    masteryByLesson.set(l.id, mastery);
    return {
      id: l.id,
      partId: l.partId,
      order: l.order,
      title: l.title,
      titleAr: l.titleAr,
      itemCount: items.length,
      mastery,
      dueCount: dueByLesson.get(l.id) ?? 0,
      estimatedSessions: l.estimatedSessions,
      unlock: 'preview' as LessonUnlockState,
    };
  });

  const unlockStates = computeUnlockStates(
    lessonViews.map((v) => ({
      lesson: ROADMAP_LESSONS.find((l) => l.id === v.id)!,
      order: v.order,
      mastery: v.mastery,
    })),
    { unlockAll: settings.unlockAllLessons || settings.allowManualLessonOverride },
  );
  for (const v of lessonViews) {
    v.unlock = unlockStates.get(v.id) ?? 'preview';
  }

  return {
    ready: true,
    vocab: data.vocab,
    cards: data.cards,
    examples: data.examples,
    verifiedExamples: data.examples.filter((e) => e.verified),
    introducedItemIds,
    cardsFor,
    lessonViews,
    activeLessonId: data.appState?.activeLessonId,
    dueCards,
  };
}

export { ROADMAP_PARTS };
