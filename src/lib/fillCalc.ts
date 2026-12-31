import type { FormPage } from '../types/formPack';
import { detectTableColumnRole, detectTotalsRowRole } from './exporters/html/renderChromeHtml';

function parseNumeric(raw: string | undefined): number {
  if (!raw) return NaN;
  const cleaned = raw.replace(/[^0-9.-]/g, '');
  if (!cleaned || cleaned === '-' || cleaned === '.') return NaN;
  return Number.parseFloat(cleaned);
}

function formatAmount(val: number): string {
  return val.toFixed(2);
}

/**
 * Computes derived line-item amounts (Qty * Rate = Amount) and quote totals
 * (Subtotal, Tax, Discount, Deposit, Grand Total) for Canvas Test/Fill Mode,
 * mirroring the Print HTML and Fillable PDF auto-calculation logic.
 */
export function recalculatePageFillValues(
  page: FormPage,
  prevValues: Record<string, string>,
  changedKey?: string,
): Record<string, string> {
  const next = { ...prevValues };
  let lineSum = 0;
  let hasAnyLineValue = false;

  const totalsBlocks: Array<{
    blockKey: string;
    rows: Array<{ label: string; highlight?: boolean }>;
  }> = [];

  for (const row of page.rows) {
    for (const col of row.columns) {
      for (const card of col.cards) {
        card.blocks.forEach((block, bIdx) => {
          const blockKey = `${page.id}_${card.id}_b${bIdx}`;
          if (block.type === 'fillable_table') {
            const roles = block.columns.map((c) => detectTableColumnRole(c.header));
            const qtyIdx = roles.indexOf('qty');
            const rateIdx = roles.indexOf('rate');
            const amtIdx = roles.indexOf('amount');

            for (let r = 0; r < block.rowCount; r += 1) {
              const amtKey = amtIdx >= 0 ? `${blockKey}_t_${r}_${amtIdx}` : null;
              if (qtyIdx >= 0 && rateIdx >= 0 && amtKey && changedKey !== amtKey) {
                const qtyKey = `${blockKey}_t_${r}_${qtyIdx}`;
                const rateKey = `${blockKey}_t_${r}_${rateIdx}`;
                const q = parseNumeric(next[qtyKey] ?? block.columns[qtyIdx]?.prefilledValues?.[r]);
                const rate = parseNumeric(
                  next[rateKey] ?? block.columns[rateIdx]?.prefilledValues?.[r],
                );
                if (!Number.isNaN(q) && !Number.isNaN(rate)) {
                  const lineVal = q * rate;
                  next[amtKey] = formatAmount(lineVal);
                  lineSum += lineVal;
                  hasAnyLineValue = true;
                  continue;
                }
              }
              if (amtKey) {
                const manual = parseNumeric(
                  next[amtKey] ?? block.columns[amtIdx]?.prefilledValues?.[r],
                );
                if (!Number.isNaN(manual)) {
                  lineSum += manual;
                  hasAnyLineValue = true;
                }
              }
            }
          } else if (block.type === 'totals_stack') {
            totalsBlocks.push({ blockKey, rows: block.rows });
          }
        });
      }
    }
  }

  for (const stack of totalsBlocks) {
    const roles = stack.rows.map((r) => detectTotalsRowRole(r.label, r.highlight));
    const subIdx = roles.indexOf('subtotal');
    const taxIdx = roles.indexOf('tax');
    const discIdx = roles.indexOf('discount');
    const depIdx = roles.indexOf('deposit');
    const grandIdx = roles.indexOf('grand_total');

    const subKey = subIdx >= 0 ? `${stack.blockKey}_tot_${subIdx}` : null;
    if (subKey && hasAnyLineValue && changedKey !== subKey) {
      next[subKey] = formatAmount(lineSum);
    }

    const base = subKey ? parseNumeric(next[subKey]) : hasAnyLineValue ? lineSum : NaN;
    if (Number.isNaN(base)) continue;

    let taxAmt = 0;
    if (taxIdx >= 0) {
      const rawTax = (next[`${stack.blockKey}_tot_${taxIdx}`] ?? '').trim();
      const tVal = parseNumeric(rawTax);
      if (!Number.isNaN(tVal)) {
        taxAmt = rawTax.includes('%') ? base * (tVal / 100) : tVal;
      }
    }
    const discAmt =
      discIdx >= 0 ? Math.abs(parseNumeric(next[`${stack.blockKey}_tot_${discIdx}`]) || 0) : 0;
    const depAmt =
      depIdx >= 0 ? Math.abs(parseNumeric(next[`${stack.blockKey}_tot_${depIdx}`]) || 0) : 0;

    if (grandIdx >= 0) {
      const grandKey = `${stack.blockKey}_tot_${grandIdx}`;
      if (changedKey !== grandKey) {
        next[grandKey] = formatAmount(base + taxAmt - discAmt - depAmt);
      }
    }
  }

  return next;
}
