import {
  getPageDensityScale,
  getPageDimensionsPt,
  getPageMarginXPt,
  resolvePageTheme,
  type BrandTheme,
  type FormPack,
  type FormPage,
  type SectionCard,
} from '../../types/formPack';
import { DOCUMENT_LAYOUT, FOOTER_HEIGHT_PT, HEADER_HEIGHT_PT } from '../layout/documentLayout';
import { resolveImageDataUrl } from '../storage/imageStore';
import { PRINT_HTML_SCRIPT, PRINT_HTML_STYLES } from './html/printStyles';
import { renderBlockHtml } from './html/renderBlockHtml';
import {
  esc,
  renderDiagonalRibbonsHtml,
  renderFooterHtml,
  renderHeaderHtml,
  slugify,
} from './html/renderChromeHtml';

function renderCardHtml(card: SectionCard, theme: BrandTheme, prefix: string): string {
  const hasTitle = Boolean(card.title?.trim());
  const titleMarkup = hasTitle
    ? `<div class="ff-card-head is-${card.variant}">${esc(card.title ?? '')}</div>`
    : '';
  const blocksMarkup = card.blocks
    .map((block, bIdx) => renderBlockHtml(block, theme, `${prefix}_b${bIdx}`))
    .join('');

  const cardStyleParts: string[] = [];
  if (card.style?.accentColor) {
    cardStyleParts.push(`--accent:${esc(card.style.accentColor)}`);
  }
  if (card.style?.headerBg) {
    cardStyleParts.push(`--card-header-bg:${esc(card.style.headerBg)}`);
  }
  if (card.style?.showBorder === false) {
    cardStyleParts.push('border:none');
  } else if (card.style?.showBorder === true) {
    cardStyleParts.push('border:1px solid var(--border)');
  }
  const cardStyleAttr = cardStyleParts.length > 0 ? ` style="${cardStyleParts.join(';')}"` : '';
  const bodyStyleAttr =
    card.style?.paddingPt !== undefined ? ` style="padding:${card.style.paddingPt}pt;"` : '';

  return `<section class="ff-card is-${card.variant}"${cardStyleAttr}>
    ${titleMarkup}
    <div class="ff-card-body"${bodyStyleAttr}>${blocksMarkup}</div>
  </section>`;
}

