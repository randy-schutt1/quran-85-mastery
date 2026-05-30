import { z } from 'zod';

// Runtime validation for everything that crosses a trust boundary:
// imported content packs and imported progress backups.

export const stageAccentSchema = z.enum(['blue', 'turquoise', 'amber']);

export const sourceMetadataSchema = z.object({
  sourceFile: z.string().min(1),
  sourcePage: z.number().int().positive().optional(),
  sourceLabel: z.string().optional(),
  verifiedBy: z.string().optional(),
  verifiedAt: z.string().optional(),
  verificationNotes: z.string().optional(),
});

export const morphologySchema = z.object({
  measure: z.string().optional(),
  past: z.string().optional(),
  present: z.string().optional(),
  imperative: z.string().optional(),
  gerund: z.string().optional(),
  activeParticiple: z.string().optional(),
  passiveParticiple: z.string().optional(),
});

export const lessonSchema = z.object({
  id: z.string().min(1),
  partId: z.string().min(1),
  order: z.number().int().nonnegative(),
  title: z.string().min(1),
  titleAr: z.string().optional(),
  subtitle: z.string().optional(),
  sourcePages: z.array(z.number().int().positive()).optional(),
  orientation: z.string().optional(),
  vocabularyItemIds: z.array(z.string()),
  prerequisiteLessonIds: z.array(z.string()),
  estimatedSessions: z.number().int().positive().optional(),
});

export const vocabularyItemSchema = z.object({
  id: z.string().min(1),
  lessonId: z.string().min(1),
  arabic: z.string().min(1),
  englishMeanings: z.array(z.string().min(1)).min(1),
  category: z.string(),
  root: z.string().optional(),
  frequency: z.number().int().nonnegative().optional(),
  notes: z.array(z.string()).optional(),
  morphology: morphologySchema.optional(),
  exampleAyahIds: z.array(z.string()),
  source: sourceMetadataSchema,
  verified: z.boolean(),
});

export const highlightedSegmentSchema = z.object({
  text: z.string().min(1),
  vocabularyItemId: z.string().min(1),
});

export const quranExampleSchema = z.object({
  id: z.string().min(1),
  surahNumber: z.number().int().min(1).max(114),
  ayahNumber: z.number().int().min(1).max(286),
  arabicText: z.string().min(1),
  englishTranslation: z.string().optional(),
  translationSource: z.string().optional(),
  highlightedSegments: z.array(highlightedSegmentSchema),
  source: sourceMetadataSchema,
  verified: z.boolean(),
});

export const contentPackSchema = z.object({
  schemaVersion: z.number().int().positive(),
  id: z.string().min(1),
  title: z.string().min(1),
  createdAt: z.string(),
  isDemo: z.boolean().optional(),
  lessons: z.array(lessonSchema),
  vocabularyItems: z.array(vocabularyItemSchema),
  quranExamples: z.array(quranExampleSchema),
});

export const reviewDirectionSchema = z.enum([
  'arabic_to_english',
  'english_to_arabic',
  'ayah_context',
]);

export const reviewRatingSchema = z.enum(['again', 'hard', 'good', 'easy']);

export const mistakeTypeSchema = z.enum([
  'forgot',
  'confused_similar_word',
  'partial_meaning',
  'spelling',
  'other',
]);

export const reviewCardStateSchema = z.object({
  id: z.string(),
  vocabularyItemId: z.string(),
  direction: reviewDirectionSchema,
  dueAt: z.string(),
  intervalDays: z.number().nonnegative(),
  ease: z.number(),
  correctStreak: z.number().int().nonnegative(),
  lapseCount: z.number().int().nonnegative(),
  reviewCount: z.number().int().nonnegative(),
  lastReviewedAt: z.string().optional(),
});

export const reviewAttemptSchema = z.object({
  id: z.string(),
  vocabularyItemId: z.string(),
  direction: reviewDirectionSchema,
  reviewedAt: z.string(),
  rating: reviewRatingSchema,
  wasCorrect: z.boolean(),
  confidence: z.union([
    z.literal(1),
    z.literal(2),
    z.literal(3),
    z.literal(4),
    z.literal(5),
  ]).optional(),
  responseTimeMs: z.number().optional(),
  mistakeType: mistakeTypeSchema.optional(),
});

export const studyNoteSchema = z.object({
  id: z.string(),
  entityType: z.enum(['lesson', 'vocabulary', 'ayah']),
  entityId: z.string(),
  body: z.string(),
  createdAt: z.string(),
  updatedAt: z.string(),
});

export const lessonProgressSchema = z.object({
  lessonId: z.string(),
  introducedItemIds: z.array(z.string()),
  markedForReviewItemIds: z.array(z.string()),
  startedAt: z.string().optional(),
  lastStudiedAt: z.string().optional(),
});

export const studySessionSchema = z.object({
  id: z.string(),
  startedAt: z.string(),
  endedAt: z.string().optional(),
  reviewsCompleted: z.number().int().nonnegative(),
  newWordsIntroduced: z.number().int().nonnegative(),
  ayatReviewed: z.number().int().nonnegative(),
});

export const immersionLevelSchema = z.union([
  z.literal(0),
  z.literal(1),
  z.literal(2),
  z.literal(3),
]);

export const appSettingsSchema = z.object({
  dailyNewWordTarget: z.number().int().min(1).max(50),
  allowManualLessonOverride: z.boolean(),
  unlockAllLessons: z.boolean(),
  allowDraftContentReview: z.boolean(),
  reducedMotion: z.boolean(),
  immersionMode: z.enum(['auto', 'manual']),
  manualImmersionLevel: immersionLevelSchema,
  lastBackupAt: z.string().optional(),
  onboardingComplete: z.boolean(),
});

// ---- Progress backup envelope ----
export const PROGRESS_SCHEMA_VERSION = 1;

export const progressExportSchema = z.object({
  schemaVersion: z.number().int().positive(),
  exportedAt: z.string(),
  appName: z.literal('quran-85-mastery'),
  settings: appSettingsSchema,
  reviewCardStates: z.array(reviewCardStateSchema),
  reviewAttempts: z.array(reviewAttemptSchema),
  lessonProgress: z.array(lessonProgressSchema),
  studySessions: z.array(studySessionSchema),
  studyNotes: z.array(studyNoteSchema),
  contentPackMeta: z
    .array(
      z.object({
        id: z.string(),
        title: z.string(),
        schemaVersion: z.number(),
        isDemo: z.boolean().optional(),
      }),
    )
    .optional(),
});

export type ProgressExport = z.infer<typeof progressExportSchema>;
export type ContentPackInput = z.infer<typeof contentPackSchema>;
