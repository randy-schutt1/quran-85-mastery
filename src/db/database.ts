import Dexie, { type Table } from 'dexie';
import type {
  AppState,
  ContentPack,
  Lesson,
  VocabularyItem,
  QuranExample,
  ReviewCardState,
  ReviewAttempt,
  StudyNote,
  LessonProgress,
  StudySession,
  LocalLibraryFile,
  AppSettings,
} from '@/domain/types';

export const DB_SCHEMA_VERSION = 1;

// Settings row is stored as a single keyed record.
export type SettingsRow = { id: 'singleton' } & AppSettings;

// ContentPack metadata stored separately from its large arrays so that
// listing packs is cheap. The arrays are denormalized into their own tables.
export type ContentPackRow = Omit<
  ContentPack,
  'lessons' | 'vocabularyItems' | 'quranExamples'
>;

class Quran85Database extends Dexie {
  appState!: Table<AppState, string>;
  contentPacks!: Table<ContentPackRow, string>;
  lessons!: Table<Lesson, string>;
  vocabularyItems!: Table<VocabularyItem, string>;
  quranExamples!: Table<QuranExample, string>;
  reviewCardStates!: Table<ReviewCardState, string>;
  reviewAttempts!: Table<ReviewAttempt, string>;
  studyNotes!: Table<StudyNote, string>;
  lessonProgress!: Table<LessonProgress, string>;
  studySessions!: Table<StudySession, string>;
  libraryFiles!: Table<LocalLibraryFile, string>;
  settings!: Table<SettingsRow, string>;

  constructor() {
    super('quran-85-mastery');
    this.version(DB_SCHEMA_VERSION).stores({
      appState: 'id',
      contentPacks: 'id, title, isDemo',
      lessons: 'id, partId, order',
      vocabularyItems: 'id, lessonId, category, verified',
      quranExamples: 'id, surahNumber, verified',
      reviewCardStates: 'id, vocabularyItemId, direction, dueAt',
      reviewAttempts: 'id, vocabularyItemId, direction, reviewedAt',
      studyNotes: 'id, entityType, entityId, updatedAt',
      lessonProgress: 'lessonId',
      studySessions: 'id, startedAt',
      libraryFiles: 'id, addedAt',
      settings: 'id',
    });
  }
}

export const db = new Quran85Database();

export const DEFAULT_SETTINGS: AppSettings = {
  dailyNewWordTarget: 8,
  allowManualLessonOverride: false,
  unlockAllLessons: false,
  allowDraftContentReview: false,
  reducedMotion: false,
  immersionMode: 'auto',
  manualImmersionLevel: 0,
  onboardingComplete: false,
};

export async function getSettings(): Promise<AppSettings> {
  const row = await db.settings.get('singleton');
  if (!row) return { ...DEFAULT_SETTINGS };
  const { id: _id, ...settings } = row;
  return settings;
}

export async function saveSettings(settings: AppSettings): Promise<void> {
  await db.settings.put({ id: 'singleton', ...settings });
}

export async function getAppState(): Promise<AppState> {
  const existing = await db.appState.get('singleton');
  if (existing) return existing;
  const fresh: AppState = {
    id: 'singleton',
    schemaVersion: DB_SCHEMA_VERSION,
    createdAt: new Date().toISOString(),
  };
  await db.appState.put(fresh);
  return fresh;
}

export async function patchAppState(patch: Partial<AppState>): Promise<void> {
  const current = await getAppState();
  await db.appState.put({ ...current, ...patch, id: 'singleton' });
}
