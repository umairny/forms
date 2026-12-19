import { describe, expect, it } from 'vitest';
import { STARTER_PRESETS } from '../../data/seedPacks';
import { computePageLayout, DOCUMENT_LAYOUT } from './documentLayout';

describe('computePageLayout', () => {
  it('computes exact US Letter content width and column widths summing to content width', () => {
    const intake = STARTER_PRESETS.find((p) => p.id === 'preset-intake')!;
    const layout = computePageLayout(intake.pages[0]);

    expect(layout.pageWidthPt).toBe(612);
    expect(layout.pageHeightPt).toBe(792);
    expect(layout.contentWidthPt).toBe(612 - DOCUMENT_LAYOUT.marginXPt * 2);

    // Row 1 of Intake is a 7+5 split: two columns + 1 colGap == contentWidthPt
    const row1 = layout.rows[0];
    expect(row1.columns).toHaveLength(2);
    const totalW =
      row1.columns[0].widthPt +
      row1.columns[1].widthPt +
      DOCUMENT_LAYOUT.colGapPt;
    expect(totalW).toBeCloseTo(layout.contentWidthPt, 6);
    expect(row1.columns[0].xPt).toBe(DOCUMENT_LAYOUT.marginXPt);
    expect(row1.columns[1].xPt).toBeCloseTo(
      row1.columns[0].xPt + row1.columns[0].widthPt + DOCUMENT_LAYOUT.colGapPt,
      6,
    );
  });
});
