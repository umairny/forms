import {
  DEFAULT_BLOCK_RADIUS,
  DEFAULT_INPUT_RADIUS,
  LETTER_PAGE_POINTS,
  type FormPage,
  type PageHeaderStyle,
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
  const { pageWidthPt, pageHeightPt, marginXPt, colGapPt, bodyTopGapPt } = DOCUMENT_LAYOUT;
  const contentWidthPt = pageWidthPt - marginXPt * 2;
  const headerHeightPt = HEADER_HEIGHT_PT[page.headerStyle];
  const availableBodyHeightPt = Math.max(
    200,
    pageHeightPt - headerHeightPt - bodyTopGapPt - footerReservePt(page),
  );

  const rows: RowBox[] = page.rows.map((row) => {
    const totalGaps = Math.max(0, row.columns.length - 1) * colGapPt;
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
      cursorX += widthPt + colGapPt;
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

/** Compile-time exhaustive switch guard for FormBlock discriminated unions. */
export function assertNever(value: never): never {
  throw new Error(`Unhandled discriminated union member: ${JSON.stringify(value)}`);
}
