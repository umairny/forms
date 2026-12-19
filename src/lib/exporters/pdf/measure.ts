import type { FormBlock, GridRow, SectionCard } from '../../../types/formPack';
import { assertNever } from '../../layout/documentLayout';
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
      const rowH = anyInline ? s(22) : s(30);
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
        return promptH + rows * s(16.5) + s(2);
      }
      if (block.layout === 'grid_4') {
        const rows = Math.ceil(block.options.length / 4);
        return promptH + rows * s(16.5) + s(2);
      }
      return promptH + block.options.length * s(16.5) + s(2);
    }
    case 'matrix_checklist': {
      const headerH = s(17);
      const colArea = block.columns.length * 36;
      const labelW = Math.max(90, innerW - colArea - 8);
      let rowsH = 0;
      for (const item of block.items) {
        const lines = wrapTextLines(item, fonts.bodyRegular, 7.6, labelW);
        rowsH += Math.max(s(17), lines.length * s(10) + s(6));
      }
      return headerH + rowsH + s(2);
    }
    case 'fillable_table': {
      const headerH = s(19);
      const rowH = s(19);
      return headerH + block.rowCount * rowH + s(3);
    }
    case 'totals_stack':
      return block.rows.length * s(21) + s(2);
    case 'ruled_notes': {
      const lineGap = s(16.5);
      return Math.max(s(38), block.lineCount * lineGap + s(6));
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
      return s(44);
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
  const padX = card.variant === 'frameless' ? 0 : 10;
  const padY = card.variant === 'frameless' ? 2 : 10 * density;
  const headerH =
    card.title && card.variant === 'header_bar_card'
      ? 20 * density
      : card.title && card.variant === 'tinted_callout'
        ? 20 * density
        : card.title && card.variant === 'frameless'
          ? 14 * density
          : 0;
  const innerW = Math.max(60, cardW - padX * 2);

  let blocksH = 0;
  for (let i = 0; i < card.blocks.length; i += 1) {
    const blk = card.blocks[i];
    if (!blk) continue;
    blocksH += measureBlockHeight(blk, innerW, fonts, density);
    if (i < card.blocks.length - 1) blocksH += 8 * density;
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
  const totalGaps = Math.max(0, row.columns.length - 1) * colGap;
  const usableW = contentW - totalGaps;

  for (const col of row.columns) {
    const colW = (usableW * col.colSpan) / 12;
    let colH = 0;
    for (let i = 0; i < col.cards.length; i += 1) {
      const card = col.cards[i];
      if (!card) continue;
      colH += measureCardHeight(card, colW, fonts, density);
      if (i < col.cards.length - 1) colH += 12 * density;
    }
    maxColH = Math.max(maxColH, colH);
  }
  return maxColH;
}

/* -------------------------------------------------------------------------- */
/*  AcroForm Field Creation Helpers                                           */
/* -------------------------------------------------------------------------- */