function renderPageHtml(
  formPage: FormPage,
  pageIdx: number,
  totalPages: number,
  packTheme: BrandTheme,
): string {
  const theme = resolvePageTheme(packTheme, formPage);
  const dims = getPageDimensionsPt(formPage);
  const isCustomSize =
    dims.widthPt !== DOCUMENT_LAYOUT.pageWidthPt || dims.heightPt !== DOCUMENT_LAYOUT.pageHeightPt;
  const styleVars = [
    ...(isCustomSize ? [`width:${dims.widthPt}pt`, `min-height:${dims.heightPt}pt`] : []),
    `--page-bg:${esc(theme.palette.pageBg)}`,
    `--card-bg:${esc(theme.palette.cardBg)}`,
    `--card-header-bg:${esc(theme.palette.cardHeaderBg)}`,
    `--card-header-text:${esc(theme.palette.cardHeaderText)}`,
    `--border:${esc(theme.palette.border)}`,
    `--primary-text:${esc(theme.palette.primaryText)}`,
    `--muted-text:${esc(theme.palette.mutedText)}`,
    `--accent:${esc(theme.palette.accent)}`,
    `--input-fill:${esc(theme.palette.inputFill)}`,
    `--font-heading:'${esc(theme.headingFont)}',sans-serif`,
    `--font-body:'${esc(theme.bodyFont)}',sans-serif`,
    ...(typeof theme.blockRadius === 'number'
      ? [
          `--block-radius:${+(theme.blockRadius * DOCUMENT_LAYOUT.previewToHtmlRadiusScale).toFixed(2)}px`,
        ]
      : []),
    ...(typeof theme.inputRadius === 'number'
      ? [
          `--input-radius:${+(theme.inputRadius * DOCUMENT_LAYOUT.previewToHtmlRadiusScale).toFixed(2)}px`,
        ]
      : []),
  ].join(';');

  const rowsMarkup = formPage.rows
    .map((row, rIdx) => {
      const rowClasses = [
        'ff-grid-row',
        row.align === 'top' ? 'is-align-top' : '',
        row.keepTogether ? 'is-keep-together' : '',
      ]
        .filter(Boolean)
        .join(' ');
      const rowStyle = typeof row.gapPt === 'number' ? ` style="gap:${row.gapPt}pt;"` : '';
      return `<div class="${rowClasses}"${rowStyle}>
        ${row.columns
          .map(
            (
              col,
              cIdx,
            ) => `<div class="ff-grid-col" style="grid-column:span ${col.colSpan} / span ${col.colSpan};">
              ${col.cards
                .map((card, kIdx) =>
                  renderCardHtml(card, theme, `p${pageIdx}_r${rIdx}_c${cIdx}_k${kIdx}`),
                )
                .join('')}
            </div>`,
          )
          .join('')}
      </div>`;
    })
    .join('');

  const footerMarkup = renderFooterHtml(formPage, theme, pageIdx, totalPages);

  const decorationMarkup =
    theme.cornerAccent === 'bottom_bar'
      ? '\n    <div class="ff-bottom-bar" aria-hidden="true"></div>'
      : theme.cornerAccent === 'top_strip'
        ? '\n    <div class="ff-top-strip" aria-hidden="true"></div>'
        : theme.cornerAccent === 'left_spine'
          ? '\n    <div class="ff-left-spine" aria-hidden="true"></div>'
          : theme.cornerAccent === 'page_frame'
            ? '\n    <div class="ff-page-frame" aria-hidden="true"></div>'
            : theme.cornerAccent === 'corner_brackets'
              ? '\n    <div class="ff-corner-brackets" aria-hidden="true"><span></span><span></span><span></span><span></span></div>'
              : '';

  const marginX = getPageMarginXPt(formPage);
  const density = getPageDensityScale(formPage);

  const watermarkMarkup = (() => {
    const wmText = formPage.watermark?.trim();
    if (!wmText) return '';
    const ws = formPage.watermarkStyle;
    const variant = ws?.variant ?? 'diagonal';
    const isStamp = variant === 'stamp_top_right' || variant === 'stamp_bottom_right';
    const wmColor = ws?.color ? esc(ws.color) : isStamp ? 'var(--accent)' : 'var(--primary-text)';
    const wmOpacity = ws?.opacity ?? (isStamp ? 0.34 : theme.mode === 'dark' ? 0.08 : 0.06);
    const wmFramed = ws?.framed ?? isStamp;
    const sizeKey = ws?.size ?? 'md';

    if (variant === 'tiled') {
      const tileFont = sizeKey === 'sm' ? 16 : sizeKey === 'lg' ? 28 : 22;
      const cells = Array.from({ length: 12 })
        .map(
          () =>
            `<span style="color:${wmColor};opacity:${wmOpacity};font-size:${tileFont}pt;transform:rotate(-30deg);letter-spacing:0.14em;">${esc(wmText)}</span>`,
        )
        .join('');
      return `\n    <div class="ff-watermark is-tiled" aria-hidden="true" style="display:grid;grid-template-columns:repeat(3,1fr);grid-template-rows:repeat(4,1fr);place-items:center;padding:24pt;">${cells}</div>`;
    }

    if (isStamp) {
      const stampFont = sizeKey === 'sm' ? 15 : sizeKey === 'lg' ? 26 : 20;
      const posCss =
        variant === 'stamp_top_right'
          ? `top:${HEADER_HEIGHT_PT[formPage.headerStyle] + 16}pt;right:${marginX + 8}pt;`
          : `bottom:${FOOTER_HEIGHT_PT + 18}pt;right:${marginX + 8}pt;`;
      const frameCss = wmFramed
        ? `border:2.5pt solid ${wmColor};outline:1pt solid ${wmColor};outline-offset:2pt;padding:3pt 12pt;border-radius:3pt;`
        : 'padding:2pt 4pt;';
      return `\n    <div class="ff-watermark is-stamp" aria-hidden="true" style="inset:auto;${posCss}z-index:5;color:${wmColor};opacity:${wmOpacity};font-family:var(--font-heading);font-size:${stampFont}pt;font-weight:800;letter-spacing:0.14em;text-transform:uppercase;line-height:1;transform:rotate(-12deg);${frameCss}">${esc(wmText)}</div>`;
    }

    const diagFont =
      sizeKey === 'sm'
        ? 44
        : sizeKey === 'lg'
          ? dims.widthPt > 700
            ? 88
            : 78
          : dims.widthPt > 700
            ? 74
            : 64;
    const frameCss = wmFramed
      ? `border:3.5pt solid ${wmColor};outline:1.5pt solid ${wmColor};outline-offset:4pt;padding:6pt 22pt;border-radius:5pt;`
      : '';
    return `\n    <div class="ff-watermark" aria-hidden="true"><span style="color:${wmColor};opacity:${wmOpacity};font-size:${diagFont}pt;line-height:1;${frameCss}">${esc(wmText)}</span></div>`;
  })();
  const bodyStyleParts: string[] = [];
  if (marginX !== DOCUMENT_LAYOUT.marginXPt) {
    bodyStyleParts.push(`padding-left:${marginX}pt`, `padding-right:${marginX}pt`);
  }
  if (typeof formPage.rowGapPt === 'number') {
    bodyStyleParts.push(`gap:${formPage.rowGapPt}pt`);
  } else if (density !== 1) {
    bodyStyleParts.push(`gap:${+(DOCUMENT_LAYOUT.rowGapPt * density).toFixed(2)}pt`);
  }
  const bodyStyleAttr = bodyStyleParts.length > 0 ? ` style="${bodyStyleParts.join(';')}"` : '';
  const bodyClass =
    formPage.verticalLayout && formPage.verticalLayout !== 'top'
      ? `ff-body is-v-${formPage.verticalLayout}`
      : 'ff-body';

  const extraSheetClasses = [
    theme.mode === 'dark' ? 'is-dark' : '',
    theme.fontScale && theme.fontScale !== 'standard' ? `is-scale-${theme.fontScale}` : '',
    theme.headingCase === 'title' ? 'is-heading-title' : '',
    theme.labelStyle && theme.labelStyle !== 'bold' ? `is-label-${theme.labelStyle}` : '',
    theme.borderWeight && theme.borderWeight !== 'standard'
      ? `is-border-${theme.borderWeight}`
      : '',
    theme.cardElevation && theme.cardElevation !== 'flat' ? `is-elev-${theme.cardElevation}` : '',
    theme.tableStriped === false ? 'is-table-unstriped' : '',
    theme.tableGridStyle && theme.tableGridStyle !== 'full'
      ? `is-grid-${theme.tableGridStyle}`
      : '',
  ]
    .filter(Boolean)
    .join(' ');
  const sheetClass = extraSheetClasses ? `ff-sheet ${extraSheetClasses}` : 'ff-sheet ';

  return `<article class="${sheetClass}" data-ff-page="${pageIdx}" style="${styleVars}">${watermarkMarkup}
    ${renderDiagonalRibbonsHtml(theme)}
    ${renderHeaderHtml(formPage, theme)}
    <main class="${bodyClass}"${bodyStyleAttr}>${rowsMarkup}</main>
    ${footerMarkup}${decorationMarkup}
  </article>`;
}

