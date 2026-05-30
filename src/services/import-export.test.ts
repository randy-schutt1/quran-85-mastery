import { describe, it, expect } from 'vitest';
import { parseProgressImport } from './import-export';
import { DEFAULT_SETTINGS } from '@/db/database';
import { PROGRESS_SCHEMA_VERSION } from '@/domain/schemas';

const validExport = {
  schemaVersion: PROGRESS_SCHEMA_VERSION,
  exportedAt: '2024-01-01T00:00:00.000Z',
  appName: 'quran-85-mastery' as const,
  settings: DEFAULT_SETTINGS,
  reviewCardStates: [],
  reviewAttempts: [],
  lessonProgress: [],
  studySessions: [],
  studyNotes: [],
};

describe('parseProgressImport', () => {
  it('accepts a well-formed export and summarises it', () => {
    const preview = parseProgressImport(validExport);
    expect(preview.ok).toBe(true);
    expect(preview.summary.exportedAt).toBe(validExport.exportedAt);
  });

  it('rejects a foreign appName', () => {
    const preview = parseProgressImport({ ...validExport, appName: 'other' });
    expect(preview.ok).toBe(false);
    expect(preview.errors.length).toBeGreaterThan(0);
  });

  it('rejects junk', () => {
    expect(parseProgressImport({}).ok).toBe(false);
    expect(parseProgressImport(42).ok).toBe(false);
  });
});
