import { describe, expect, it } from 'vitest';
import { contrastRatio, WCAG_AA_NORMAL_TEXT } from './contrast';

describe('contrastRatio', () => {
  it('computes 21:1 for pure black on white and 1:1 for identical colors', () => {
    expect(contrastRatio('#000000', '#FFFFFF')).toBeCloseTo(21, 2);
    expect(contrastRatio('#336699', '#336699')).toBeCloseTo(1, 2);
  });

  it('flags low-contrast light gray on white below WCAG AA', () => {
    const ratio = contrastRatio('#CCCCCC', '#FFFFFF');
    expect(ratio).not.toBeNull();
    expect(ratio!).toBeLessThan(WCAG_AA_NORMAL_TEXT);
  });

  it('returns null for malformed colors', () => {
    expect(contrastRatio('not-a-color', '#FFFFFF')).toBeNull();
  });
});
