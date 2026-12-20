import { describe, expect, it } from 'vitest';
import { contrastRatio, WCAG_AA_NORMAL_TEXT } from '../lib/contrast';
import { createBlankFormPage, FORM_PACK_PRESETS, uid } from './formPackPresets';
import { SEED_FORM_PACKS, STARTER_PRESETS } from './seedPacks';

describe('seed packs', () => {
  it('have unique ids and at least one page each', () => {
    const ids = SEED_FORM_PACKS.map((p) => p.id);
    expect(new Set(ids).size).toBe(ids.length);
    for (const pack of SEED_FORM_PACKS) {
      expect(pack.pages.length).toBeGreaterThan(0);
    }
  });

  it('use unique card ids within each pack', () => {
    for (const pack of SEED_FORM_PACKS) {
      const ids = pack.pages.flatMap((pg) =>
        pg.rows.flatMap((r) => r.columns.flatMap((c) => c.cards.map((k) => k.id))),
      );
      expect(new Set(ids).size).toBe(ids.length);
    }
  });

  it('starter presets have unique ids, balanced tables, and WCAG AA contrast', () => {
    const ids = STARTER_PRESETS.map((p) => p.id);
    expect(new Set(ids).size).toBe(ids.length);
    for (const preset of STARTER_PRESETS) {
      expect(preset.pages.length).toBeGreaterThan(0);
      const cardIds = preset.pages.flatMap((pg) =>
        pg.rows.flatMap((r) => r.columns.flatMap((c) => c.cards.map((k) => k.id))),
      );
      expect(new Set(cardIds).size).toBe(cardIds.length);
      const p = preset.theme.palette;
      expect(contrastRatio(p.primaryText, p.pageBg) ?? 0).toBeGreaterThanOrEqual(
        WCAG_AA_NORMAL_TEXT,
      );
      expect(contrastRatio(p.primaryText, p.cardBg) ?? 0).toBeGreaterThanOrEqual(
        WCAG_AA_NORMAL_TEXT,
      );
      expect(contrastRatio(p.cardHeaderText, p.cardHeaderBg) ?? 0).toBeGreaterThanOrEqual(
        WCAG_AA_NORMAL_TEXT,
      );
      for (const pg of preset.pages) {
        for (const r of pg.rows) {
          for (const col of r.columns) {
            for (const card of col.cards) {
              for (const blk of card.blocks) {
                if (blk.type === 'fillable_table') {
                  const sum = blk.columns.reduce((acc, tc) => acc + tc.widthPct, 0);
                  expect(sum).toBe(100);
                }
              }
            }
          }
        }
      }
    }
  });
});

describe('helpers', () => {
  it('uid generates distinct prefixed ids', () => {
    const a = uid('card');
    const b = uid('card');
    expect(a).not.toBe(b);
    expect(a.startsWith('card')).toBe(true);
  });

  it('createBlankFormPage returns a page with rows', () => {
    const page = createBlankFormPage(1, SEED_FORM_PACKS[0]!.theme);
    expect(Array.isArray(page.rows)).toBe(true);
  });
});

describe('color scheme presets', () => {
  it('every light and dark preset passes WCAG AA text contrast (>= 4.5:1)', () => {
    for (const preset of FORM_PACK_PRESETS) {
      const p = preset.palette;
      expect(contrastRatio(p.primaryText, p.pageBg) ?? 0).toBeGreaterThanOrEqual(
        WCAG_AA_NORMAL_TEXT,
      );
      expect(contrastRatio(p.primaryText, p.cardBg) ?? 0).toBeGreaterThanOrEqual(
        WCAG_AA_NORMAL_TEXT,
      );
      expect(contrastRatio(p.cardHeaderText, p.cardHeaderBg) ?? 0).toBeGreaterThanOrEqual(
        WCAG_AA_NORMAL_TEXT,
      );
    }
  });
});
