import type { ContentPack, VocabularyItem, QuranExample } from '@/domain/types';
import { CONTENT_PACK_SCHEMA_VERSION } from '@/domain/content-pack';

// SYNTHETIC DEMO PACK — interface testing only.
// This deliberately uses ordinary, everyday, non-religious Arabic words
// (house, book, water…) and invented example sentences. It is NOT Quranic
// course content and must never be presented as such. Demo mode shows a
// persistent banner to make this unmistakable.

export const DEMO_DISCLAIMER =
  'Demo content for interface testing only. This is not Quranic course content.';

const demoSource = (label: string) => ({
  sourceFile: 'demo-content-pack.ts',
  sourceLabel: label,
  verifiedBy: 'demo',
  verifiedAt: '2024-01-01T00:00:00.000Z',
  verificationNotes: 'Synthetic demo data — not sacred text.',
});

function v(
  id: string,
  lessonId: string,
  arabic: string,
  englishMeanings: string[],
  extra: Partial<VocabularyItem> = {},
): VocabularyItem {
  return {
    id,
    lessonId,
    arabic,
    englishMeanings,
    category: 'demo',
    exampleAyahIds: [],
    source: demoSource('Everyday vocabulary (demo)'),
    verified: true,
    ...extra,
  };
}

const items: VocabularyItem[] = [
  v('demo-v01', 'part-1-l01', 'بَيْت', ['house', 'home'], {
    root: 'ب ي ت',
    frequency: 120,
    exampleAyahIds: ['demo-a01'],
  }),
  v('demo-v02', 'part-1-l01', 'كِتَاب', ['book'], {
    root: 'ك ت ب',
    frequency: 98,
    exampleAyahIds: ['demo-a02'],
  }),
  v('demo-v03', 'part-1-l01', 'قَلَم', ['pen'], { root: 'ق ل م', frequency: 40 }),
  v('demo-v04', 'part-1-l01', 'مَاء', ['water'], { root: 'م و ه', frequency: 76 }),
  v('demo-v05', 'part-1-l01', 'شَمْس', ['sun'], { root: 'ش م س', frequency: 33 }),
  v('demo-v06', 'part-1-l02', 'بَاب', ['door', 'gate'], {
    root: 'ب و ب',
    frequency: 27,
  }),
  v('demo-v07', 'part-1-l02', 'شَجَرَة', ['tree'], { root: 'ش ج ر', frequency: 18 }),
  v('demo-v08', 'part-1-l02', 'طَرِيق', ['road', 'path', 'way'], {
    root: 'ط ر ق',
    frequency: 22,
  }),
  v('demo-v09', 'part-2-l01', 'كَبِير', ['big', 'large', 'great'], {
    category: 'demo-adjective',
    root: 'ك ب ر',
  }),
  v('demo-v10', 'part-2-l01', 'جَمِيل', ['beautiful', 'lovely'], {
    category: 'demo-adjective',
    root: 'ج م ل',
  }),
  // A verb-like demo item to exercise morphology rendering in verb lessons.
  v('demo-v11', 'part-3-l01', 'كَتَبَ', ['to write'], {
    category: 'demo-verb',
    root: 'ك ت ب',
    morphology: {
      measure: 'Form I (demo)',
      past: 'كَتَبَ',
      present: 'يَكْتُبُ',
      imperative: 'اُكْتُبْ',
      gerund: 'كِتَابَة',
      activeParticiple: 'كَاتِب',
      passiveParticiple: 'مَكْتُوب',
    },
  }),
];

const examples: QuranExample[] = [
  {
    id: 'demo-a01',
    surahNumber: 1,
    ayahNumber: 1,
    arabicText: 'البَيْتُ كَبِيرٌ وَجَمِيلٌ',
    englishTranslation: 'The house is big and beautiful. (demo sentence)',
    translationSource: 'Demo — invented sentence, not a translation of scripture.',
    highlightedSegments: [
      { text: 'البَيْتُ', vocabularyItemId: 'demo-v01' },
      { text: 'كَبِيرٌ', vocabularyItemId: 'demo-v09' },
      { text: 'جَمِيلٌ', vocabularyItemId: 'demo-v10' },
    ],
    source: demoSource('Invented example sentence (demo)'),
    verified: true,
  },
  {
    id: 'demo-a02',
    surahNumber: 1,
    ayahNumber: 2,
    arabicText: 'الكِتَابُ عَلَى الطَّرِيقِ',
    englishTranslation: 'The book is on the road. (demo sentence)',
    translationSource: 'Demo — invented sentence, not a translation of scripture.',
    highlightedSegments: [
      { text: 'الكِتَابُ', vocabularyItemId: 'demo-v02' },
      { text: 'الطَّرِيقِ', vocabularyItemId: 'demo-v08' },
    ],
    source: demoSource('Invented example sentence (demo)'),
    verified: true,
  },
];

// Attach the demo items to their lessons so the roadmap shows populated lessons.
const lessonItemMap = new Map<string, string[]>();
for (const it of items) {
  const arr = lessonItemMap.get(it.lessonId) ?? [];
  arr.push(it.id);
  lessonItemMap.set(it.lessonId, arr);
}

export const DEMO_CONTENT_PACK: ContentPack = {
  schemaVersion: CONTENT_PACK_SCHEMA_VERSION,
  id: 'demo-pack',
  title: 'Interface Demo Pack',
  createdAt: '2024-01-01T00:00:00.000Z',
  isDemo: true,
  // Demo carries only the lessons it populates; the rest of the roadmap is
  // structural and rendered as empty states.
  lessons: [...lessonItemMap.entries()].map(([lessonId, ids]) => ({
    id: lessonId,
    partId: lessonId.startsWith('part-1')
      ? 'part-1'
      : lessonId.startsWith('part-2')
        ? 'part-2'
        : 'part-3',
    order: 0,
    title: 'Demo lesson',
    vocabularyItemIds: ids,
    prerequisiteLessonIds: [],
  })),
  vocabularyItems: items,
  quranExamples: examples,
};
