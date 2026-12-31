import {
  DEFAULT_BLOCK_RADIUS,
  DEFAULT_INPUT_RADIUS,
  getPageDensityScale,
  getPageDimensionsPt,
  getPageMarginXPt,
  LETTER_PAGE_POINTS,
  type FormBlock,
  type FormPage,
  type GridRow,
  type PageHeaderStyle,
  type SectionCard,
} from '../../types/formPack';

/**
 * Single source of truth for US Letter document layout metrics shared across
 * FormForgeCanvas (612px == 612pt preview), exportHtml (816px print HTML),
 * and exportFillablePdf (612pt AcroForm PDF).
 */
export const DOCUMENT_LAYOUT = {
  pageWidthPt: LETTER_PAGE_POINTS.widthPt, // 612
  pageHeightPt: LETTER_PAGE_POINTS.heightPt, // 792
  htmlPageWidthPx: 816, // 8.5in @ 96dpi
  previewToHtmlRadiusScale: 0.75, // 612 / 816
  marginXPt: 32,
  bodyTopGapPt: 10,
  colGapPt: 12,
  rowGapPt: 12,
  cardGapPt: 10,
  cardPadXPt: 10,
  cardPadYPt: 10,
  blockGapPt: 8,
  footerReservedPt: 38,
  defaultBlockRadius: DEFAULT_BLOCK_RADIUS,
  defaultInputRadius: DEFAULT_INPUT_RADIUS,
} as const;

/**
 * Shared block & input vertical metrics in PDF/CSS points (`1in = 72pt`).
 * Consumed by both HTML print styles (`pt` units) and the PDF layout/drawing
 * engine so cards, rows, and inputs align 1:1 across both outputs.
 */
export const BLOCK_METRICS_PT = {
  cardHeaderHeightPt: 20,
  stripBarHeaderHeightPt: 16,
  framelessHeaderHeightPt: 14,
  fieldGridGapXPt: 8,
  fieldGridGapYPt: 6,
  fieldLabelGapPt: 2.5,
  inputHeightPt: 16,
  fieldRowStackedPt: 31,
  fieldRowInlinePt: 22,
  checkboxSizePt: 9.5,
  checkboxRowHeightPt: 16.5,
  matrixHeaderHeightPt: 17,
  matrixRowMinHeightPt: 17,
  tableHeaderHeightPt: 19,
  tableRowHeightPt: 19,
  totalsRowHeightPt: 21,
  totalsInputHeightPt: 16,
  notesLineHeightPt: 15.5,
  notesMinHeightPt: 36,
  signatureFieldHeightPt: 22,
  signatureRowHeightPt: 44,
} as const;

export const HEADER_HEIGHT_PT: Record<PageHeaderStyle, number> = {
  logo_split_header: 72,
  photo_hero_split: 104,
  dark_emblem_hero: 88,
  compact_banner: 56,
  ribbon_title_bar: 56,
  minimal_line: 64,
  centered_classic: 92,
  accent_block: 68,
  executive_letterhead: 78,
  split_card_header: 76,
  editorial_masthead: 84,
};

/** Height of the footer band (rule, text, strips) shared by Canvas, HTML, and PDF. */
export const FOOTER_HEIGHT_PT = 28;

/**
 * Vertical space the body must leave clear at the bottom of the page: footer band plus
 * the 10pt body padding (or just the padding when the page has no footer).
 */
export function footerReservePt(page: Pick<FormPage, 'footerStyle'>): number {
  return page.footerStyle === 'none'
    ? DOCUMENT_LAYOUT.bodyTopGapPt
    : DOCUMENT_LAYOUT.footerReservedPt;
}

export interface ColumnBox {
  colIndex: number;
  colSpan: number;
  xPt: number;
  widthPt: number;
}

export interface RowBox {
  rowId: string;
  columns: ColumnBox[];
}

export interface PageLayoutTree {
  pageId: string;
  pageWidthPt: number;
  pageHeightPt: number;
  contentXPt: number;
  contentWidthPt: number;
  headerHeightPt: number;
  availableBodyHeightPt: number;
  rows: RowBox[];
}

/**
 * Computes the horizontal 12-column geometry for a FormPage using the shared
 * DOCUMENT_LAYOUT constants so renderers agree on exact column widths and x-offsets.
 */
