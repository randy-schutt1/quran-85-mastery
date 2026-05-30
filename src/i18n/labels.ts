import { STRINGS, type StringKey } from './strings';
import { useImmersion } from './useImmersion';
import type { LabelPresentation } from '@/services/immersion';

// Non-component label helpers, kept out of L.tsx so that file only exports the
// <L/> component (keeps React Fast Refresh happy).

export function renderLabel(
  key: StringKey,
  presentation: LabelPresentation,
): { primary: string; secondary?: string; lang: 'en' | 'ar'; both?: boolean } {
  const s = STRINGS[key];
  switch (presentation) {
    case 'en-primary':
      return { primary: s.en, secondary: s.ar, lang: 'en' };
    case 'bilingual':
      return { primary: s.en, secondary: s.ar, lang: 'en', both: true };
    case 'ar-primary':
      return { primary: s.ar, secondary: s.en, lang: 'ar' };
    case 'ar-only':
      return { primary: s.ar, lang: 'ar' };
  }
}

/** Imperative helper for places that need a plain string (aria-labels, etc). */
export function useT() {
  const immersion = useImmersion();
  return (k: StringKey) => renderLabel(k, immersion.presentation).primary;
}