/** Builds the standalone print-ready HTML document (no DOM download). */

function expandPageBreaks(pages: FormPage[]): FormPage[] {
  const expanded: FormPage[] = [];
  for (const page of pages) {
    const hasBreak = page.rows.some((r, idx) => idx > 0 && r.pageBreakBefore);
    if (!hasBreak) {
      expanded.push(page);
      continue;
    }
    const segments: FormPage['rows'][] = [];
    for (const row of page.rows) {
      if (segments.length === 0 || row.pageBreakBefore) {
        segments.push([row]);
      } else {
        segments[segments.length - 1]!.push(row);
      }
    }
    segments.forEach((rows, sIdx) => {
      expanded.push({
        ...page,
        id: sIdx === 0 ? page.id : `${page.id}_part${sIdx + 1}`,
        rows,
      });
    });
  }
  return expanded;
}

/** Builds the standalone print-ready HTML document (no DOM download). */
export function buildHtml(pack: FormPack): string {
  const sheets = expandPageBreaks(pack.pages);
  const pagesHtml = sheets
    .map((page, idx) => renderPageHtml(page, idx, sheets.length, pack.theme))
    .join('\n');
  const firstDims = sheets[0]
    ? getPageDimensionsPt(sheets[0])
    : {
        widthPt: DOCUMENT_LAYOUT.pageWidthPt,
        heightPt: DOCUMENT_LAYOUT.pageHeightPt,
        label: 'US Letter',
      };
  const isCustomPrintSize =
    firstDims.widthPt !== DOCUMENT_LAYOUT.pageWidthPt ||
    firstDims.heightPt !== DOCUMENT_LAYOUT.pageHeightPt;
  const pageRuleOverride = isCustomPrintSize
    ? `\n    @page { size: ${firstDims.widthPt}pt ${firstDims.heightPt}pt; margin: 0; }`
    : '';

  const EXTRA_FONT_QUERY: Partial<Record<string, string>> = {
    Poppins: 'family=Poppins:wght@500;600;700',
    'Space Grotesk': 'family=Space+Grotesk:wght@500;700',
    Merriweather: 'family=Merriweather:wght@400;700',
    'Libre Baskerville': 'family=Libre+Baskerville:wght@400;700',
    Lora: 'family=Lora:wght@400;600;700',
    'IBM Plex Sans': 'family=IBM+Plex+Sans:wght@400;500;600;700',
    'IBM Plex Mono': 'family=IBM+Plex+Mono:wght@400;600',
    'Work Sans': 'family=Work+Sans:wght@400;500;600;700',
    'Source Sans 3': 'family=Source+Sans+3:wght@400;600;700',
    Nunito: 'family=Nunito:wght@400;600;700',
  };
  const extraFontQueries = Array.from(
    new Set(
      [pack.theme.headingFont, pack.theme.bodyFont]
        .map((f) => EXTRA_FONT_QUERY[f])
        .filter((q): q is string => Boolean(q)),
    ),
  );
  const extraFontsParam = extraFontQueries.length > 0 ? `&${extraFontQueries.join('&')}` : '';

  const html = `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>${esc(pack.theme.companyName)} — ${esc(pack.name)}</title>
  <link rel="preconnect" href="https://fonts.googleapis.com" />
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
  <link href="https://fonts.googleapis.com/css2?family=Cormorant+Garamond:wght@500;600;700&family=DM+Sans:wght@400;500;600;700&family=Inter:wght@400;500;600;700&family=Lato:wght@400;700&family=Montserrat:wght@500;600;700;800&family=Playfair+Display:wght@500;600;700&family=Plus+Jakarta+Sans:wght@500;600;700;800${extraFontsParam}&display=swap" rel="stylesheet" />
  <style>
${PRINT_HTML_STYLES}${pageRuleOverride}
  </style>
</head>
<body>
  <div class="ff-toolbar">
    <div class="ff-toolbar-meta">
      <strong>${esc(pack.theme.companyName)}</strong> · ${esc(pack.name)} (${sheets.length} ${esc(firstDims.label)} ${sheets.length === 1 ? 'Page' : 'Pages'})
    </div>
    <div class="ff-toolbar-actions">
      <button type="button" class="ff-btn-secondary" id="ffSaveDataBtn">Save Data (JSON)</button>
      <button type="button" class="ff-btn-secondary" id="ffLoadDataBtn">Load Data</button>
      <input type="file" id="ffLoadDataInput" accept="application/json,.json" style="display:none" />
      <button type="button" class="ff-btn-secondary" id="ffClearBtn">Clear</button>
      <button type="button" class="ff-btn-primary" onclick="window.print()">Print / Save PDF</button>
    </div>
  </div>
  <div class="ff-stack">
    ${pagesHtml}
  </div>
  <script>
${PRINT_HTML_SCRIPT}
  </script>
</body>
</html>`;
  return html;
}

export async function exportHtml(pack: FormPack): Promise<void> {
  const [logoDataUrl, heroPhotoDataUrl] = await Promise.all([
    resolveImageDataUrl(pack.theme.logoDataUrl),
    resolveImageDataUrl(pack.theme.heroPhotoDataUrl),
  ]);
  const portablePack: FormPack =
    logoDataUrl === pack.theme.logoDataUrl && heroPhotoDataUrl === pack.theme.heroPhotoDataUrl
      ? pack
      : {
          ...pack,
          theme: {
            ...pack.theme,
            logoDataUrl,
            heroPhotoDataUrl,
          },
        };
  const html = buildHtml(portablePack);
  const blob = new Blob([html], { type: 'text/html;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = `${slugify(pack.theme.companyName)}-${slugify(pack.name)}.html`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

// Backwards-compatible alias
export const exportFormPackHtml = exportHtml;
