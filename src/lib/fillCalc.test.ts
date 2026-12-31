import { describe, expect, it } from 'vitest';
import { STARTER_PRESETS } from '../data/seedPacks';
import { recalculatePageFillValues } from './fillCalc';

describe('recalculatePageFillValues', () => {
  it('auto-calculates line-item amounts, subtotal, tax %, and grand total', () => {
    const invoicePreset = STARTER_PRESETS.find((p) => p.id === 'preset-invoice')!;
    const page = invoicePreset.pages[0]!;

    // Find the table block and totals_stack block keys
    let tableKey = '';
    let totalsKey = '';
    for (const row of page.rows) {
      for (const col of row.columns) {
        for (const card of col.cards) {
          card.blocks.forEach((blk, bIdx) => {
            const key = `${page.id}_${card.id}_b${bIdx}`;
            if (blk.type === 'fillable_table') tableKey = key;
            if (blk.type === 'totals_stack') totalsKey = key;
          });
        }
      }
    }
    expect(tableKey).not.toBe('');
    expect(totalsKey).not.toBe('');

    // Enter Qty = 3, Rate = 150 on row 0, and Tax = 10%
    const initial: Record<string, string> = {
      [`${tableKey}_t_0_1`]: '3',
      [`${tableKey}_t_0_2`]: '150',
      [`${totalsKey}_tot_1`]: '10%',
    };

    const result = recalculatePageFillValues(page, initial, `${tableKey}_t_0_2`);
    expect(result[`${tableKey}_t_0_3`]).toBe('450.00');
    expect(result[`${totalsKey}_tot_0`]).toBe('450.00');
    expect(result[`${totalsKey}_tot_2`]).toBe('495.00');
  });
});
