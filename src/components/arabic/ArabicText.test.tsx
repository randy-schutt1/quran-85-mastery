import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import { ArabicText, HighlightedAyah } from './ArabicText';

describe('ArabicText (RTL rendering)', () => {
  it('marks Arabic content with dir="rtl" and lang="ar"', () => {
    render(<ArabicText>هَٰذَا</ArabicText>);
    const el = screen.getByText('هَٰذَا');
    expect(el).toHaveAttribute('dir', 'rtl');
    expect(el).toHaveAttribute('lang', 'ar');
    expect(el.className).toContain('font-arabic');
  });

  it('applies the requested size class', () => {
    render(<ArabicText size="3xl">كَلِمَة</ArabicText>);
    expect(screen.getByText('كَلِمَة').className).toContain('text-5xl');
  });
});

describe('HighlightedAyah', () => {
  const segments = [{ text: 'لِلَّهِ', vocabularyItemId: 'v1' }];
  const ayah = 'ٱلْحَمْدُ لِلَّهِ رَبِّ ٱلْعَـٰلَمِينَ';

  it('wraps only the target segment in <mark> when highlighting, preserving the full text', () => {
    const { container } = render(
      <HighlightedAyah text={ayah} segments={segments} highlight />,
    );
    const mark = container.querySelector('mark');
    expect(mark).not.toBeNull();
    expect(mark).toHaveTextContent('لِلَّهِ');
    // The complete ayah text is preserved verbatim across the fragments.
    expect(container.textContent).toBe(ayah);
  });

  it('renders plain RTL text when highlighting is off', () => {
    const { container } = render(
      <HighlightedAyah text={ayah} segments={segments} highlight={false} />,
    );
    expect(container.querySelector('mark')).toBeNull();
    const block = container.querySelector('[dir="rtl"][lang="ar"]');
    expect(block).not.toBeNull();
    expect(block?.textContent).toBe(ayah);
  });
});
