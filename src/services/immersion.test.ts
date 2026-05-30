import { describe, it, expect } from 'vitest';
import {
  computeAutoImmersionLevel,
  presentationFor,
} from './immersion';

describe('computeAutoImmersionLevel', () => {
  it('starts English-led at the beginning of Part I', () => {
    expect(computeAutoImmersionLevel(0, 0)).toBe(0);
    expect(computeAutoImmersionLevel(0, 0.4)).toBe(0);
  });

  it('shifts to bilingual past the halfway point of Part I', () => {
    expect(computeAutoImmersionLevel(0, 0.5)).toBe(1);
    expect(computeAutoImmersionLevel(0, 1)).toBe(1);
  });

  it('is Arabic-led throughout Part II', () => {
    expect(computeAutoImmersionLevel(1, 0)).toBe(2);
    expect(computeAutoImmersionLevel(1, 1)).toBe(2);
  });

  it('is full immersion in Part III', () => {
    expect(computeAutoImmersionLevel(2, 0)).toBe(3);
    expect(computeAutoImmersionLevel(2, 1)).toBe(3);
  });
});

describe('presentationFor', () => {
  it('maps levels to presentations', () => {
    expect(presentationFor(0)).toBe('en-primary');
    expect(presentationFor(1)).toBe('bilingual');
    expect(presentationFor(2)).toBe('ar-primary');
    expect(presentationFor(3)).toBe('ar-only');
  });
});
