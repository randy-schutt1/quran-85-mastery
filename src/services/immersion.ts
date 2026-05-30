import type { ImmersionLevel } from '@/domain/types';

// Progressive Arabic immersion.
// The interface starts English-led and becomes increasingly Arabic as the
// learner advances through the three curriculum Parts:
//
//   Level 0  English-led      — English labels, Arabic shown as a quiet subtitle
//   Level 1  Bilingual        — English and Arabic given equal weight
//   Level 2  Arabic-led       — Arabic labels primary, English as a quiet subtitle
//   Level 3  Arabic-immersion — Arabic only for chrome; English on demand (hover/long-press)
//
// Derived automatically from curriculum position, or pinned manually in Settings.

export const IMMERSION_LABELS: Record<
  ImmersionLevel,
  { en: string; ar: string; blurb: string }
> = {
  0: { en: 'English-led', ar: 'إنجليزي', blurb: 'English labels with a quiet Arabic subtitle.' },
  1: { en: 'Bilingual', ar: 'ثنائي اللغة', blurb: 'English and Arabic side by side.' },
  2: { en: 'Arabic-led', ar: 'عربي', blurb: 'Arabic labels with a quiet English subtitle.' },
  3: { en: 'Immersion', ar: 'انغماس', blurb: 'Arabic interface; English revealed on demand.' },
};

/**
 * Derive the auto immersion level from the learner's position in the curriculum.
 * @param partOrder       0-based index of the Part the active lesson sits in (0,1,2).
 * @param fractionThroughPart  0..1 progress through that Part's lessons.
 */
export function computeAutoImmersionLevel(
  partOrder: number,
  fractionThroughPart: number,
): ImmersionLevel {
  if (partOrder <= 0) {
    // Part I (Foundations): ease from English-led into bilingual.
    return fractionThroughPart >= 0.5 ? 1 : 0;
  }
  if (partOrder === 1) {
    // Part II (Thematic Vocabulary): Arabic takes the lead.
    return 2;
  }
  // Part III (Verb Mastery) and beyond: full immersion.
  return 3;
}

export type LabelPresentation =
  | 'en-primary'
  | 'bilingual'
  | 'ar-primary'
  | 'ar-only';

export function presentationFor(level: ImmersionLevel): LabelPresentation {
  switch (level) {
    case 0:
      return 'en-primary';
    case 1:
      return 'bilingual';
    case 2:
      return 'ar-primary';
    case 3:
      return 'ar-only';
  }
}