export function computePageLayout(page: FormPage): PageLayoutTree {
  const { widthPt: pageWidthPt, heightPt: pageHeightPt } = getPageDimensionsPt(page);
  const marginXPt = getPageMarginXPt(page);
  const { colGapPt, bodyTopGapPt } = DOCUMENT_LAYOUT;
  const contentWidthPt = pageWidthPt - marginXPt * 2;
  const headerHeightPt = HEADER_HEIGHT_PT[page.headerStyle];
  const availableBodyHeightPt = Math.max(
    200,
    pageHeightPt - headerHeightPt - bodyTopGapPt - footerReservePt(page),
  );

  const rows: RowBox[] = page.rows.map((row) => {
    const rowColGap = row.gapPt ?? colGapPt;
    const totalGaps = Math.max(0, row.columns.length - 1) * rowColGap;
    const usableW = contentWidthPt - totalGaps;
    let cursorX = marginXPt;
    const columns: ColumnBox[] = row.columns.map((col, colIndex) => {
      const widthPt = (usableW * col.colSpan) / 12;
      const box: ColumnBox = {
        colIndex,
        colSpan: col.colSpan,
        xPt: cursorX,
        widthPt,
      };
      cursorX += widthPt + rowColGap;
      return box;
    });
    return { rowId: row.id, columns };
  });

  return {
    pageId: page.id,
    pageWidthPt,
    pageHeightPt,
    contentXPt: marginXPt,
    contentWidthPt,
    headerHeightPt,
    availableBodyHeightPt,
    rows,
  };
}

export const PDF_MIN_DENSITY = 0.74;

export interface PageFillEstimate {
  estimatedBodyHeightPt: number;
  availableBodyHeightPt: number;
  /** Percentage of US Letter body height filled (e.g. 92 for 92%). */
  fillPercent: number;
  /** True when content exceeds 100% of a single page before compression. */
  overflows: boolean;
  /** True when even at PDF_MIN_DENSITY (0.74x), content still exceeds available height. */
  hitsDensityFloor: boolean;
}

function estimateBlockHeightPt(block: FormBlock, innerW: number): number {
  switch (block.type) {
    case 'field_grid': {
      const rows = Math.ceil(block.fields.length / block.columns);
      const anyInline = block.fields.some((f) => f.inlineLabel);
      const rowH = anyInline
        ? BLOCK_METRICS_PT.fieldRowInlinePt
        : BLOCK_METRICS_PT.fieldRowStackedPt;
      return rows * rowH + 2;
    }
    case 'checkbox_group': {
      const promptH = block.prompt ? 13 : 0;
      const perRow =
        block.layout === 'inline'
          ? Math.max(2, Math.floor(innerW / 108))
          : block.layout === 'grid_2'
            ? 2
            : block.layout === 'grid_4'
              ? 4
              : 1;
      const rows = Math.ceil(block.options.length / perRow);
      return promptH + rows * BLOCK_METRICS_PT.checkboxRowHeightPt + 2;
    }
    case 'matrix_checklist': {
      const labelW = Math.max(90, innerW - block.columns.length * 36 - 8);
      let rowsH = 0;
      for (const item of block.items) {
        const approxLines = Math.max(1, Math.ceil((item.length * 4.2) / labelW));
        rowsH += Math.max(BLOCK_METRICS_PT.matrixRowMinHeightPt, approxLines * 10 + 6);
      }
      return BLOCK_METRICS_PT.matrixHeaderHeightPt + rowsH + 2;
    }
    case 'fillable_table':
      return (
        BLOCK_METRICS_PT.tableHeaderHeightPt +
        block.rowCount * BLOCK_METRICS_PT.tableRowHeightPt +
        3
      );
    case 'totals_stack':
      return block.rows.length * BLOCK_METRICS_PT.totalsRowHeightPt + 2;
    case 'ruled_notes':
      return Math.max(
        BLOCK_METRICS_PT.notesMinHeightPt,
        block.lineCount * BLOCK_METRICS_PT.notesLineHeightPt + 6,
      );
    case 'numbered_clauses': {
      let total = 0;
      if (block.introText) {
        const introLines = Math.max(1, Math.ceil((block.introText.length * 4.3) / innerW));
        total += introLines * 10.2 + 5;
      }
      for (const item of block.items) {
        const leftOffset =
          (item.includeCheckbox ? 16 : 0) + (block.badgeStyle === 'plain_number' ? 16 : 21);
        const textW = Math.max(80, innerW - leftOffset);
        const bodyLines = Math.max(1, Math.ceil((item.body.length * 4.0) / textW));
        total += 10.5 + bodyLines * 9.6 + 6;
      }
      return total;
    }
    case 'signature_row':
      return BLOCK_METRICS_PT.signatureRowHeightPt;
    default:
      return assertNever(block);
  }
}

