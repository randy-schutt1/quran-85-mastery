import { contentPackSchema } from './schemas';
import type { ContentPack } from './types';

export const CONTENT_PACK_SCHEMA_VERSION = 1;

export type ValidationIssue = {
  level: 'error' | 'warning';
  code: string;
  message: string;
};

export type ContentPackValidationReport = {
  ok: boolean;
  pack?: ContentPack;
  errors: ValidationIssue[];
  warnings: ValidationIssue[];
  stats: {
    lessons: number;
    vocabularyItems: number;
    quranExamples: number;
    verifiedExamples: number;
    unverifiedExamples: number;
  };
};

/**
 * Validate a parsed JSON object as a content pack.
 * Performs Zod shape validation, then referential-integrity and
 * sacred-text governance checks (duplicate IDs, dangling references,
 * unverified Quran examples).
 */
export function validateContentPack(input: unknown): ContentPackValidationReport {
  const errors: ValidationIssue[] = [];
  const warnings: ValidationIssue[] = [];

  const parsed = contentPackSchema.safeParse(input);
  if (!parsed.success) {
    for (const issue of parsed.error.issues) {
      errors.push({
        level: 'error',
        code: 'schema',
        message: `${issue.path.join('.') || '(root)'}: ${issue.message}`,
      });
    }
    return {
      ok: false,
      errors,
      warnings,
      stats: {
        lessons: 0,
        vocabularyItems: 0,
        quranExamples: 0,
        verifiedExamples: 0,
        unverifiedExamples: 0,
      },
    };
  }

  const pack = parsed.data;

  if (pack.schemaVersion > CONTENT_PACK_SCHEMA_VERSION) {
    warnings.push({
      level: 'warning',
      code: 'schema-version',
      message: `Pack schemaVersion ${pack.schemaVersion} is newer than supported ${CONTENT_PACK_SCHEMA_VERSION}. Some fields may be ignored.`,
    });
  }

  // ---- Duplicate IDs ----
  const seen = (ids: string[], kind: string) => {
    const set = new Set<string>();
    for (const id of ids) {
      if (set.has(id)) {
        errors.push({
          level: 'error',
          code: 'duplicate-id',
          message: `Duplicate ${kind} id: "${id}"`,
        });
      }
      set.add(id);
    }
    return set;
  };

  const lessonIds = seen(
    pack.lessons.map((l) => l.id),
    'lesson',
  );
  const vocabIds = seen(
    pack.vocabularyItems.map((v) => v.id),
    'vocabulary',
  );
  const ayahIds = seen(
    pack.quranExamples.map((e) => e.id),
    'quran example',
  );

  // ---- Referential integrity ----
  for (const v of pack.vocabularyItems) {
    if (!lessonIds.has(v.lessonId)) {
      errors.push({
        level: 'error',
        code: 'dangling-lesson-ref',
        message: `Vocabulary "${v.id}" references missing lesson "${v.lessonId}".`,
      });
    }
    for (const ayahId of v.exampleAyahIds) {
      if (!ayahIds.has(ayahId)) {
        warnings.push({
          level: 'warning',
          code: 'dangling-ayah-ref',
          message: `Vocabulary "${v.id}" references missing example "${ayahId}".`,
        });
      }
    }
  }

  for (const l of pack.lessons) {
    for (const vid of l.vocabularyItemIds) {
      if (!vocabIds.has(vid)) {
        warnings.push({
          level: 'warning',
          code: 'dangling-vocab-ref',
          message: `Lesson "${l.id}" references missing vocabulary "${vid}".`,
        });
      }
    }
    for (const pid of l.prerequisiteLessonIds) {
      if (!lessonIds.has(pid)) {
        warnings.push({
          level: 'warning',
          code: 'dangling-prereq-ref',
          message: `Lesson "${l.id}" references missing prerequisite "${pid}".`,
        });
      }
    }
  }

  for (const e of pack.quranExamples) {
    for (const seg of e.highlightedSegments) {
      if (!vocabIds.has(seg.vocabularyItemId)) {
        warnings.push({
          level: 'warning',
          code: 'dangling-highlight-ref',
          message: `Example "${e.id}" highlights missing vocabulary "${seg.vocabularyItemId}".`,
        });
      }
    }
  }

  // ---- Sacred-text governance ----
  const unverified = pack.quranExamples.filter((e) => !e.verified);
  if (unverified.length > 0 && !pack.isDemo) {
    warnings.push({
      level: 'warning',
      code: 'unverified-examples',
      message: `${unverified.length} Quran example(s) are not human-verified and will be hidden from the learner experience until verified.`,
    });
  }

  return {
    ok: errors.length === 0,
    pack,
    errors,
    warnings,
    stats: {
      lessons: pack.lessons.length,
      vocabularyItems: pack.vocabularyItems.length,
      quranExamples: pack.quranExamples.length,
      verifiedExamples: pack.quranExamples.length - unverified.length,
      unverifiedExamples: unverified.length,
    },
  };
}
