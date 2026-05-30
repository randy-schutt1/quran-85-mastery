import { db } from '@/db/database';
import type { ContentPack, VocabularyItem } from '@/domain/types';

/** Wipe every Dexie table so each test starts from a clean store. */
export async function resetDb(): Promise<void> {
  await Promise.all(db.tables.map((t) => t.clear()));
}

const demoSource = {
  sourceFile: 'test-fixture',
  sourceLabel: 'Synthetic test data — not Quranic content',
};

/** A minimal, schema-valid synthetic pack for component tests. */
export function makeTestPack(
  overrides: Partial<VocabularyItem> = {},
): ContentPack {
  const vocab: VocabularyItem = {
    id: 'tv1',
    lessonId: 'part-1-l01',
    arabic: 'شَجَرَة',
    englishMeanings: ['tree'],
    category: 'noun',
    frequency: 12,
    exampleAyahIds: [],
    source: demoSource,
    verified: true,
    ...overrides,
  };
  return {
    schemaVersion: 1,
    id: 'test-pack',
    title: 'Test pack',
    createdAt: '2026-05-30T00:00:00.000Z',
    isDemo: true,
    lessons: [
      {
        id: 'part-1-l01',
        partId: 'part-1',
        order: 0,
        title: 'Demonstrative Pronouns',
        vocabularyItemIds: [vocab.id],
        prerequisiteLessonIds: [],
        estimatedSessions: 2,
      },
    ],
    vocabularyItems: [vocab],
    quranExamples: [],
  };
}
