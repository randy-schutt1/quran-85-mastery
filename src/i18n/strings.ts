// Bilingual UI string table. Each key carries an English and Arabic label.
// The active immersion level decides how these are presented (see <L/>).
// NOTE: these are *interface chrome* strings, never sacred text.

export type UiString = { en: string; ar: string };

export const STRINGS = {
  // App
  'app.name': { en: 'Quran 85 Mastery', ar: 'إتقان ٨٥' },
  'app.tagline': {
    en: 'A quiet place to learn the words of the Qur’an.',
    ar: 'مكانٌ هادئ لتعلّم كلمات القرآن.',
  },

  // Navigation
  'nav.today': { en: 'Today', ar: 'اليوم' },
  'nav.roadmap': { en: 'Roadmap', ar: 'الخريطة' },
  'nav.learn': { en: 'Learn', ar: 'التعلّم' },
  'nav.review': { en: 'Review', ar: 'المراجعة' },
  'nav.quranApply': { en: 'Quran Apply', ar: 'التطبيق' },
  'nav.progress': { en: 'Progress', ar: 'التقدّم' },
  'nav.library': { en: 'Library', ar: 'المكتبة' },
  'nav.settings': { en: 'Settings', ar: 'الإعدادات' },
  'nav.data': { en: 'Data', ar: 'البيانات' },

  // Common actions
  'action.continue': { en: 'Continue', ar: 'متابعة' },
  'action.start': { en: 'Start', ar: 'ابدأ' },
  'action.reveal': { en: 'Reveal', ar: 'أظهر' },
  'action.next': { en: 'Next', ar: 'التالي' },
  'action.previous': { en: 'Previous', ar: 'السابق' },
  'action.save': { en: 'Save', ar: 'حفظ' },
  'action.cancel': { en: 'Cancel', ar: 'إلغاء' },
  'action.delete': { en: 'Delete', ar: 'حذف' },
  'action.import': { en: 'Import', ar: 'استيراد' },
  'action.export': { en: 'Export', ar: 'تصدير' },
  'action.close': { en: 'Close', ar: 'إغلاق' },
  'action.startReview': { en: 'Start review', ar: 'ابدأ المراجعة' },
  'action.markReview': { en: 'Mark for review', ar: 'علّم للمراجعة' },

  // Ratings
  'rate.again': { en: 'Again', ar: 'إعادة' },
  'rate.hard': { en: 'Hard', ar: 'صعب' },
  'rate.good': { en: 'Good', ar: 'جيّد' },
  'rate.easy': { en: 'Easy', ar: 'سهل' },

  // Today
  'today.greeting': { en: 'Assalamu alaikum', ar: 'السلام عليكم' },
  'today.plan': { en: 'Today’s session', ar: 'جلسة اليوم' },
  'today.due': { en: 'Due reviews', ar: 'مراجعات مستحقّة' },
  'today.newWords': { en: 'New words', ar: 'كلمات جديدة' },
  'today.weakWords': { en: 'Weak words', ar: 'كلمات ضعيفة' },
  'today.continueSession': { en: 'Continue session', ar: 'تابع الجلسة' },
  'today.stage': { en: 'Current stage', ar: 'المرحلة الحالية' },

  // Roadmap
  'roadmap.title': { en: 'Curriculum roadmap', ar: 'خريطة المنهج' },
  'roadmap.estimate': { en: 'Estimated stage', ar: 'مرحلة تقديريّة' },
  'roadmap.items': { en: 'words', ar: 'كلمة' },
  'roadmap.sessions': { en: 'sessions', ar: 'جلسات' },
  'roadmap.dueReviews': { en: 'due', ar: 'مستحقّة' },
  'roadmap.preview': { en: 'Preview', ar: 'معاينة' },
  'roadmap.recommended': { en: 'Recommended', ar: 'موصى به' },
  'roadmap.locked': { en: 'Locked', ar: 'مقفل' },
  'roadmap.empty': { en: 'No words imported yet', ar: 'لا كلمات بعد' },

  // Learn
  'learn.meaning': { en: 'Meaning', ar: 'المعنى' },
  'learn.root': { en: 'Root', ar: 'الجذر' },
  'learn.frequency': { en: 'Frequency', ar: 'التكرار' },
  'learn.morphology': { en: 'Morphology', ar: 'الصرف' },
  'learn.source': { en: 'Source', ar: 'المصدر' },
  'learn.notes': { en: 'Notes', ar: 'ملاحظات' },
  'learn.verified': { en: 'Verified', ar: 'موثّق' },
  'learn.draft': { en: 'Draft — unverified', ar: 'مسودّة — غير موثّقة' },

  // Review
  'review.thinkThenReveal': {
    en: 'Recall the answer, then reveal.',
    ar: 'تذكّر الإجابة ثم أظهرها.',
  },
  'review.howWell': { en: 'How well did you recall it?', ar: 'كيف كان تذكّرك؟' },
  'review.empty': { en: 'Nothing due. Well done.', ar: 'لا شيء مستحقّ. أحسنت.' },
  'review.confidence': { en: 'Confidence', ar: 'الثقة' },
  'review.mistakeType': { en: 'What went wrong?', ar: 'ما الخطأ؟' },

  // Quran Apply
  'apply.title': { en: 'Quran Apply', ar: 'التطبيق القرآني' },
  'apply.highlight': { en: 'Highlight target words', ar: 'إبراز الكلمات' },
  'apply.translation': { en: 'Show translation', ar: 'إظهار الترجمة' },
  'apply.recognized': { en: 'I recognized this', ar: 'تعرّفت على هذا' },
  'apply.reflection': { en: 'Reflection', ar: 'تأمّل' },
  'apply.empty': {
    en: 'No verified examples yet.',
    ar: 'لا أمثلة موثّقة بعد.',
  },

  // Progress
  'progress.seen': { en: 'Seen', ar: 'مُشاهَد' },
  'progress.reviewing': { en: 'Reviewing', ar: 'قيد المراجعة' },
  'progress.stable': { en: 'Stable', ar: 'مستقرّ' },
  'progress.accuracy': { en: 'Recall accuracy', ar: 'دقّة التذكّر' },

  // Immersion
  'immersion.label': { en: 'Immersion', ar: 'الانغماس' },
  'immersion.auto': { en: 'Auto', ar: 'تلقائي' },
} as const;

export type StringKey = keyof typeof STRINGS;
