import { describe, expect, it } from 'vitest';
import { SEED_FORM_PACKS } from '../data/seedPacks';
import type { FormPack } from '../types/formPack';
import { runPreflightChecks } from './preflight';

const clone = (): FormPack => structuredClone(SEED_FORM_PACKS[0]!);

describe('runPreflightChecks', () => {
  it('flags missing company name and empty page title', () => {
    const pack = clone();
    pack.theme.companyName = '   ';
    pack.pages[0]!.title = '';
    const issues = runPreflightChecks(pack);
    expect(issues.some((i) => i.title === 'Missing company name')).toBe(true);
    expect(issues.some((i) => i.title.includes('Untitled page') && i.pageIndex === 0)).toBe(true);
  });

  it('flags unbalanced table column widths and missing field names', () => {
    const pack = clone();
    pack.pages[0]!.rows = [
      {
        id: 'r1',
        columns: [
          {
            colSpan: 12,
            cards: [
              {
                id: 'c1',
                title: 'Details',
                variant: 'header_bar_card',
                blocks: [
                  {
                    type: 'field_grid',
                    columns: 2,
                    fields: [{ name: '', label: 'Client', type: 'text' }],
                  },
                  {
                    type: 'fillable_table',
                    rowCount: 3,
                    columns: [
                      { header: 'Item', widthPct: 40 },
                      { header: 'Cost', widthPct: 30 },
                    ],
                  },
                ],
              },
            ],
          },
        ],
      },
    ];
    const issues = runPreflightChecks(pack);
    expect(issues.some((i) => i.title.includes('missing AcroForm name'))).toBe(true);
    expect(issues.some((i) => i.title.includes('sum to 70%'))).toBe(true);
  });

  it('notes when inputRadius is set while Underline style is active', () => {
    const pack = clone();
    pack.theme.inputStyle = 'underline';
    pack.theme.inputRadius = 10;
    const issues = runPreflightChecks(pack);
    expect(issues.some((i) => i.severity === 'info' && i.title.includes('Underline'))).toBe(true);
  });
});
