import fontkit from '@pdf-lib/fontkit';
import {
  degrees,
  PDFArray,
  PDFDocument,
  PDFName,
  PDFString,
  type PDFFont,
  type PDFForm,
  type PDFPage,
} from 'pdf-lib';
import {
  getPageDensityScale,
  getPageDimensionsPt,
  getPageMarginXPt,
  getThemeBorderWidthPt,
  getThemeFontScaleFactor,
  resolvePageTheme,
  type BrandTheme,
  type FormPack,
  type SectionCard,
} from '../../types/formPack';
import {
  BLOCK_METRICS_PT,
  DOCUMENT_LAYOUT,
  FOOTER_HEIGHT_PT,
  HEADER_HEIGHT_PT,
  computePageLayout,
  footerReservePt,
} from '../layout/documentLayout';
import { buildFooterChrome, buildHeaderChrome } from '../layout/chromeLayout';
import { drawBlock, type PageCalcContext } from './pdf/drawBlock';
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
  calcCtx?: PageCalcContext,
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
  const themeBw =
    theme.borderWeight && theme.borderWeight !== 'standard'
      ? getThemeBorderWidthPt(theme)
      : undefined;
  const fontScale = getThemeFontScaleFactor(theme);
  if (card.variant === 'header_bar_card' || card.variant === 'strip_bar') {
    const bw = showBorder === false ? 0 : (themeBw ?? 0.7);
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
    const bw = showBorder === false ? 0 : (themeBw ?? 0.75);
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

  // Optional card elevation / left accent stripe
  if (card.variant !== 'frameless') {
    if (theme.cardElevation === 'left_accent') {
      page.drawRectangle({
        x,
        y: bottomY,
        width: 3,
        height: cardH,
        color: accentRgb,
      });
    } else if (theme.cardElevation === 'subtle') {
      page.drawLine({
        start: { x: x + 2, y: bottomY - 0.8 },
        end: { x: x + width - 2, y: bottomY - 0.8 },
        thickness: 1.1,
        color: borderRgb,
        opacity: 0.45,
      });
    }
  }

  let cursorY = topY;

  // Card Title Bar (auto-hidden when title is blank)
  const trimmedTitle = card.title?.trim();
  if (trimmedTitle) {
    const rawSafe = sanitizePdfText(trimmedTitle);
    const titleSafe = theme.headingCase === 'title' ? rawSafe : rawSafe.toUpperCase();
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
        size: 7.9 * fontScale,
        font: fonts.headingBold,
        color: headerTextRgb,
      });
      cursorY -= barH;
    } else if (card.variant === 'tinted_callout') {
      const barH = 20 * density;
      page.drawText(titleSafe, {
        x: x + padX,
        y: topY - barH + 6 * density,
        size: 8.1 * fontScale,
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
        size: 7.9 * fontScale,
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
      calcCtx,
    );
    if (bIdx < card.blocks.length - 1) {
      cursorY -= 8 * density;
    }
  });

  return bottomY;
}

/**
 * Attaches AcroForm JavaScript Calculate actions (/AA -> /C) so Adobe Acrobat and
 * modern PDF viewers automatically calculate line-item amounts (Qty * Rate) and
 * quote totals (Subtotal, Tax, Discount, Deposit, Grand Total).
 */
