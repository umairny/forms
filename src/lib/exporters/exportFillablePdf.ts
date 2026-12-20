import fontkit from '@pdf-lib/fontkit';
import { PDFDocument, type PDFFont, type PDFForm, type PDFPage } from 'pdf-lib';
import {
  resolvePageTheme,
  type BrandTheme,
  type FormPack,
  type SectionCard,
} from '../../types/formPack';
import {
  BLOCK_METRICS_PT,
  DOCUMENT_LAYOUT,
  computePageLayout,
  footerReservePt,
} from '../layout/documentLayout';
import { buildFooterChrome, buildHeaderChrome } from '../layout/chromeLayout';
import { drawBlock } from './pdf/drawBlock';
import { measureCardHeight, measureRowHeight } from './pdf/measure';
import { drawChromeText, renderPageChromeToPng } from './pdf/pageChrome';
import {
  FieldNameRegistry,
  embedThemeFonts,
  fetchFontLoader,
  hexToRgb,
  pdfRadius,
  roundedRectPath,
  sanitizePdfText,
  slugify,
  type EmbeddedFontSet,
  type FontLoader,
} from './pdf/utils';

export type { FontLoader };

function drawSectionCard(
  page: PDFPage,
  form: PDFForm,
  registry: FieldNameRegistry,
  card: SectionCard,
  prefix: string,
  x: number,
  topY: number,
  width: number,
  theme: BrandTheme,
  fonts: EmbeddedFontSet,
  density: number,
  minHeightPt = 0,
): number {
  const measuredH = measureCardHeight(card, width, fonts, density);
  const cardH = Math.max(measuredH, minHeightPt);
  const bottomY = topY - cardH;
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

  const cardBgRgb = hexToRgb(theme.palette.cardBg);
  const headerBgRgb = hexToRgb(card.style?.headerBg || theme.palette.cardHeaderBg);
  const headerTextRgb = hexToRgb(theme.palette.cardHeaderText);
  const borderRgb = hexToRgb(theme.palette.border);
  const accentRgb = hexToRgb(card.style?.accentColor || theme.palette.accent);
  const textRgb = hexToRgb(theme.palette.primaryText);
  const showBorder = card.style?.showBorder;

  // Outer Card Background & Border
  const cardR = pdfRadius(theme.blockRadius ?? 5, width, cardH);
  if (card.variant === 'header_bar_card' || card.variant === 'strip_bar') {
    const bw = showBorder === false ? 0 : 0.7;
    if (cardR > 0) {
      page.drawSvgPath(roundedRectPath(width, cardH, cardR, cardR, cardR, cardR), {
        x,
        y: topY,
        color: cardBgRgb,
        ...(bw > 0 ? { borderColor: borderRgb, borderWidth: bw } : {}),
      });
    } else {
      page.drawRectangle({
        x,
        y: bottomY,
        width,
        height: cardH,
        color: cardBgRgb,
        ...(bw > 0 ? { borderColor: borderRgb, borderWidth: bw } : {}),
      });
    }
  } else if (card.variant === 'tinted_callout') {
    const bw = showBorder === false ? 0 : 0.75;
    if (cardR > 0) {
      page.drawSvgPath(roundedRectPath(width, cardH, cardR, cardR, cardR, cardR), {
        x,
        y: topY,
        color: cardBgRgb,
        ...(bw > 0 ? { borderColor: borderRgb, borderWidth: bw } : {}),
      });
    } else {
      page.drawRectangle({
        x,
        y: bottomY,
        width,
        height: cardH,
        color: cardBgRgb,
        ...(bw > 0 ? { borderColor: borderRgb, borderWidth: bw } : {}),
      });
    }
  } else if (showBorder === true) {
    if (cardR > 0) {
      page.drawSvgPath(roundedRectPath(width, cardH, cardR, cardR, cardR, cardR), {
        x,
        y: topY,
        borderColor: borderRgb,
        borderWidth: 0.7,
      });
    } else {
      page.drawRectangle({
        x,
        y: bottomY,
        width,
        height: cardH,
        borderColor: borderRgb,
        borderWidth: 0.7,
      });
    }
  }

  // Matches preview's 2px accent top border on strip_bar cards
  if (card.variant === 'strip_bar') {
    const stripR = Math.min(2, cardR);
    if (stripR > 0) {
      page.drawSvgPath(roundedRectPath(width, 2, stripR, stripR, 0, 0), {
        x,
        y: topY,
        color: accentRgb,
        borderWidth: 0,
      });
    } else {
      page.drawRectangle({
        x,
        y: topY - 2,
        width,
        height: 2,
        color: accentRgb,
      });
    }
  }

  let cursorY = topY;

  // Card Title Bar (auto-hidden when title is blank)
  const trimmedTitle = card.title?.trim();
  if (trimmedTitle) {
    const titleSafe = sanitizePdfText(trimmedTitle).toUpperCase();
    if (card.variant === 'header_bar_card') {
      const barH = 20 * density;
      const topR = Math.max(0, cardR - 0.5);
      if (topR > 0) {
        page.drawSvgPath(roundedRectPath(width, barH, topR, topR, 0, 0), {
          x,
          y: topY,
          color: headerBgRgb,
          borderWidth: 0,
        });
      } else {
        page.drawRectangle({
          x,
          y: topY - barH,
          width,
          height: barH,
          color: headerBgRgb,
        });
      }
      // Crisp 2pt accent highlight notch along bottom of header bar
      page.drawRectangle({
        x,
        y: topY - barH,
        width: 28,
        height: 1.8,
        color: accentRgb,
      });
      page.drawText(titleSafe, {
        x: x + padX,
        y: topY - barH + 6.5 * density,
        size: 7.9,
        font: fonts.headingBold,
        color: headerTextRgb,
      });
      cursorY -= barH;
    } else if (card.variant === 'tinted_callout') {
      const barH = 20 * density;
      page.drawText(titleSafe, {
        x: x + padX,
        y: topY - barH + 6 * density,
        size: 8.1,
        font: fonts.headingBold,
        color: textRgb,
      });
      page.drawLine({
        start: { x: x + padX, y: topY - barH + 1.5 },
        end: { x: x + width - padX, y: topY - barH + 1.5 },
        thickness: 0.7,
        color: accentRgb,
      });
      cursorY -= barH;
    } else if (card.variant === 'strip_bar') {
      const barH = BLOCK_METRICS_PT.stripBarHeaderHeightPt * density;
      page.drawRectangle({
        x,
        y: topY - barH,
        width,
        height: barH,
        color: accentRgb,
      });
      page.drawText(titleSafe, {
        x: x + padX,
        y: topY - barH + 4.5 * density,
        size: 7.9,
        font: fonts.headingBold,
        color: hexToRgb('#0F161B'),
      });
      cursorY -= barH;
    } else {
      const barH = BLOCK_METRICS_PT.framelessHeaderHeightPt * density;
      page.drawText(titleSafe, {
        x: x + padX,
        y: topY - barH + 3.5 * density,
        size: 8.2,
        font: fonts.headingBold,
        color: textRgb,
      });
      cursorY -= barH;
    }
  }

  cursorY -= padY;
  const innerW = Math.max(60, width - padX * 2);

  card.blocks.forEach((block, bIdx) => {
    cursorY = drawBlock(
      page,
      form,
      registry,
      block,
      `${prefix}_b${bIdx}`,
      x + padX,
      cursorY,
      innerW,
      theme,
      fonts,
      density,
    );
    if (bIdx < card.blocks.length - 1) {
      cursorY -= 8 * density;
    }
  });

  return bottomY;
}