function estimateCardHeightPt(card: SectionCard, cardW: number): number {
  const customPad = card.style?.paddingPt;
  const padX =
    customPad !== undefined
      ? customPad
      : card.variant === 'frameless'
        ? 0
        : DOCUMENT_LAYOUT.cardPadXPt;
  const padY =
    customPad !== undefined
      ? customPad
      : card.variant === 'frameless'
        ? 2
        : DOCUMENT_LAYOUT.cardPadYPt;
  const hasTitle = Boolean(card.title?.trim());
  const headerH =
    hasTitle && (card.variant === 'header_bar_card' || card.variant === 'tinted_callout')
      ? BLOCK_METRICS_PT.cardHeaderHeightPt
      : hasTitle && card.variant === 'strip_bar'
        ? BLOCK_METRICS_PT.stripBarHeaderHeightPt
        : hasTitle && card.variant === 'frameless'
          ? BLOCK_METRICS_PT.framelessHeaderHeightPt
          : 0;
  const innerW = Math.max(60, cardW - padX * 2);
  let blocksH = 0;
  for (let i = 0; i < card.blocks.length; i += 1) {
    const blk = card.blocks[i];
    if (!blk) continue;
    blocksH += estimateBlockHeightPt(blk, innerW);
    if (i < card.blocks.length - 1) blocksH += DOCUMENT_LAYOUT.blockGapPt;
  }
  return headerH + padY * 2 + blocksH;
}

function estimateRowHeightPt(row: GridRow, contentW: number): number {
  const gap = row.gapPt ?? DOCUMENT_LAYOUT.colGapPt;
  const usableW = contentW - Math.max(0, row.columns.length - 1) * gap;
  let maxColH = 0;
  for (const col of row.columns) {
    const colW = (usableW * col.colSpan) / 12;
    let colH = 0;
    for (let i = 0; i < col.cards.length; i += 1) {
      const card = col.cards[i];
      if (!card) continue;
      colH += estimateCardHeightPt(card, colW);
      if (i < col.cards.length - 1) colH += DOCUMENT_LAYOUT.cardGapPt;
    }
    maxColH = Math.max(maxColH, colH);
  }
  return maxColH;
}

/**
 * Estimates how full a page is (in US Letter points) using the shared layout tokens.
 * When rows have `pageBreakBefore`, reports the tallest split segment so each resulting
 * printed/PDF page is checked accurately.
 */
export function estimatePageFill(page: FormPage): PageFillEstimate {
  const layout = computePageLayout(page);
  const available = layout.availableBodyHeightPt;

  const segments: GridRow[][] = [];
  for (const row of page.rows) {
    if (segments.length === 0 || row.pageBreakBefore) {
      segments.push([row]);
    } else {
      segments[segments.length - 1]!.push(row);
    }
  }

  const densityScale = getPageDensityScale(page);
  const effectiveRowGap = page.rowGapPt ?? DOCUMENT_LAYOUT.rowGapPt * densityScale;
  let maxSegmentH = 0;
  for (const seg of segments) {
    const segH =
      seg.reduce((acc, r) => acc + estimateRowHeightPt(r, layout.contentWidthPt), 0) *
        densityScale +
      Math.max(0, seg.length - 1) * effectiveRowGap;
    maxSegmentH = Math.max(maxSegmentH, segH);
  }

  const fillPercent = Math.round((maxSegmentH / Math.max(1, available)) * 100);
  return {
    estimatedBodyHeightPt: Math.round(maxSegmentH),
    availableBodyHeightPt: Math.round(available),
    fillPercent,
    overflows: maxSegmentH > available,
    hitsDensityFloor: maxSegmentH * PDF_MIN_DENSITY > available,
  };
}

/** Compile-time exhaustive switch guard for FormBlock discriminated unions. */
export function assertNever(value: never): never {
  throw new Error(`Unhandled discriminated union member: ${JSON.stringify(value)}`);
}
