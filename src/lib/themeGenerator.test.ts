// @vitest-environment jsdom
import { describe, expect, it } from 'vitest';
import { contrastRatio, WCAG_AA_NORMAL_TEXT } from './contrast';
import { generatePaletteFromColor } from './themeGenerator';
import { deleteCustomTheme, loadCustomThemes, saveCustomTheme } from './storage/customThemeStore';
import type { BrandTheme } from '../types/formPack';

describe('themeGenerator', () => {
  it('generates accessible light palettes from any brand color', () => {
    for (const seed of ['#103254', '#0D9488', '#F2A922', '#B91C1C', '#6D28D9']) {
      const palette = generatePaletteFromColor(seed, 'light');
      expect(palette.pageBg).toBe('#FFFFFF');
      expect(contrastRatio(palette.primaryText, palette.cardBg) ?? 0).toBeGreaterThanOrEqual(
        WCAG_AA_NORMAL_TEXT,
      );
      expect(
        contrastRatio(palette.cardHeaderText, palette.cardHeaderBg) ?? 0,
      ).toBeGreaterThanOrEqual(WCAG_AA_NORMAL_TEXT);
    }
  });

  it('generates accessible dark palettes from any brand color', () => {
    for (const seed of ['#103254', '#0D9488', '#C8A461', '#B91C1C', '#334155']) {
      const palette = generatePaletteFromColor(seed, 'dark');
      expect(contrastRatio(palette.primaryText, palette.cardBg) ?? 0).toBeGreaterThanOrEqual(
        WCAG_AA_NORMAL_TEXT,
      );
      expect(
        contrastRatio(palette.cardHeaderText, palette.cardHeaderBg) ?? 0,
      ).toBeGreaterThanOrEqual(WCAG_AA_NORMAL_TEXT);
    }
  });
});

describe('customThemeStore', () => {
  it('saves, loads, and deletes custom themes', () => {
    window.localStorage.clear();
    const theme: BrandTheme = {
      companyName: 'Test Co',
      tagline: 'Tag',
      contactLine: 'Contact',
      mode: 'light',
      headingFont: 'Poppins',
      bodyFont: 'Nunito',
      inputStyle: 'accent_left',
      cornerAccent: 'page_frame',
      palette: generatePaletteFromColor('#0D9488', 'light'),
    };
    const saved = saveCustomTheme('Teal Custom', theme);
    expect(saved).toHaveLength(1);
    expect(saved[0]?.name).toBe('Teal Custom');
    expect(loadCustomThemes()).toHaveLength(1);

    const afterDelete = deleteCustomTheme(saved[0]!.id);
    expect(afterDelete).toHaveLength(0);
  });
});