/* -------------------------------------------------------------------------- */
/*  Main Public Exporter                                                      */
/* -------------------------------------------------------------------------- */

export interface BuildPdfOptions {
  /** Overrides how font files are loaded (defaults to fetch from /fonts). */
  fontLoader?: FontLoader;
}

/** Builds the fillable PDF and returns its bytes (no DOM download). */
export async function buildFillablePdf(
  pack: FormPack,
  options: BuildPdfOptions = {},
): Promise<Uint8Array> {
  const loader = options.fontLoader ?? fetchFontLoader;
  const pdfDoc = await PDFDocument.create();
  pdfDoc.registerFontkit(fontkit);
  pdfDoc.setTitle(`${pack.theme.companyName} - ${pack.name}`);
  pdfDoc.setCreator('FormForge Studio');
  pdfDoc.setProducer('FormForge Studio AcroForm Engine');

  const form = pdfDoc.getForm();
  const registry = new FieldNameRegistry();
  const pageW = DOCUMENT_LAYOUT.pageWidthPt;
  const pageH = DOCUMENT_LAYOUT.pageHeightPt;
  // Matches FormForgeCanvas (612pt page: px-8 = 32pt margins, gap-3 = 12pt)
  const marginX = DOCUMENT_LAYOUT.marginXPt;
  const contentW = pageW - marginX * 2;
  const colGap = DOCUMENT_LAYOUT.colGapPt;

  // Cache embedded fonts per (headingFont + bodyFont) combo
  const fontSetCache = new Map<string, EmbeddedFontSet>();
  let fallbackBodyFont: PDFFont | null = null;

  // Expand any per-row `pageBreakBefore` flags into separate US Letter pages
  const renderPages = pack.pages.flatMap((pg) => {
    const hasBreak = pg.rows.some((r, idx) => idx > 0 && r.pageBreakBefore);
    if (!hasBreak) return [pg];
    const segments: (typeof pg.rows)[] = [];
    for (const row of pg.rows) {
      if (segments.length === 0 || row.pageBreakBefore) {
        segments.push([row]);
      } else {
        segments[segments.length - 1]!.push(row);
      }
    }
    return segments.map((rows, sIdx) => ({
      ...pg,
      id: sIdx === 0 ? pg.id : `${pg.id}_part${sIdx + 1}`,
      rows,
    }));
  });

  for (let pIdx = 0; pIdx < renderPages.length; pIdx += 1) {
    const formPage = renderPages[pIdx];
    if (!formPage) continue;
    const theme = resolvePageTheme(pack.theme, formPage);

    const fontKey = `${theme.headingFont}|${theme.bodyFont}`;
    let fonts = fontSetCache.get(fontKey);
    if (!fonts) {
      fonts = await embedThemeFonts(pdfDoc, theme, loader, !options.fontLoader);
      fontSetCache.set(fontKey, fonts);
    }
    if (!fallbackBodyFont) {
      fallbackBodyFont = fonts.bodyRegular;
    }

    const page = pdfDoc.addPage([pageW, pageH]);

    // 1. High-DPI (2x / 144 DPI) Offscreen Canvas Chrome Layer
    const chromePngBytes = await renderPageChromeToPng(formPage, theme);
    if (chromePngBytes) {
      const chromeImage = await pdfDoc.embedPng(chromePngBytes);
      page.drawImage(chromeImage, {
        x: 0,
        y: 0,
        width: pageW,
        height: pageH,
      });
    } else {
      page.drawRectangle({
        x: 0,
        y: 0,
        width: pageW,
        height: pageH,
        color: hexToRgb(theme.palette.pageBg),
      });
    }

    // 2. Crisp Vector Header Typography (same spec the HTML and Canvas draw)
    const headerLayer = buildHeaderChrome(formPage, theme);
    drawChromeText(page, headerLayer.nodes, 0, fonts);
    const bodyStartY = pageH - headerLayer.height - DOCUMENT_LAYOUT.bodyTopGapPt;
    const availableH = Math.max(200, bodyStartY - footerReservePt(formPage));

    // 3. Exact 1:1 pt layout parity with HTML when content fits US Letter;
    //    only compress density smoothly if a very tall page would overflow.
    const baseRowGap = DOCUMENT_LAYOUT.rowGapPt;
    const rowCount = formPage.rows.length;
    const measureTotalAt = (d: number) =>
      formPage.rows.reduce(
        (acc, row) => acc + measureRowHeight(row, contentW, colGap, fonts, d),
        0,
      ) +
      Math.max(0, rowCount - 1) * (baseRowGap * d);

    let density = 1.0;
    const rawTotalH = measureTotalAt(1.0);
    if (rawTotalH > availableH) {
      density = Math.max(0.74, Math.min(0.98, availableH / rawTotalH));
    }

    // Re-measure at the chosen density so non-linear text heights never collide with footer
    let scaledTotalH = measureTotalAt(density);
    if (scaledTotalH > availableH && scaledTotalH > 0) {
      density = Math.max(0.74, density * (availableH / scaledTotalH) * 0.99);
      scaledTotalH = measureTotalAt(density);
    }

    const rowGap = baseRowGap * density;
    const lastRowBottomOffset = 0;

    // 4. Render 12-Column Grid Rows, SectionCards & Interactive AcroForm Fields
    //    using horizontal column geometry from the shared layout tree.
    const pageLayout = computePageLayout(formPage);
    let cursorY = bodyStartY;

    for (let rIdx = 0; rIdx < rowCount; rIdx += 1) {
      if (rIdx === rowCount - 1 && lastRowBottomOffset > 0) {
        cursorY -= lastRowBottomOffset;
      }
      const row = formPage.rows[rIdx];
      const rowBox = pageLayout.rows[rIdx];
      if (!row || !rowBox) continue;
      const rowH = measureRowHeight(row, contentW, colGap, fonts, density);
      let lowestY = cursorY;

      for (let cIdx = 0; cIdx < row.columns.length; cIdx += 1) {
        const col = row.columns[cIdx];
        const colBox = rowBox.columns[cIdx];
        if (!col || !colBox) continue;
        const { xPt: colX, widthPt: colW } = colBox;
        let cardY = cursorY;

        for (let kIdx = 0; kIdx < col.cards.length; kIdx += 1) {
          const card = col.cards[kIdx];
          if (!card) continue;
          // Match HTML align-items: stretch for single-card columns unless row.align === 'top'
          const stretchH =
            row.align !== 'top' &&
            row.columns.length > 1 &&
            col.cards.length === 1 &&
            card.variant !== 'frameless'
              ? rowH
              : 0;
          cardY = drawSectionCard(
            page,
            form,
            registry,
            card,
            `p${pIdx}_r${rIdx}_c${cIdx}_k${kIdx}`,
            colX,
            cardY,
            colW,
            theme,
            fonts,
            density,
            stretchH,
          );
          if (kIdx < col.cards.length - 1) {
            cardY -= DOCUMENT_LAYOUT.cardGapPt * density;
          }
        }

        lowestY = Math.min(lowestY, cardY);
      }

      cursorY = lowestY - rowGap;
    }

    // 5. Crisp Vector Footer Text (same spec the HTML and Canvas draw)
    const footerLayer = buildFooterChrome(formPage, theme, pIdx, renderPages.length);
    if (footerLayer) {
      drawChromeText(page, footerLayer.nodes, pageH - footerLayer.height, fonts);
    }
  }

  if (fallbackBodyFont) {
    form.updateFieldAppearances(fallbackBodyFont);
  }

  return pdfDoc.save();
}

export async function exportFillablePdf(pack: FormPack): Promise<void> {
  const pdfBytes = await buildFillablePdf(pack);
  const blob = new Blob([pdfBytes as unknown as BlobPart], {
    type: 'application/pdf',
  });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = `${slugify(pack.theme.companyName)}-${slugify(pack.name)}-fillable.pdf`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

// Backwards-compatible alias
export const exportFormPackPdf = exportFillablePdf;
