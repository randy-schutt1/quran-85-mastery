import { describe, it, expect } from 'vitest';
import { validateContentPack } from './content-pack';
import { DEMO_CONTENT_PACK } from '@/data/demo-content-pack';

describe('validateContentPack', () => {
  it('accepts the synthetic demo pack', () => {
    const report = validateContentPack(DEMO_CONTENT_PACK);
    expect(report.ok).toBe(true);
    expect(report.stats.vocabularyItems).toBeGreaterThan(0);
  });

  it('rejects a non-object / malformed pack', () => {
    expect(validateContentPack(null).ok).toBe(false);
    expect(validateContentPack({ foo: 'bar' }).ok).toBe(false);
  });

  it('flags duplicate vocabulary ids as errors', () => {
    const pack = {
      schemaVersion: 1,
      id: 'p',
      title: 'P',
      createdAt: '2024-01-01',
      lessons: [
        {
          id: 'l1',
          partId: 'part-1',
          order: 0,
          title: 'L',
          vocabularyItemIds: [],
          prerequisiteLessonIds: [],
        },
      ],
      vocabularyItems: [
        {
          id: 'dup',
          lessonId: 'l1',
          arabic: 'x',
          englishMeanings: ['x'],
          category: 'c',
          exampleAyahIds: [],
          source: { sourceFile: 'f' },
          verified: true,
        },
        {
          id: 'dup',
          lessonId: 'l1',
          arabic: 'y',
          englishMeanings: ['y'],
          category: 'c',
          exampleAyahIds: [],
          source: { sourceFile: 'f' },
          verified: true,
        },
      ],
      quranExamples: [],
    };
    const report = validateContentPack(pack);
    expect(report.ok).toBe(false);
    expect(report.errors.some((e) => e.code === 'duplicate-id')).toBe(true);
  });

  it('warns on dangling lesson references', () => {
    const pack = {
      schemaVersion: 1,
      id: 'p',
      title: 'P',
      createdAt: '2024-01-01',
      lessons: [],
      vocabularyItems: [
        {
          id: 'v1',
          lessonId: 'missing',
          arabic: 'x',
          englishMeanings: ['x'],
          category: 'c',
          exampleAyahIds: [],
          source: { sourceFile: 'f' },
          verified: true,
        },
      ],
      quranExamples: [],
    };
    const report = validateContentPack(pack);
    expect(report.errors.some((e) => e.code === 'dangling-lesson-ref')).toBe(true);
  });

  it('warns when a non-demo pack contains unverified examples', () => {
    const pack = {
      schemaVersion: 1,
      id: 'p',
      title: 'P',
      createdAt: '2024-01-01',
      lessons: [
        {
          id: 'l1',
          partId: 'part-1',
          order: 0,
          title: 'L',
          vocabularyItemIds: [],
          prerequisiteLessonIds: [],
        },
      ],
      vocabularyItems: [],
      quranExamples: [
        {
          id: 'a1',
          surahNumber: 1,
          ayahNumber: 1,
          arabicText: 'x',
          highlightedSegments: [],
          source: { sourceFile: 'f' },
          verified: false,
        },
      ],
    };
    const report = validateContentPack(pack);
    expect(report.warnings.some((w) => w.code === 'unverified-examples')).toBe(true);
    expect(report.stats.unverifiedExamples).toBe(1);
  });
});
