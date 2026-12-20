import fontkit from '@pdf-lib/fontkit';
import { PDFDocument, type PDFFont, type PDFForm, type PDFPage } from 'pdf-lib';
import {
  resolvePageTheme,
  type BrandTheme,
  type FormPack,
  type SectionCard,
} from '../../types/formPack';
import { DOCUMENT_LAYOUT, computePageLayout } from '../layout/documentLayout';
import { drawBlock } from './pdf/drawBlock';
import { measureCardHeight, measureRowHeight } from './pdf/measure';
import { drawVectorHeaderText, renderPageChromeToPng } from './pdf/pageChrome';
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
  const padX = card.variant === 'frameless' ? 0 : 10;
  const padY = card.variant === 'frameless' ? 2 : 10 * density;

  const cardBgRgb = hexToRgb(theme.palette.cardBg);
  const headerBgRgb = hexToRgb(theme.palette.cardHeaderBg);
  const headerTextRgb = hexToRgb(theme.palette.cardHeaderText);
  const borderRgb = hexToRgb(theme.palette.border);
  const accentRgb = hexToRgb(theme.palette.accent);
  const textRgb = hexToRgb(theme.palette.primaryText);

  // Outer Card Background & Border
  const cardR = pdfRadius(theme.blockRadius ?? 5, width, cardH);
  if (card.variant === 'header_bar_card' || card.variant === 'strip_bar') {
    if (cardR > 0) {
      page.drawSvgPath(roundedRectPath(width, cardH, cardR, cardR, cardR, cardR), {
        x,
        y: topY,
        color: cardBgRgb,
        borderColor: borderRgb,
        borderWidth: 0.7,
      });
    } else {
      page.drawRectangle({
        x,
        y: bottomY,
        width,
        height: cardH,
        color: cardBgRgb,
        borderColor: borderRgb,
        borderWidth: 0.7,
      });
    }
  } else if (card.variant === 'tinted_callout') {
    if (cardR > 0) {
      page.drawSvgPath(roundedRectPath(width, cardH, cardR, cardR, cardR, cardR), {
        x,
        y: topY,
        color: cardBgRgb,
        borderColor: borderRgb,
        borderWidth: 0.75,
      });
    } else {
      page.drawRectangle({
        x,
        y: bottomY,
        width,
        height: cardH,
        color: cardBgRgb,
        borderColor: borderRgb,
        borderWidth: 0.75,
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

  // Card Title Bar
  if (card.title) {
    const titleSafe = sanitizePdfText(card.title).toUpperCase();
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
    } else {
      const barH = 14 * density;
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
  const footerReservedY = DOCUMENT_LAYOUT.footerReservedPt;

  // Cache embedded fonts per (headingFont + bodyFont) combo
  const fontSetCache = new Map<string, EmbeddedFontSet>();
  let fallbackBodyFont: PDFFont | null = null;

  for (let pIdx = 0; pIdx < pack.pages.length; pIdx += 1) {
    const formPage = pack.pages[pIdx];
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

    // 2. Crisp Vector Header Typography
    const bodyStartY = drawVectorHeaderText(page, formPage, theme, fonts);
    const availableH = Math.max(200, bodyStartY - footerReservedY);

    // 3. Auto-fit density & vertical distribution so pages fill US Letter cleanly
    //    without colliding with the footer or leaving excessive bottom whitespace.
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
    } else if (rawTotalH > 0 && rowCount >= 2) {
      // Keep internal card spacing faithful to HTML/Canvas (gentle max 1.08x upscale)
      density = Math.min(1.08, availableH / rawTotalH);
    } else if (rawTotalH > 0) {
      density = 1.04;
    }

    // Re-measure at the chosen density so non-linear text heights never collide with footer
    let scaledTotalH = measureTotalAt(density);
    if (scaledTotalH > availableH && scaledTotalH > 0) {
      density = Math.max(0.74, density * (availableH / scaledTotalH) * 0.99);
      scaledTotalH = measureTotalAt(density);
    }

    const leftoverH = Math.max(0, availableH - scaledTotalH);
    const extraPerGap =
      rowCount >= 2 && leftoverH > 0 ? Math.min(16, leftoverH / (rowCount - 1)) : 0;
    const rowGap = baseRowGap * density + extraPerGap;

    const remainingAfterGap = Math.max(0, leftoverH - extraPerGap * Math.max(0, rowCount - 1));
    const lastRow = formPage.rows[rowCount - 1];
    const lastRowHasSignature = Boolean(
      lastRow?.columns.some((col) =>
        col.cards.some((card) => card.blocks.some((b) => b.type === 'signature_row')),
      ),
    );
    const lastRowBottomOffset =
      rowCount >= 2 && lastRowHasSignature && remainingAfterGap > 0
        ? Math.min(remainingAfterGap, 48)
        : 0;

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
          // Match HTML align-items: stretch for single-card columns in multi-column rows
          const stretchH =
            row.columns.length > 1 && col.cards.length === 1 && card.variant !== 'frameless'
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

    // 5. Crisp Vector Footer Text
    if (formPage.footerStyle !== 'none') {
      const footerY = 17;
      const borderRgb = hexToRgb(theme.palette.border);
      const mutedRgb = hexToRgb(theme.palette.mutedText);
      const textRgb = hexToRgb(theme.palette.primaryText);

      page.drawLine({
        start: { x: marginX, y: footerY + 11 },
        end: { x: pageW - marginX, y: footerY + 11 },
        thickness: 0.55,
        color: borderRgb,
      });

      const leftMeta = sanitizePdfText(`${theme.companyName}  |  ${theme.tagline}`);
      page.drawText(leftMeta, {
        x: marginX,
        y: footerY,
        size: 6.8,
        font: fonts.bodyRegular,
        color: mutedRgb,
      });

      const pageBadge = `Page ${pIdx + 1} of ${pack.pages.length}`;
      const pageBadgeW = fonts.bodyBold.widthOfTextAtSize(pageBadge, 6.8);
      page.drawText(pageBadge, {
        x: pageW - marginX - pageBadgeW,
        y: footerY,
        size: 6.8,
        font: fonts.bodyBold,
        color: textRgb,
      });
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
