import type { CurriculumPart, Lesson } from '@/domain/types';

// PUBLIC curriculum structure only — the high-level roadmap of the workbook
// "How to understand the Qur'an in Arabic". This intentionally contains NO
// word lists or Quranic examples; those live in a privately-imported content
// pack (see docs/content-pack-guide.md). Storing only structure here is
// permitted because it is course scaffolding, not the proprietary content.

type LessonSeed = {
  title: string;
  titleAr?: string;
  subtitle?: string;
};

const PART_I_LESSONS: LessonSeed[] = [
  { title: 'Demonstrative Pronouns', titleAr: 'أسماء الإشارة' },
  { title: 'Negations & Exceptions', titleAr: 'النفي والاستثناء' },
  { title: 'Question Words', titleAr: 'أدوات الاستفهام' },
  { title: 'Prepositions', titleAr: 'حروف الجر' },
  { title: 'Particles', titleAr: 'الحروف' },
  { title: 'Connectors', titleAr: 'أدوات الربط' },
  { title: 'Miscellaneous', titleAr: 'متفرقات' },
  { title: 'Addendum: Types of مَا', titleAr: 'أنواع «ما»' },
];

const PART_II_LESSONS: LessonSeed[] = [
  { title: "Allah's Names & Attributes", titleAr: 'أسماء الله وصفاته' },
  { title: 'Attributes / Adjectives', titleAr: 'الصفات' },
  { title: 'Prophets and Messengers', titleAr: 'الأنبياء والرسل' },
  { title: "Allah's Signs & Blessings", titleAr: 'آيات الله ونعمه' },
  { title: 'Deen', titleAr: 'الدين' },
  { title: 'Faith', titleAr: 'الإيمان' },
  { title: 'Deeds', titleAr: 'الأعمال' },
  { title: 'The Last Day', titleAr: 'اليوم الآخر' },
  { title: 'The Present Life', titleAr: 'الحياة الدنيا' },
  { title: 'Relatives', titleAr: 'الأقارب' },
  { title: 'Miscellaneous', titleAr: 'متفرقات' },
  { title: 'Broken Plurals', titleAr: 'جمع التكسير' },
];

const PART_III_LESSONS: LessonSeed[] = [
  { title: 'Measure II', titleAr: 'الوزن الثاني' },
  { title: 'Measure III', titleAr: 'الوزن الثالث' },
  { title: 'Measure IV — Part I', titleAr: 'الوزن الرابع (١)' },
  { title: 'Measure IV — Part II', titleAr: 'الوزن الرابع (٢)' },
  { title: 'Measure V', titleAr: 'الوزن الخامس' },
  { title: 'Measure VI', titleAr: 'الوزن السادس' },
  { title: 'Measure VII', titleAr: 'الوزن السابع' },
  { title: 'Measure VIII', titleAr: 'الوزن الثامن' },
  { title: 'Measure IX', titleAr: 'الوزن التاسع' },
  { title: 'Measure X', titleAr: 'الوزن العاشر' },
  { title: 'Measure I — Variation 1', titleAr: 'الوزن الأول (١)' },
  { title: 'Measure I — Variation 2', titleAr: 'الوزن الأول (٢)' },
  { title: 'Measure I — Variation 3', titleAr: 'الوزن الأول (٣)' },
  { title: 'Measure I — Variation 4', titleAr: 'الوزن الأول (٤)' },
  { title: 'Measure I — Variation 5', titleAr: 'الوزن الأول (٥)' },
  { title: 'Addendum: Irregular Verbs', titleAr: 'الأفعال الشاذة' },
];

function buildLessons(
  partId: string,
  seeds: LessonSeed[],
  startOrder: number,
): Lesson[] {
  return seeds.map((seed, i) => ({
    id: `${partId}-l${String(i + 1).padStart(2, '0')}`,
    partId,
    order: startOrder + i,
    title: seed.title,
    titleAr: seed.titleAr,
    subtitle: seed.subtitle,
    vocabularyItemIds: [],
    prerequisiteLessonIds:
      i === 0 ? [] : [`${partId}-l${String(i).padStart(2, '0')}`],
    estimatedSessions: 2,
  }));
}

const partILessons = buildLessons('part-1', PART_I_LESSONS, 0);
const partIILessons = buildLessons('part-2', PART_II_LESSONS, partILessons.length);
const partIIILessons = buildLessons(
  'part-3',
  PART_III_LESSONS,
  partILessons.length + partIILessons.length,
);

export const ROADMAP_LESSONS: Lesson[] = [
  ...partILessons,
  ...partIILessons,
  ...partIIILessons,
];

export const ROADMAP_PARTS: CurriculumPart[] = [
  {
    id: 'part-1',
    order: 0,
    title: 'Foundations',
    titleAr: 'الأساسيات',
    subtitle: 'Particles, pronouns, and the connective tissue of the Qur’an',
    coverageStart: 0,
    coverageEnd: 50,
    accent: 'blue',
    lessonIds: partILessons.map((l) => l.id),
  },
  {
    id: 'part-2',
    order: 1,
    title: 'Thematic Vocabulary',
    titleAr: 'المفردات الموضوعية',
    subtitle: 'The recurring nouns and adjectives of revelation',
    coverageStart: 50,
    coverageEnd: 65,
    accent: 'turquoise',
    lessonIds: partIILessons.map((l) => l.id),
  },
  {
    id: 'part-3',
    order: 2,
    title: 'Verb Mastery',
    titleAr: 'إتقان الأفعال',
    subtitle: 'The verb measures that carry Qur’anic meaning',
    coverageStart: 65,
    coverageEnd: 85,
    accent: 'amber',
    lessonIds: partIIILessons.map((l) => l.id),
  },
];

export function partForLesson(lessonId: string): CurriculumPart | undefined {
  return ROADMAP_PARTS.find((p) => p.lessonIds.includes(lessonId));
}

export function lessonById(lessonId: string): Lesson | undefined {
  return ROADMAP_LESSONS.find((l) => l.id === lessonId);
}

export const TOTAL_LESSONS = ROADMAP_LESSONS.length;
