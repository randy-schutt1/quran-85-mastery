// Core domain types for Quran 85 Mastery.
// Learning *content* (curriculum, vocab, ayat) is separated from user *progress*
// (review state, attempts, notes, sessions). Sacred verified content is flagged
// distinctly from unverified drafts via the `verified` boolean + SourceMetadata.

export type StageAccent = 'blue' | 'turquoise' | 'amber';

export type CurriculumPart = {
  id: string;
  order: number;
  title: string;
  titleAr: string;
  subtitle: string;
  coverageStart: number;
  coverageEnd: number;
  accent: StageAccent;
  lessonIds: string[];
};

export type Lesson = {
  id: string;
  partId: string;
  order: number;
  title: string;
  titleAr?: string;
  subtitle?: string;
  sourcePages?: number[];
  orientation?: string;
  vocabularyItemIds: string[];
  prerequisiteLessonIds: string[];
  estimatedSessions?: number;
};

export type Morphology = {
  measure?: string;
  past?: string;
  present?: string;
  imperative?: string;
  gerund?: string;
  activeParticiple?: string;
  passiveParticiple?: string;
};

export type SourceMetadata = {
  sourceFile: string;
  sourcePage?: number;
  sourceLabel?: string;
  verifiedBy?: string;
  verifiedAt?: string;
  verificationNotes?: string;
};

export type VocabularyItem = {
  id: string;
  lessonId: string;
  arabic: string;
  englishMeanings: string[];
  category: string;
  root?: string;
  frequency?: number;
  notes?: string[];
  morphology?: Morphology;
  exampleAyahIds: string[];
  source: SourceMetadata;
  verified: boolean;
};

export type HighlightedSegment = {
  text: string;
  vocabularyItemId: string;
};

export type QuranExample = {
  id: string;
  surahNumber: number;
  ayahNumber: number;
  arabicText: string;
  englishTranslation?: string;
  translationSource?: string;
  highlightedSegments: HighlightedSegment[];
  source: SourceMetadata;
  verified: boolean;
};

export type ReviewDirection =
  | 'arabic_to_english'
  | 'english_to_arabic'
  | 'ayah_context';

export type ReviewRating = 'again' | 'hard' | 'good' | 'easy';

export type MistakeType =
  | 'forgot'
  | 'confused_similar_word'
  | 'partial_meaning'
  | 'spelling'
  | 'other';

export type ReviewCardState = {
  id: string; // `${vocabularyItemId}:${direction}`
  vocabularyItemId: string;
  direction: ReviewDirection;
  dueAt: string;
  intervalDays: number;
  ease: number;
  correctStreak: number;
  lapseCount: number;
  reviewCount: number;
  lastReviewedAt?: string;
};

export type ReviewAttempt = {
  id: string;
  vocabularyItemId: string;
  direction: ReviewDirection;
  reviewedAt: string;
  rating: ReviewRating;
  wasCorrect: boolean;
  confidence?: 1 | 2 | 3 | 4 | 5;
  responseTimeMs?: number;
  mistakeType?: MistakeType;
};

export type StudyNote = {
  id: string;
  entityType: 'lesson' | 'vocabulary' | 'ayah';
  entityId: string;
  body: string;
  createdAt: string;
  updatedAt: string;
};

export type LessonProgress = {
  lessonId: string;
  introducedItemIds: string[];
  markedForReviewItemIds: string[];
  startedAt?: string;
  lastStudiedAt?: string;
};

export type StudySession = {
  id: string;
  startedAt: string;
  endedAt?: string;
  reviewsCompleted: number;
  newWordsIntroduced: number;
  ayatReviewed: number;
};

export type LocalLibraryFile = {
  id: string;
  label: string;
  filename: string;
  mimeType: 'application/pdf';
  sizeBytes: number;
  addedAt: string;
  blob: Blob;
};

export type ContentPack = {
  schemaVersion: number;
  id: string;
  title: string;
  createdAt: string;
  isDemo?: boolean;
  lessons: Lesson[];
  vocabularyItems: VocabularyItem[];
  quranExamples: QuranExample[];
};

// 0 = English-led, 1 = bilingual, 2 = Arabic-led, 3 = Arabic-immersion.
export type ImmersionLevel = 0 | 1 | 2 | 3;
export type ImmersionMode = 'auto' | 'manual';

export type AppSettings = {
  dailyNewWordTarget: number;
  allowManualLessonOverride: boolean;
  unlockAllLessons: boolean;
  allowDraftContentReview: boolean;
  reducedMotion: boolean;
  immersionMode: ImmersionMode;
  manualImmersionLevel: ImmersionLevel;
  lastBackupAt?: string;
  onboardingComplete: boolean;
};

export type AppState = {
  id: 'singleton';
  activeLessonId?: string;
  activeContentPackId?: string;
  schemaVersion: number;
  createdAt: string;
};