function attachPdfAutoCalculations(
  pdfDoc: PDFDocument,
  form: PDFForm,
  calcCtx: PageCalcContext,
  calcOrderRefs: ReturnType<PDFForm['getTextField']>['ref'][],
): void {
  const attachJs = (fieldName: string, js: string) => {
    try {
      const tf = form.getTextField(fieldName);
      const jsAction = pdfDoc.context.obj({
        S: PDFName.of('JavaScript'),
        JS: PDFString.of(js),
      });
      const aaDict = pdfDoc.context.obj({
        C: jsAction,
      });
      tf.acroField.dict.set(PDFName.of('AA'), aaDict);
      calcOrderRefs.push(tf.ref);
    } catch {
      // Field may not exist or viewer doesn't support JS; fail gracefully
    }
  };

  const amountFields: string[] = [];
  for (const row of calcCtx.tableRows) {
    if (row.amountField) amountFields.push(row.amountField);
    if (row.qtyField && row.rateField && row.amountField) {
      const q = JSON.stringify(row.qtyField);
      const r = JSON.stringify(row.rateField);
      attachJs(
        row.amountField,
        `var q=parseFloat(String(this.getField(${q}).value).replace(/[^0-9.-]/g,''))||0;` +
          `var r=parseFloat(String(this.getField(${r}).value).replace(/[^0-9.-]/g,''))||0;` +
          `event.value=(q&&r)?(q*r).toFixed(2):'';`,
      );
    }
  }

  const subtotalRef = calcCtx.totals.find((t) => t.role === 'subtotal');
  if (subtotalRef && amountFields.length > 0) {
    const names = JSON.stringify(amountFields);
    attachJs(
      subtotalRef.fieldName,
      `var fs=${names},s=0;` +
        `for(var i=0;i<fs.length;i++){var v=parseFloat(String(this.getField(fs[i]).value).replace(/[^0-9.-]/g,''));if(!isNaN(v))s+=v;}` +
        `event.value=s?s.toFixed(2):'';`,
    );
  }

  const grandRef = calcCtx.totals.find((t) => t.role === 'grand_total');
  if (grandRef && (subtotalRef || amountFields.length > 0)) {
    const taxFields = calcCtx.totals.filter((t) => t.role === 'tax').map((t) => t.fieldName);
    const discountFields = calcCtx.totals
      .filter((t) => t.role === 'discount')
      .map((t) => t.fieldName);
    const depositFields = calcCtx.totals
      .filter((t) => t.role === 'deposit')
      .map((t) => t.fieldName);
    const baseExpr = subtotalRef
      ? `parseFloat(String(this.getField(${JSON.stringify(subtotalRef.fieldName)}).value).replace(/[^0-9.-]/g,''))||0`
      : `(function(){var fs=${JSON.stringify(amountFields)},s=0;for(var i=0;i<fs.length;i++){var v=parseFloat(String(this.getField(fs[i]).value).replace(/[^0-9.-]/g,''));if(!isNaN(v))s+=v;}return s;})()`;
    attachJs(
      grandRef.fieldName,
      `var sub=${baseExpr},tot=sub;` +
        `var tx=${JSON.stringify(taxFields)};for(var i=0;i<tx.length;i++){var raw=String(this.getField(tx[i]).value||'');var v=parseFloat(raw.replace(/[^0-9.-]/g,''))||0;tot+=raw.indexOf('%')>=0?sub*(v/100):v;}` +
        `var ds=${JSON.stringify(discountFields)};for(var i=0;i<ds.length;i++){var v=parseFloat(String(this.getField(ds[i]).value).replace(/[^0-9.-]/g,''))||0;tot-=Math.abs(v);}` +
        `var dp=${JSON.stringify(depositFields)};for(var i=0;i<dp.length;i++){var v=parseFloat(String(this.getField(dp[i]).value).replace(/[^0-9.-]/g,''))||0;tot-=Math.abs(v);}` +
        `event.value=tot?tot.toFixed(2):'';`,
    );
  }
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
  const colGap = DOCUMENT_LAYOUT.colGapPt;
  const calcOrderRefs: ReturnType<PDFForm['getTextField']>['ref'][] = [];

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
    const { widthPt: pageW, heightPt: pageH } = getPageDimensionsPt(formPage);
    const pageMarginX = getPageMarginXPt(formPage);
    const targetDensity = getPageDensityScale(formPage);
    const contentW = pageW - pageMarginX * 2;
    const pageCalc: PageCalcContext = { tableRows: [], totals: [] };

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

    // 1b. Optional Background Watermark (diagonal / tiled — drawn behind cards)
    const watermarkText = formPage.watermark?.trim();
    const ws = formPage.watermarkStyle;
    const wmVariant = ws?.variant ?? 'diagonal';
    const isCornerStamp = wmVariant === 'stamp_top_right' || wmVariant === 'stamp_bottom_right';
    if (watermarkText && !isCornerStamp) {
      const wmSafe = sanitizePdfText(watermarkText).toUpperCase();
      const wmColorRgb = hexToRgb(ws?.color ?? theme.palette.primaryText);
      const wmOpacity = ws?.opacity ?? (theme.mode === 'dark' ? 0.08 : 0.06);
      const wmFramed = ws?.framed ?? false;
      const sizeKey = ws?.size ?? 'md';

      if (wmVariant === 'tiled') {
        const tileSize = sizeKey === 'sm' ? 14 : sizeKey === 'lg' ? 24 : 18;
        const tileW = fonts.headingBold.widthOfTextAtSize(wmSafe, tileSize);
        const rad = (30 * Math.PI) / 180;
        for (let r = 0; r < 4; r += 1) {
          for (let c = 0; c < 3; c += 1) {
            const cx = ((c + 0.5) / 3) * pageW;
            const cy = ((r + 0.5) / 4) * pageH;
            page.drawText(wmSafe, {
              x: cx - (tileW * Math.cos(rad)) / 2,
              y: cy - (tileW * Math.sin(rad)) / 2,
              size: tileSize,
              font: fonts.headingBold,
              color: wmColorRgb,
              opacity: wmOpacity,
              rotate: degrees(30),
            });
          }
        }
      } else {
        const wmSize =
          sizeKey === 'sm'
            ? 40
            : sizeKey === 'lg'
              ? pageW > 700
                ? 74
                : 64
              : pageW > 700
                ? 62
                : 52;
        const wmWidth = fonts.headingBold.widthOfTextAtSize(wmSafe, wmSize);
        const rad = (34 * Math.PI) / 180;
        const wmX = (pageW - wmWidth * Math.cos(rad)) / 2;
        const wmY = (pageH - wmWidth * Math.sin(rad)) / 2;
        if (wmFramed) {
          const padX = 16;
          const padY = 8;
          const boxW = wmWidth + padX * 2;
          const boxH = wmSize + padY * 2;
          page.drawRectangle({
            x: wmX - padX * Math.cos(rad) + padY * Math.sin(rad),
            y: wmY - padX * Math.sin(rad) - padY * Math.cos(rad),
            width: boxW,
            height: boxH,
            borderColor: wmColorRgb,
            borderWidth: 2.5,
            borderOpacity: wmOpacity,
            rotate: degrees(34),
          });
        }
        page.drawText(wmSafe, {
          x: wmX,
          y: wmY,
          size: wmSize,
          font: fonts.headingBold,
          color: wmColorRgb,
          opacity: wmOpacity,
          rotate: degrees(34),
        });
      }
    }

    // 1c. Vector Page Decorations (top_strip, left_spine, page_frame, corner_brackets)
    if (theme.cornerAccent === 'top_strip') {
      page.drawRectangle({
        x: 0,
        y: pageH - 5,
        width: pageW,
        height: 5,
        color: hexToRgb(theme.palette.accent),
      });
    } else if (theme.cornerAccent === 'left_spine') {
      page.drawRectangle({
        x: 0,
        y: 0,
        width: 5,
        height: pageH,
        color: hexToRgb(theme.palette.accent),
      });
    } else if (theme.cornerAccent === 'page_frame') {
      page.drawRectangle({
        x: 12,
        y: 12,
        width: pageW - 24,
        height: pageH - 24,
        borderColor: hexToRgb(theme.palette.accent),
        borderWidth: 1.2,
      });
      page.drawRectangle({
        x: 15.5,
        y: 15.5,
        width: pageW - 31,
        height: pageH - 31,
        borderColor: hexToRgb(theme.palette.border),
        borderWidth: 0.5,
      });
    } else if (theme.cornerAccent === 'corner_brackets') {
      const brColor = hexToRgb(theme.palette.accent);
      const pad = 12;
      const arm = 14;
      const t = 1.6;
      // Top-left
      page.drawLine({
        start: { x: pad, y: pageH - pad },
        end: { x: pad + arm, y: pageH - pad },
        thickness: t,
        color: brColor,
      });
      page.drawLine({
        start: { x: pad, y: pageH - pad },
        end: { x: pad, y: pageH - pad - arm },
        thickness: t,
        color: brColor,
      });
      // Top-right
      page.drawLine({
        start: { x: pageW - pad, y: pageH - pad },
        end: { x: pageW - pad - arm, y: pageH - pad },
        thickness: t,
        color: brColor,
      });
      page.drawLine({
        start: { x: pageW - pad, y: pageH - pad },
        end: { x: pageW - pad, y: pageH - pad - arm },
        thickness: t,
        color: brColor,
      });
      // Bottom-left
      page.drawLine({
        start: { x: pad, y: pad },
        end: { x: pad + arm, y: pad },
        thickness: t,
        color: brColor,
      });
      page.drawLine({
        start: { x: pad, y: pad },
        end: { x: pad, y: pad + arm },
        thickness: t,
        color: brColor,
      });
      // Bottom-right
      page.drawLine({
        start: { x: pageW - pad, y: pad },
        end: { x: pageW - pad - arm, y: pad },
        thickness: t,
        color: brColor,
      });
      page.drawLine({
        start: { x: pageW - pad, y: pad },
        end: { x: pageW - pad, y: pad + arm },
        thickness: t,
        color: brColor,
      });
    }

    // 2. Crisp Vector Header Typography (same spec the HTML and Canvas draw)
    const headerLayer = buildHeaderChrome(formPage, theme);
    drawChromeText(page, headerLayer.nodes, 0, fonts);
    const bodyStartY = pageH - headerLayer.height - DOCUMENT_LAYOUT.bodyTopGapPt;
    const availableH = Math.max(200, bodyStartY - footerReservePt(formPage));

    // 3. Exact 1:1 pt layout parity with HTML when content fits the page;
    //    only compress density smoothly if a very tall page would overflow.
    const baseRowGap = formPage.rowGapPt ?? DOCUMENT_LAYOUT.rowGapPt;
    const rowCount = formPage.rows.length;
    const measureTotalAt = (d: number) =>
      formPage.rows.reduce(
        (acc, row) => acc + measureRowHeight(row, contentW, colGap, fonts, d),
        0,
      ) +
      Math.max(0, rowCount - 1) * (formPage.rowGapPt !== undefined ? baseRowGap : baseRowGap * d);

    let density = targetDensity;
    const rawTotalH = measureTotalAt(targetDensity);
    if (rawTotalH > availableH) {
      density = Math.max(
        0.74,
        Math.min(targetDensity * 0.98, (availableH / rawTotalH) * targetDensity),
      );
    }

    // Re-measure at the chosen density so non-linear text heights never collide with footer
    let scaledTotalH = measureTotalAt(density);
    if (scaledTotalH > availableH && scaledTotalH > 0) {
      density = Math.max(0.74, density * (availableH / scaledTotalH) * 0.99);
      scaledTotalH = measureTotalAt(density);
    }

    const spareH = Math.max(0, availableH - scaledTotalH);
    const vLayout = formPage.verticalLayout ?? 'top';
    let rowGap = formPage.rowGapPt !== undefined ? baseRowGap : baseRowGap * density;
    let extraRowStretchH = 0;
    let cursorY = bodyStartY;

    if (spareH > 2 && rowCount > 0) {
      if (vLayout === 'distribute' && rowCount > 1) {
        rowGap += spareH / (rowCount - 1);
      } else if (vLayout === 'center') {
        cursorY -= spareH / 2;
      } else if (vLayout === 'stretch') {
        extraRowStretchH = spareH / rowCount;
      }
    }

    // 4. Render 12-Column Grid Rows, SectionCards & Interactive AcroForm Fields
    //    using horizontal column geometry from the shared layout tree.
    const pageLayout = computePageLayout(formPage);

    for (let rIdx = 0; rIdx < rowCount; rIdx += 1) {
      const row = formPage.rows[rIdx];
      const rowBox = pageLayout.rows[rIdx];
      if (!row || !rowBox) continue;
      const baseRowH = measureRowHeight(row, contentW, colGap, fonts, density);
      const targetRowH = baseRowH + extraRowStretchH;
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
          // Match HTML align-items: stretch for single-card columns (or Stretch Page mode)
          const stretchH =
            row.align !== 'top' &&
            col.cards.length === 1 &&
            card.variant !== 'frameless' &&
            (row.columns.length > 1 || extraRowStretchH > 0)
              ? targetRowH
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
            pageCalc,
          );
          if (kIdx < col.cards.length - 1) {
            cardY -= DOCUMENT_LAYOUT.cardGapPt * density;
          }
        }

        lowestY = Math.min(lowestY, cardY);
      }

      cursorY = lowestY - rowGap;
    }

    // 5. Attach AcroForm auto-calculation scripts for line items & totals on this page
    attachPdfAutoCalculations(pdfDoc, form, pageCalc, calcOrderRefs);

    // 6. Crisp Vector Footer Text (same spec the HTML and Canvas draw)
    const footerLayer = buildFooterChrome(formPage, theme, pIdx, renderPages.length);
    if (footerLayer) {
      drawChromeText(page, footerLayer.nodes, pageH - footerLayer.height, fonts);
    }

    // 6b. Corner Rubber Stamps (drawn on top of cards, matching Canvas & HTML z-index)
    if (watermarkText && isCornerStamp) {
      const wmSafe = sanitizePdfText(watermarkText).toUpperCase();
      const wmColorRgb = hexToRgb(ws?.color ?? theme.palette.accent);
      const wmOpacity = ws?.opacity ?? 0.34;
      const wmFramed = ws?.framed ?? true;
      const sizeKey = ws?.size ?? 'md';
      const stampSize = sizeKey === 'sm' ? 14 : sizeKey === 'lg' ? 22 : 18;
      const textW = fonts.headingBold.widthOfTextAtSize(wmSafe, stampSize);
      const padX = wmFramed ? 10 : 2;
      const padY = wmFramed ? 5 : 2;
      const boxW = textW + padX * 2;
      const boxH = stampSize + padY * 2;
      const bx = pageW - pageMarginX - boxW - 10;
      const by =
        wmVariant === 'stamp_top_right'
          ? pageH - HEADER_HEIGHT_PT[formPage.headerStyle] - boxH - 18
          : FOOTER_HEIGHT_PT + 20;
      const rad = (12 * Math.PI) / 180;
      const cos = Math.cos(rad);
      const sin = Math.sin(rad);
      if (wmFramed) {
        page.drawRectangle({
          x: bx,
          y: by,
          width: boxW,
          height: boxH,
          borderColor: wmColorRgb,
          borderWidth: 2,
          borderOpacity: wmOpacity,
          rotate: degrees(12),
        });
        const inset = 2.5;
        page.drawRectangle({
          x: bx + inset * cos - inset * sin,
          y: by + inset * sin + inset * cos,
          width: boxW - inset * 2,
          height: boxH - inset * 2,
          borderColor: wmColorRgb,
          borderWidth: 0.8,
          borderOpacity: wmOpacity,
          rotate: degrees(12),
        });
      }
      page.drawText(wmSafe, {
        x: bx + padX * cos - (padY + 2) * sin,
        y: by + padX * sin + (padY + 2) * cos,
        size: stampSize,
        font: fonts.headingBold,
        color: wmColorRgb,
        opacity: wmOpacity,
        rotate: degrees(12),
      });
    }
  }

  if (calcOrderRefs.length > 0) {
    const coArr = PDFArray.withContext(pdfDoc.context);
    for (const ref of calcOrderRefs) {
      coArr.push(ref);
    }
    form.acroForm.dict.set(PDFName.of('CO'), coArr);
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
