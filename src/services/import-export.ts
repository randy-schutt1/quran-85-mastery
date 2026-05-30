import { db, getSettings, saveSettings } from '@/db/database';
import {
  PROGRESS_SCHEMA_VERSION,
  progressExportSchema,
  type ProgressExport,
} from '@/domain/schemas';
import type { ContentPack } from '@/domain/types';

// ---- Progress backup (JSON, no PDF blobs) ----

export async function buildProgressExport(): Promise<ProgressExport> {
  const [
    settings,
    reviewCardStates,
    reviewAttempts,
    lessonProgress,
    studySessions,
    studyNotes,
    packs,
  ] = await Promise.all([
    getSettings(),
    db.reviewCardStates.toArray(),
    db.reviewAttempts.toArray(),
    db.lessonProgress.toArray(),
    db.studySessions.toArray(),
    db.studyNotes.toArray(),
    db.contentPacks.toArray(),
  ]);

  return {
    schemaVersion: PROGRESS_SCHEMA_VERSION,
    exportedAt: new Date().toISOString(),
    appName: 'quran-85-mastery',
    settings,
    reviewCardStates,
    reviewAttempts,
    lessonProgress,
    studySessions,
    studyNotes,
    contentPackMeta: packs.map((p) => ({
      id: p.id,
      title: p.title,
      schemaVersion: p.schemaVersion,
      isDemo: p.isDemo,
    })),
  };
}

export type ProgressImportPreview = {
  ok: boolean;
  data?: ProgressExport;
  errors: string[];
  summary: {
    reviewCardStates: number;
    reviewAttempts: number;
    lessonProgress: number;
    studySessions: number;
    studyNotes: number;
    exportedAt?: string;
  };
};

export function parseProgressImport(raw: unknown): ProgressImportPreview {
  const parsed = progressExportSchema.safeParse(raw);
  if (!parsed.success) {
    return {
      ok: false,
      errors: parsed.error.issues.map(
        (i) => `${i.path.join('.') || '(root)'}: ${i.message}`,
      ),
      summary: {
        reviewCardStates: 0,
        reviewAttempts: 0,
        lessonProgress: 0,
        studySessions: 0,
        studyNotes: 0,
      },
    };
  }
  const d = parsed.data;
  return {
    ok: true,
    data: d,
    errors: [],
    summary: {
      reviewCardStates: d.reviewCardStates.length,
      reviewAttempts: d.reviewAttempts.length,
      lessonProgress: d.lessonProgress.length,
      studySessions: d.studySessions.length,
      studyNotes: d.studyNotes.length,
      exportedAt: d.exportedAt,
    },
  };
}

export type ImportMode = 'merge' | 'replace';

export async function applyProgressImport(
  data: ProgressExport,
  mode: ImportMode,
): Promise<void> {
  await db.transaction(
    'rw',
    [
      db.reviewCardStates,
      db.reviewAttempts,
      db.lessonProgress,
      db.studySessions,
      db.studyNotes,
      db.settings,
    ],
    async () => {
      if (mode === 'replace') {
        await Promise.all([
          db.reviewCardStates.clear(),
          db.reviewAttempts.clear(),
          db.lessonProgress.clear(),
          db.studySessions.clear(),
          db.studyNotes.clear(),
        ]);
      }
      await db.reviewCardStates.bulkPut(data.reviewCardStates);
      await db.reviewAttempts.bulkPut(data.reviewAttempts);
      await db.lessonProgress.bulkPut(data.lessonProgress);
      await db.studySessions.bulkPut(data.studySessions);
      await db.studyNotes.bulkPut(data.studyNotes);
    },
  );
  // Settings always replace (they are singletons).
  await saveSettings(data.settings);
}

// ---- Content-pack export (the currently-installed private pack) ----
export async function buildContentPackExport(): Promise<ContentPack | null> {
  const meta = (await db.contentPacks.toArray())[0];
  if (!meta) return null;
  const [lessons, vocabularyItems, quranExamples] = await Promise.all([
    db.lessons.toArray(),
    db.vocabularyItems.toArray(),
    db.quranExamples.toArray(),
  ]);
  return {
    schemaVersion: meta.schemaVersion,
    id: meta.id,
    title: meta.title,
    createdAt: meta.createdAt,
    isDemo: meta.isDemo,
    lessons,
    vocabularyItems,
    quranExamples,
  };
}

// ---- Browser download helper ----
export function downloadJson(filename: string, data: unknown): void {
  const blob = new Blob([JSON.stringify(data, null, 2)], {
    type: 'application/json',
  });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  // Revoke on next tick so the click has time to start.
  setTimeout(() => URL.revokeObjectURL(url), 0);
}

export async function markBackupDone(): Promise<void> {
  const settings = await getSettings();
  await saveSettings({ ...settings, lastBackupAt: new Date().toISOString() });
}

export async function clearAllProgress(): Promise<void> {
  await db.transaction(
    'rw',
    [
      db.reviewCardStates,
      db.reviewAttempts,
      db.lessonProgress,
      db.studySessions,
      db.studyNotes,
    ],
    async () => {
      await Promise.all([
        db.reviewCardStates.clear(),
        db.reviewAttempts.clear(),
        db.lessonProgress.clear(),
        db.studySessions.clear(),
        db.studyNotes.clear(),
      ]);
    },
  );
}
