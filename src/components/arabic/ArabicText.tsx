import type { ReactNode } from 'react';
import type { HighlightedSegment } from '@/domain/types';

/** A correctly-marked Arabic block: RTL direction, lang="ar", naskh font. */
export function ArabicText({
  children,
  className = '',
  size = 'base',
}: {
  children: ReactNode;
  className?: string;
  size?: 'base' | 'lg' | 'xl' | '2xl' | '3xl';
}) {
  const sizes: Record<string, string> = {
    base: 'text-xl',
    lg: 'text-2xl',
    xl: 'text-3xl',
    '2xl': 'text-4xl',
    '3xl': 'text-5xl',
  };
  return (
    <span
      lang="ar"
      dir="rtl"
      className={`font-arabic leading-loose ${sizes[size]} ${className}`}
    >
      {children}
    </span>
  );
}

/**
 * Render a verified ayah/example, optionally highlighting the segments that map
 * to studied vocabulary. Sacred text is preserved verbatim — we only wrap the
 * exact highlighted substrings, never alter the diacritics.
 */
export function HighlightedAyah({
  text,
  segments,
  highlight,
  size = '2xl',
}: {
  text: string;
  segments: HighlightedSegment[];
  highlight: boolean;
  size?: 'xl' | '2xl' | '3xl';
}) {
  if (!highlight || segments.length === 0) {
    return (
      <ArabicText size={size} className="block text-center text-forest-900">
        {text}
      </ArabicText>
    );
  }

  // Build a regex of the highlighted phrases and split preserving order.
  const escaped = segments
    .map((s) => s.text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'))
    .filter(Boolean);
  const re = new RegExp(`(${escaped.join('|')})`, 'g');
  const parts = text.split(re);
  const targetSet = new Set(segments.map((s) => s.text));

  return (
    <ArabicText size={size} className="block text-center text-forest-900">
      {parts.map((part, i) =>
        targetSet.has(part) ? (
          <mark
            key={i}
            className="rounded bg-gold-300/50 px-0.5 text-forest-900"
          >
            {part}
          </mark>
        ) : (
          <span key={i}>{part}</span>
        ),
      )}
    </ArabicText>
  );
}
