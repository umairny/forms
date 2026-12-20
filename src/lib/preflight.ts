import type { FormPack } from '../types/formPack';
import { contrastRatio, WCAG_AA_NORMAL_TEXT } from './contrast';
import { assertNever, estimatePageFill, PDF_MIN_DENSITY } from './layout/documentLayout';

export type PreflightSeverity = 'error' | 'warning' | 'info';

export interface PreflightIssue {
  id: string;
  severity: PreflightSeverity;
  pageIndex?: number;
  title: string;
  detail: string;
}

/**
 * Pure preflight checks run before exporting a FormPack to PDF/HTML.
 * Flags empty labels, missing field names, unbalanced tables, dense pages,
 * and duplicate field names so users can fix them before download.
 */
export function runPreflightChecks(pack: FormPack): PreflightIssue[] {
  const issues: PreflightIssue[] = [];
  let seq = 0;
  const push = (severity: PreflightSeverity, title: string, detail: string, pageIndex?: number) => {
    seq += 1;
    issues.push({ id: `pf-${seq}`, severity, pageIndex, title, detail });
  };

  if (!pack.theme.companyName.trim()) {
    push('warning', 'Missing company name', 'Header and footer will appear blank.');
  }

  // Automated WCAG AA color-contrast checks on pack palette
  const pal = pack.theme.palette;
  const contrastChecks: Array<[string, string, string]> = [
    ['Primary text on card background', pal.primaryText, pal.cardBg],
    ['Primary text on page background', pal.primaryText, pal.pageBg],
    ['Card header text on header bar', pal.cardHeaderText, pal.cardHeaderBg],
  ];
  for (const [label, fg, bg] of contrastChecks) {
    const ratio = contrastRatio(fg, bg);
    if (ratio !== null && ratio < WCAG_AA_NORMAL_TEXT) {
      push(
        'warning',
        `Low contrast: ${label} (${ratio.toFixed(1)}:1)`,
        `WCAG AA recommends at least ${WCAG_AA_NORMAL_TEXT}:1 for readable body text (${fg} on ${bg}).`,
      );
    }
  }

  if (
    pack.theme.inputStyle === 'underline' &&
    typeof pack.theme.inputRadius === 'number' &&
    pack.theme.inputRadius > 0
  ) {
    push(
      'info',
      'Input corner radius ignored for Underline style',
      `Input radius is set to ${pack.theme.inputRadius}px, which only applies to Shaded or Bordered inputs.`,
    );
  }

  pack.pages.forEach((page, pIdx) => {
    const pageLabel = `Page ${pIdx + 1}`;
    if (!page.title.trim()) {
      push(
        'warning',
        `${pageLabel}: Untitled page`,
        'Add a page title in the header or inspector.',
        pIdx,
      );
    }

    const allCards = page.rows.flatMap((r) => r.columns.flatMap((c) => c.cards));
    if (allCards.length === 0) {
      push('warning', `${pageLabel}: Empty page`, 'This page has no section cards yet.', pIdx);
      return;
    }

    const fill = estimatePageFill(page);
    if (fill.hitsDensityFloor) {
      push(
        'warning',
        `${pageLabel}: Overflows US Letter (${fill.fillPercent}% full — hits ${Math.round(PDF_MIN_DENSITY * 100)}% compression floor)`,
        'Content is too tall to fit on one page even at maximum PDF compression. Move a row to the next page or add a Page Break Before.',
        pIdx,
      );
    } else if (fill.overflows || page.rows.length > 6 || allCards.length > 9) {
      push(
        'warning',
        `${pageLabel}: Dense layout (${fill.fillPercent}% full · ${page.rows.length} rows, ${allCards.length} cards)`,
        'PDF auto-fit will compress vertical spacing to avoid overlapping the footer. Consider moving a row to the next page.',
        pIdx,
      );
    }

    const seenFieldNames = new Map<string, number>();
    const trackFieldName = (raw: string) => {
      const key = raw.trim().toLowerCase();
      if (!key) return;
      seenFieldNames.set(key, (seenFieldNames.get(key) ?? 0) + 1);
    };

    for (const card of allCards) {
      const cardName = card.title?.trim() || 'Untitled card';
      if (card.variant === 'header_bar_card' && !card.title?.trim()) {
        push(
          'warning',
          `${pageLabel}: Card header bar is blank`,
          'A card with a header bar has no title text.',
          pIdx,
        );
      }

      for (const block of card.blocks) {
        switch (block.type) {
          case 'field_grid': {
            if (block.fields.length === 0) {
              push(
                'warning',
                `${pageLabel} (${cardName}): Empty field grid`,
                'Add at least one input field.',
                pIdx,
              );
            }
            for (const f of block.fields) {
              if (!f.label.trim()) {
                push(
                  'warning',
                  `${pageLabel} (${cardName}): Field missing label`,
                  'An input field has an empty label.',
                  pIdx,
                );
              }
              if (!f.name.trim()) {
                push(
                  'warning',
                  `${pageLabel} (${cardName}): Field missing AcroForm name`,
                  `Field "${f.label || 'Untitled'}" has no PDF field name.`,
                  pIdx,
                );
              } else {
                trackFieldName(f.name);
              }
            }
            break;
          }
          case 'checkbox_group': {
            if (block.options.length === 0) {
              push(
                'warning',
                `${pageLabel} (${cardName}): Empty checkbox group`,
                'Add at least one checkbox option.',
                pIdx,
              );
            }
            break;
          }
          case 'matrix_checklist': {
            if (block.columns.length === 0 || block.items.length === 0) {
              push(
                'warning',
                `${pageLabel} (${cardName}): Incomplete matrix checklist`,
                'Matrix checklists need at least one column and one row item.',
                pIdx,
              );
            }
            break;
          }
          case 'fillable_table': {
            const sum = block.columns.reduce((acc, c) => acc + c.widthPct, 0);
            if (block.columns.length === 0) {
              push(
                'warning',
                `${pageLabel} (${cardName}): Table has no columns`,
                'Add columns to the fillable table.',
                pIdx,
              );
            } else if (Math.abs(sum - 100) > 2) {
              push(
                'warning',
                `${pageLabel} (${cardName}): Table column widths sum to ${sum}%`,
                'Column widths will be normalized on export; adjust them to total 100% for predictable layout.',
                pIdx,
              );
            }
            if (block.rowCount <= 0) {
              push(
                'warning',
                `${pageLabel} (${cardName}): Table has 0 rows`,
                'Set row count to at least 1.',
                pIdx,
              );
            }
            break;
          }
          case 'totals_stack': {
            for (const row of block.rows) {
              if (!row.label.trim()) {
                push(
                  'warning',
                  `${pageLabel} (${cardName}): Totals row missing label`,
                  'Add a label for each totals row.',
                  pIdx,
                );
              }
              if (!row.fieldName.trim()) {
                push(
                  'warning',
                  `${pageLabel} (${cardName}): Totals row missing field name`,
                  `Totals row "${row.label || 'Untitled'}" has no PDF field name.`,
                  pIdx,
                );
              } else {
                trackFieldName(row.fieldName);
              }
            }
            break;
          }
          case 'ruled_notes': {
            if (!block.fieldName.trim()) {
              push(
                'warning',
                `${pageLabel} (${cardName}): Notes block missing field name`,
                'Set a PDF field name for the notes area.',
                pIdx,
              );
            } else {
              trackFieldName(block.fieldName);
            }
            break;
          }
          case 'numbered_clauses': {
            if (block.items.length === 0) {
              push(
                'warning',
                `${pageLabel} (${cardName}): No numbered clauses`,
                'Add at least one clause item.',
                pIdx,
              );
            }
            break;
          }
          case 'signature_row': {
            if (block.signers.length === 0) {
              push(
                'warning',
                `${pageLabel} (${cardName}): Signature row has no signers`,
                'Add at least one signer.',
                pIdx,
              );
            }
            break;
          }
          default:
            assertNever(block);
        }
      }
    }

    const dupes = [...seenFieldNames.entries()]
      .filter(([, count]) => count > 1)
      .map(([name]) => name);
    if (dupes.length > 0) {
      push(
        'info',
        `${pageLabel}: Duplicate field name${dupes.length > 1 ? 's' : ''} (${dupes.slice(0, 3).join(', ')})`,
        'The PDF exporter automatically appends suffixes so fields stay independent.',
        pIdx,
      );
    }
  });

  return issues;
}
