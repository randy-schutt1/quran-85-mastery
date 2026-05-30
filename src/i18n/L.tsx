import { STRINGS, type StringKey } from './strings';
import { useImmersion } from './useImmersion';
import { renderLabel } from './labels';
import type { LabelPresentation } from '@/services/immersion';

// Renders an interface label according to the active immersion presentation.
// As the learner advances, English recedes and Arabic takes over the chrome.
// Non-component helpers (renderLabel, useT) live in ./labels.

type LProps = {
  k: StringKey;
  /** Force a presentation (e.g. nav always wants compact). */
  presentation?: LabelPresentation;
  className?: string;
};

export function L({ k, presentation, className }: LProps) {
  const immersion = useImmersion();
  const p = presentation ?? immersion.presentation;
  const s = STRINGS[k];
  const r = renderLabel(k, p);

  if (p === 'bilingual') {
    return (
      <span className={className}>
        <span lang="en">{s.en}</span>
        <span className="mx-1.5 text-parchment-400">·</span>
        <span lang="ar" dir="rtl" className="font-arabic">
          {s.ar}
        </span>
      </span>
    );
  }

  return (
    <span
      className={className}
      lang={r.lang}
      dir={r.lang === 'ar' ? 'rtl' : undefined}
      // In ar-only mode, English is available on hover for accessibility.
      title={p === 'ar-only' ? s.en : undefined}
    >
      <span className={r.lang === 'ar' ? 'font-arabic' : undefined}>
        {r.primary}
      </span>
      {r.secondary && p !== 'ar-only' && (
        <span
          className="ms-1.5 text-[0.72em] text-parchment-400 align-middle"
          lang={r.lang === 'ar' ? 'en' : 'ar'}
          dir={r.lang === 'ar' ? 'ltr' : 'rtl'}
        >
          {r.secondary}
        </span>
      )}
    </span>
  );
}
