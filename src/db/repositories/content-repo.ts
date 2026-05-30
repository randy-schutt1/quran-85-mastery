import { db } from '../database';
import type {
  ContentPack,
  Lesson,
  VocabularyItem,
  QuranExample,
} from '@/domain/types';

// Installs a validated content pack into the denormalized tables. Replaces any
// records belonging to the same pack id is not tracked per-record, so installing
// a pack clears prior content tables and writes fresh. (V1: one active pack.)

export async function installContentPack(pack: ContentPack): Promise<void> {
  await db.transaction(
    'rw',
    [db.contentPacks, db.lessons, db.vocabularyItems, db.quranExamples, db.appState],
    async () => {
      // Single-active-pack model: clear content tables before install.
      await Promise.all([
        db.lessons.clear(),
        db.vocabularyItems.clear(),
        db.quranExamples.clear(),
      ]);
      await db.contentPacks.put({
        id: pack.id,
        title: pack.title,
        schemaVersion: pack.schemaVersion,
        createdAt: pack.createdAt,
        isDemo: pack.isDemo,
      });
      if (pack.lessons.length) await db.lessons.bulkPut(pack.lessons);
      if (pack.vocabularyItems.length)
        await db.vocabularyItems.bulkPut(pack.vocabularyItems);
      if (pack.quranExamples.length)
        await db.quranExamples.bulkPut(pack.quranExamples);

      const state = (await db.appState.get('singleton')) ?? {
        id: 'singleton' as const,
        schemaVersion: 1,
        createdAt: new Date().toISOString(),
      };
      await db.appState.put({ ...state, activeContentPackId: pack.id });
    },
  );
}

export async function clearAllContent(): Promise<void> {
  await db.transaction(
    'rw',
    [db.contentPacks, db.lessons, db.vocabularyItems, db.quranExamples],
    async () => {
      await Promise.all([
        db.contentPacks.clear(),
        db.lessons.clear(),
        db.vocabularyItems.clear(),
        db.quranExamples.clear(),
      ]);
    },
  );
}

export async function getActivePackMeta() {
  const packs = await db.contentPacks.toArray();
  return packs[0];
}

export async function hasContent(): Promise<boolean> {
  return (await db.vocabularyItems.count()) > 0;
}

export async function getLessonVocabulary(
  lessonId: string,
): Promise<VocabularyItem[]> {
  return db.vocabularyItems.where('lessonId').equals(lessonId).toArray();
}

export async function getAllVocabulary(): Promise<VocabularyItem[]> {
  return db.vocabularyItems.toArray();
}

export async function getVocabularyById(
  id: string,
): Promise<VocabularyItem | undefined> {
  return db.vocabularyItems.get(id);
}

export async function getLessonsFromPack(): Promise<Lesson[]> {
  return db.lessons.toArray();
}

/** Verified-only examples for the learner-facing Quran Apply experience. */
export async function getVerifiedExamples(): Promise<QuranExample[]> {
  return db.quranExamples.filter((e) => e.verified === true).toArray();
}

export async function getAllExamples(): Promise<QuranExample[]> {
  return db.quranExamples.toArray();
}

export async function getExamplesForVocabulary(
  vocabularyItemId: string,
): Promise<QuranExample[]> {
  return db.quranExamples
    .filter((e) =>
      e.highlightedSegments.some(
        (s) => s.vocabularyItemId === vocabularyItemId,
      ),
    )
    .toArray();
}
