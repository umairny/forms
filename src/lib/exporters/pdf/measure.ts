import type { FormBlock, GridRow, SectionCard } from '../../../types/formPack';
import { assertNever, BLOCK_METRICS_PT, DOCUMENT_LAYOUT } from '../../layout/documentLayout';
import { wrapTextLines, type EmbeddedFontSet } from './utils';

export function measureBlockHeight(
  block: FormBlock,
  innerW: number,
  fonts: EmbeddedFontSet,
  density: number,
): number {
  const s = (n: number) => n * density;

  switch (block.type) {
    case 'field_grid': {
      const cols = block.columns;
      const rows = Math.ceil(block.fields.length / cols);
      const anyInline = block.fields.some((f) => f.inlineLabel);
      const rowH = anyInline
        ? s(BLOCK_METRICS_PT.fieldRowInlinePt)
        : s(BLOCK_METRICS_PT.fieldRowStackedPt);
      return rows * rowH + s(2);
    }
    case 'checkbox_group': {
      const promptH = block.prompt ? s(13) : 0;
      if (block.layout === 'inline') {
        const approxPerRow = Math.max(2, Math.floor(innerW / 108));
        const rows = Math.ceil(block.options.length / approxPerRow);
        return promptH + rows * s(16) + s(2);
      }
      if (block.layout === 'grid_2') {
        const rows = Math.ceil(block.options.length / 2);
        return promptH + rows * s(BLOCK_METRICS_PT.checkboxRowHeightPt) + s(2);
      }
      if (block.layout === 'grid_4') {
        const rows = Math.ceil(block.options.length / 4);
        return promptH + rows * s(BLOCK_METRICS_PT.checkboxRowHeightPt) + s(2);
      }
      return promptH + block.options.length * s(BLOCK_METRICS_PT.checkboxRowHeightPt) + s(2);
    }
    case 'matrix_checklist': {
      const headerH = s(BLOCK_METRICS_PT.matrixHeaderHeightPt);
      const colArea = block.columns.length * 36;
      const labelW = Math.max(90, innerW - colArea - 8);
      let rowsH = 0;
      for (const item of block.items) {
        const lines = wrapTextLines(item, fonts.bodyRegular, 7.6, labelW);
        rowsH += Math.max(s(BLOCK_METRICS_PT.matrixRowMinHeightPt), lines.length * s(10) + s(6));
      }
      return headerH + rowsH + s(2);
    }
    case 'fillable_table': {
      const headerH = s(BLOCK_METRICS_PT.tableHeaderHeightPt);
      const rowH = s(BLOCK_METRICS_PT.tableRowHeightPt);
      return headerH + block.rowCount * rowH + s(3);
    }
    case 'totals_stack':
      return block.rows.length * s(BLOCK_METRICS_PT.totalsRowHeightPt) + s(2);
    case 'ruled_notes': {
      const lineGap = s(BLOCK_METRICS_PT.notesLineHeightPt);
      return Math.max(s(BLOCK_METRICS_PT.notesMinHeightPt), block.lineCount * lineGap + s(6));
    }
    case 'numbered_clauses': {
      let total = 0;
      if (block.introText) {
        const introLines = wrapTextLines(block.introText, fonts.bodyBold, 7.6, innerW);
        total += introLines.length * s(10.2) + s(5);
      }
      for (const item of block.items) {
        const leftOffset =
          (item.includeCheckbox ? 16 : 0) + (block.badgeStyle === 'plain_number' ? 16 : 21);
        const textW = Math.max(80, innerW - leftOffset);
        const bodyLines = wrapTextLines(item.body, fonts.bodyRegular, 7.3, textW);
        total += s(10.5) + bodyLines.length * s(9.6) + s(6);
      }
      return total;
    }
    case 'signature_row':
      return s(BLOCK_METRICS_PT.signatureRowHeightPt);
    default:
      return assertNever(block);
  }
}

export function measureCardHeight(
  card: SectionCard,
  cardW: number,
  fonts: EmbeddedFontSet,
  density: number,
): number {
  const customPad = card.style?.paddingPt;
  const padX =
    customPad !== undefined
      ? customPad
      : card.variant === 'frameless'
        ? 0
        : DOCUMENT_LAYOUT.cardPadXPt;
  const padY =
    customPad !== undefined
      ? customPad * density
      : card.variant === 'frameless'
        ? 2
        : DOCUMENT_LAYOUT.cardPadYPt * density;
  const hasTitle = Boolean(card.title?.trim());
  const headerH =
    hasTitle && (card.variant === 'header_bar_card' || card.variant === 'tinted_callout')
      ? BLOCK_METRICS_PT.cardHeaderHeightPt * density
      : hasTitle && card.variant === 'strip_bar'
        ? BLOCK_METRICS_PT.stripBarHeaderHeightPt * density
        : hasTitle && card.variant === 'frameless'
          ? BLOCK_METRICS_PT.framelessHeaderHeightPt * density
          : 0;
  const innerW = Math.max(60, cardW - padX * 2);

  let blocksH = 0;
  for (let i = 0; i < card.blocks.length; i += 1) {
    const blk = card.blocks[i];
    if (!blk) continue;
    blocksH += measureBlockHeight(blk, innerW, fonts, density);
    if (i < card.blocks.length - 1) blocksH += DOCUMENT_LAYOUT.blockGapPt * density;
  }

  return headerH + padY * 2 + blocksH;
}

export function measureRowHeight(
  row: GridRow,
  contentW: number,
  colGap: number,
  fonts: EmbeddedFontSet,
  density: number,
): number {
  let maxColH = 0;
  const effectiveGap = row.gapPt ?? colGap;
  const totalGaps = Math.max(0, row.columns.length - 1) * effectiveGap;
  const usableW = contentW - totalGaps;

  for (const col of row.columns) {
    const colW = (usableW * col.colSpan) / 12;
    let colH = 0;
    for (let i = 0; i < col.cards.length; i += 1) {
      const card = col.cards[i];
      if (!card) continue;
      colH += measureCardHeight(card, colW, fonts, density);
      if (i < col.cards.length - 1) colH += DOCUMENT_LAYOUT.cardGapPt * density;
    }
    maxColH = Math.max(maxColH, colH);
  }
  return maxColH;
}

/* -------------------------------------------------------------------------- */
/*  AcroForm Field Creation Helpers                                           */
/* -------------------------------------------------------------------------- */
