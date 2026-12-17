import {
  resolvePageTheme,
  type BrandTheme,
  type FormBlock,
  type FormPack,
  type FormPage,
  type SectionCard,
} from '../../types/formPack';

function esc(raw: string): string {
  return raw
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function slugify(value: string): string {
  return (
    value
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-+|-+$/g, '') || 'form-pack'
  );
}

function sanitizeImageDataUrl(url?: string): string | null {
  if (!url) return null;
  return url.startsWith('data:image/') ? url : null;
}

function detectTableColumnRole(
  header: string,
): 'qty' | 'rate' | 'amount' | '' {
  const h = header.toLowerCase().trim();
  if (/\b(qty|quantity|hrs|hours|units)\b/.test(h)) return 'qty';
  if (/\b(rate|unit\s*price|unit\s*cost|price|cost\/hr)\b/.test(h)) return 'rate';
  if (/\b(amount|line\s*total|ext|extended|total|subtotal|fee|cost)\b/.test(h))
    return 'amount';
  return '';
}

function detectTotalsRowRole(
  label: string,
  highlight?: boolean,
): 'subtotal' | 'tax' | 'discount' | 'deposit' | 'grand_total' | 'other' {
  const l = label.toLowerCase().trim();
  if (/\bsub\s*-?\s*total\b/.test(l)) return 'subtotal';
  if (/\b(tax|vat|gst|hst)\b/.test(l)) return 'tax';
  if (/\b(discount|credit|promo|deduction)\b/.test(l)) return 'discount';
  if (/\b(deposit|retainer|paid|advance)\b/.test(l)) return 'deposit';
  if (
    highlight ||
    /\b(grand\s*total|total\s*due|balance\s*due|total\s*estimate|total\s*amount|total)\b/.test(
      l,
    )
  ) {
    return 'grand_total';
  }
  return 'other';
}

function renderLogoMarkup(theme: BrandTheme, onDark: boolean): string {
  const safeLogo = sanitizeImageDataUrl(theme.logoDataUrl);
  if (safeLogo) {
    return `<img class="ff-logo-img" src="${esc(safeLogo)}" alt="${esc(theme.companyName)} logo" />`;
  }
  const bg = onDark
    ? 'rgba(255,255,255,0.08)'
    : esc(theme.palette.cardHeaderBg);
  const accent = esc(theme.palette.accent);
  const dot = onDark ? accent : '#FFFFFF';
  return `<div class="ff-logo-fallback" style="background:${bg};border-color:${accent};">
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path d="M12 3L21 12L12 21L3 12L12 3Z" stroke="${accent}" stroke-width="2" />
      <circle cx="12" cy="12" r="2.4" fill="${dot}" />
    </svg>
  </div>`;
}

function renderHeaderHtml(formPage: FormPage, theme: BrandTheme): string {
  const safeHero =
    formPage.showHeroPhoto !== false
      ? sanitizeImageDataUrl(theme.heroPhotoDataUrl)
      : null;

  if (formPage.headerStyle === 'photo_hero_split') {
    const darkBase =
      theme.mode === 'dark' ? '#0C1318' : theme.palette.cardHeaderBg;
    const heroRightStyle = safeHero
      ? `background-image: linear-gradient(90deg, ${esc(darkBase)} 0%, ${esc(darkBase)}E8 24%, ${esc(darkBase)}55 62%, ${esc(darkBase)}22 100%), url('${esc(safeHero)}'); background-size: cover; background-position: center;`
      : `background-image: linear-gradient(90deg, ${esc(darkBase)} 0%, ${esc(darkBase)}F0 30%, rgba(16,36,50,0.65) 100%), radial-gradient(circle at 78% 44%, ${esc(theme.palette.accent)}55 0%, transparent 58%);`;

    return `<header class="ff-header ff-header-hero" style="background:${esc(darkBase)};">
      <div class="ff-hero-photo-layer" style="${heroRightStyle}"></div>
      <div class="ff-hero-content">
        <div class="ff-hero-top">
          ${renderLogoMarkup(theme, true)}
          <div class="ff-hero-brand">
            <div class="ff-brand-name is-on-dark">${esc(theme.companyName)}</div>
            <div class="ff-brand-tagline">${esc(theme.tagline)}</div>
          </div>
        </div>
        ${theme.contactLine ? `<div class="ff-hero-contact">${esc(theme.contactLine)}</div>` : ''}
        <div class="ff-hero-title-row">
          <h1 class="ff-page-title is-on-dark">${esc(formPage.title)}</h1>
          ${formPage.subtitle ? `<span class="ff-hero-subtitle">${esc(formPage.subtitle)}</span>` : ''}
        </div>
      </div>
      <div class="ff-accent-rule"></div>
    </header>`;
  }

  if (formPage.headerStyle === 'dark_emblem_hero') {
    const darkBg =
      theme.mode === 'dark' ? '#0B1217' : theme.palette.cardHeaderBg;
    return `<header class="ff-header ff-header-emblem" style="background:${esc(darkBg)};">
      <div class="ff-emblem-glow"></div>
      <div class="ff-emblem-top-rule"></div>
      <div class="ff-emblem-inner">
        ${renderLogoMarkup(theme, true)}
        <div class="ff-emblem-company">${esc(theme.companyName)}</div>
        <h1 class="ff-page-title is-on-dark is-centered">${esc(formPage.title)}</h1>
        <div class="ff-emblem-sub">${esc(formPage.subtitle || theme.contactLine)}</div>
      </div>
    </header>`;
  }

  if (formPage.headerStyle === 'compact_banner') {
    return `<header class="ff-header ff-header-compact">
      <div class="ff-compact-left">
        ${renderLogoMarkup(theme, true)}
        <div>
          <div class="ff-brand-name is-compact">${esc(theme.companyName)}</div>
          <div class="ff-brand-tagline">${esc(theme.tagline)}</div>
        </div>
      </div>
      <div class="ff-compact-right">
        <h1 class="ff-page-title is-compact">${esc(formPage.title)}</h1>
        ${formPage.subtitle ? `<div class="ff-compact-sub">${esc(formPage.subtitle)}</div>` : ''}
      </div>
      <div class="ff-accent-rule"></div>
    </header>`;
  }

  if (formPage.headerStyle === 'ribbon_title_bar') {
    return `<header class="ff-header ff-header-ribbon">
      <div class="ff-ribbon-left">
        ${renderLogoMarkup(theme, true)}
        <div>
          <h1 class="ff-page-title is-compact">${esc(formPage.title)}</h1>
          <div class="ff-brand-tagline">${esc(formPage.subtitle || `${theme.companyName} · ${theme.tagline}`)}</div>
        </div>
      </div>
      <div class="ff-ribbon-slant"></div>
      <div class="ff-ribbon-right">
        <div class="ff-ribbon-company">${esc(theme.companyName)}</div>
        ${theme.contactLine ? `<div class="ff-ribbon-contact">${esc(theme.contactLine.split('|')[0]?.trim() ?? theme.contactLine)}</div>` : ''}
      </div>
    </header>`;
  }

  // logo_split_header
  return `<header class="ff-header ff-header-split">
    <div class="ff-split-brand">
      ${renderLogoMarkup(theme, theme.mode === 'dark')}
      <div class="ff-split-brand-text">
        <div class="ff-brand-name">${esc(theme.companyName)}</div>
        <div class="ff-brand-tagline">${esc(theme.tagline)}</div>
        ${theme.contactLine ? `<div class="ff-split-contact">${esc(theme.contactLine)}</div>` : ''}
      </div>
    </div>
    <div class="ff-split-divider"></div>
    <div class="ff-split-title-wrap">
      <h1 class="ff-page-title">${esc(formPage.title)}</h1>
      ${formPage.subtitle ? `<div class="ff-split-subtitle">${esc(formPage.subtitle)}</div>` : ''}
    </div>
  </header>`;
}

function renderDiagonalRibbonsHtml(theme: BrandTheme): string {
  if (theme.cornerAccent !== 'diagonal_ribbons') return '';
  return `<svg class="ff-corner-ribbon-top" viewBox="0 0 180 96" preserveAspectRatio="none" aria-hidden="true">
    <polygon points="18,0 180,0 180,82" fill="${esc(theme.palette.cardHeaderBg)}" />
    <polygon points="0,0 14,0 180,84 180,96" fill="${esc(theme.palette.accent)}" />
    <polygon points="74,0 180,0 180,52" fill="${esc(theme.palette.accent)}" fill-opacity="0.24" />
  </svg>`;
}

function renderBlockHtml(
  block: FormBlock,
  theme: BrandTheme,
  prefix: string,
): string {
  const inputClass =
    theme.inputStyle === 'underline'
      ? 'ff-input is-underline'
      : theme.inputStyle === 'bordered_cell'
        ? 'ff-input is-bordered'
        : 'ff-input is-shaded';

  switch (block.type) {
    case 'field_grid':
      return `<div class="ff-field-grid cols-${block.columns}">
        ${block.fields
          .map((f, idx) => {
            const inputType =
              f.type === 'phone'
                ? 'tel'
                : f.type === 'date'
                  ? 'text'
                  : f.type;
            const placeholder =
              f.type === 'date'
                ? 'MM / DD / YYYY'
                : f.type === 'phone'
                  ? '(555) 000-0000'
                  : '';
            const fieldId = `${prefix}_fg_${idx}_${esc(f.name)}`;
            return f.inlineLabel
              ? `<label class="ff-field-inline" for="${fieldId}">
                  <span>${esc(f.label)}:</span>
                  <input id="${fieldId}" name="${fieldId}" class="${inputClass}" type="${inputType}" placeholder="${placeholder}" />
                </label>`
              : `<label class="ff-field-stack" for="${fieldId}">
                  <span>${esc(f.label)}</span>
                  <input id="${fieldId}" name="${fieldId}" class="${inputClass}" type="${inputType}" placeholder="${placeholder}" />
                </label>`;
          })
          .join('')}
      </div>`;

    case 'checkbox_group':
      return `<div class="ff-cb-wrap">
        ${block.prompt ? `<p class="ff-cb-prompt">${esc(block.prompt)}</p>` : ''}
        <div class="ff-cb-group layout-${block.layout}">
          ${block.options
            .map(
              (o, idx) => `<label class="ff-cb-item">
                <input type="checkbox" class="ff-checkbox" name="${prefix}_cb_${idx}" />
                <span>${esc(o.label)}</span>
                ${
                  o.hasFillLine
                    ? `<input type="text" class="ff-input is-underline ff-cb-fill" name="${prefix}_cb_${idx}_other" aria-label="${esc(o.label)} details" />`
                    : ''
                }
              </label>`,
            )
            .join('')}
        </div>
      </div>`;

    case 'matrix_checklist':
      return `<table class="ff-matrix">
        <thead>
          <tr>
            <th class="is-left">Checklist / Inspection Item</th>
            ${block.columns.map((c) => `<th class="is-center">${esc(c)}</th>`).join('')}
          </tr>
        </thead>
        <tbody>
          ${block.items
            .map(
              (item, rIdx) => `<tr>
                <td>${esc(item)}</td>
                ${block.columns
                  .map(
                    (_col, cIdx) => `<td class="is-center">
                      <input type="checkbox" class="ff-checkbox" name="${prefix}_mx_r${rIdx}_c${cIdx}" />
                    </td>`,
                  )
                  .join('')}
              </tr>`,
            )
            .join('')}
        </tbody>
      </table>`;

    case 'fillable_table': {
      const colRoles = block.columns.map((c) => detectTableColumnRole(c.header));
      return `<table class="ff-table" data-ff-table="1">
        <thead>
          <tr>
            ${block.columns
              .map(
                (col) =>
                  `<th style="width:${col.widthPct}%;text-align:${col.align ?? 'left'};">${esc(col.header)}</th>`,
              )
              .join('')}
          </tr>
        </thead>
        <tbody>
          ${Array.from({ length: block.rowCount })
            .map((_, rIdx) => {
              return `<tr data-ff-row="${rIdx}">
                ${block.columns
                  .map((col, cIdx) => {
                    const pre = col.prefilledValues?.[rIdx]?.trim() ?? '';
                    const align = col.align ?? 'left';
                    const role = colRoles[cIdx];
                    if (pre) {
                      return `<td style="text-align:${align};"><span class="ff-prefilled">${esc(pre)}</span></td>`;
                    }
                    return `<td>
                      <input
                        type="text"
                        class="ff-table-input"
                        style="text-align:${align};"
                        name="${prefix}_tbl_r${rIdx}_c${cIdx}"
                        ${role ? `data-ff-role="${role}"` : ''}
                      />
                    </td>`;
                  })
                  .join('')}
              </tr>`;
            })
            .join('')}
        </tbody>
      </table>`;
    }

    case 'totals_stack':
      return `<div class="ff-totals" data-ff-totals="1">
        ${block.rows
          .map((row, idx) => {
            const role = detectTotalsRowRole(row.label, row.highlight);
            return `<label class="ff-total-row ${row.highlight ? 'is-highlight' : ''}">
              <span>${esc(row.label)}</span>
              <input
                type="text"
                class="ff-total-input"
                name="${prefix}_tot_${idx}_${esc(row.fieldName)}"
                data-ff-total-role="${role}"
                placeholder="${role === 'tax' ? '0.00 or 8%' : '$0.00'}"
              />
            </label>`;
          })
          .join('')}
      </div>`;

    case 'ruled_notes':
      return `<textarea
        class="ff-notes ${block.mode === 'lined' ? 'is-lined' : ''}"
        rows="${block.lineCount}"
        name="${prefix}_notes_${esc(block.fieldName)}"
        placeholder="Enter notes..."
      ></textarea>`;

    case 'numbered_clauses':
      return `<div class="ff-clauses">
        ${block.introText ? `<p class="ff-clauses-intro">${esc(block.introText)}</p>` : ''}
        ${block.items
          .map(
            (item, idx) => `<div class="ff-clause-item">
              ${
                item.includeCheckbox
                  ? `<input type="checkbox" class="ff-checkbox ff-clause-cb" name="${prefix}_cl_${idx}" />`
                  : ''
              }
              <span class="ff-badge is-${block.badgeStyle}">${esc(item.number)}</span>
              <div class="ff-clause-copy">
                <div class="ff-clause-title">${esc(item.title)}</div>
                <div class="ff-clause-body">${esc(item.body)}</div>
              </div>
            </div>`,
          )
          .join('')}
      </div>`;

    case 'signature_row':
      return `<div class="ff-sigs" style="grid-template-columns:repeat(${Math.max(1, block.signers.length)},minmax(0,1fr));">
        ${block.signers
          .map(
            (signer, idx) => `<div class="ff-sig-pair">
              <label class="ff-sig-field">
                <input type="text" class="ff-sig-input" name="${prefix}_sig_${idx}" />
                <span>${esc(signer.label)}</span>
              </label>
              ${
                signer.includeDate
                  ? `<label class="ff-sig-date">
                      <input type="text" class="ff-sig-input is-date" name="${prefix}_sig_${idx}_date" placeholder="MM/DD/YY" />
                      <span>Date</span>
                    </label>`
                  : ''
              }
            </div>`,
          )
          .join('')}
      </div>`;
  }
}

function renderCardHtml(
  card: SectionCard,
  theme: BrandTheme,
  prefix: string,
): string {
  const titleMarkup = card.title
    ? `<div class="ff-card-head is-${card.variant}">${esc(card.title)}</div>`
    : '';
  const blocksMarkup = card.blocks
    .map((block, bIdx) => renderBlockHtml(block, theme, `${prefix}_b${bIdx}`))
    .join('');

  return `<section class="ff-card is-${card.variant}">
    ${titleMarkup}
    <div class="ff-card-body">${blocksMarkup}</div>
  </section>`;
}

function renderPageHtml(
  formPage: FormPage,
  pageIdx: number,
  totalPages: number,
  packTheme: BrandTheme,
): string {
  const theme = resolvePageTheme(packTheme, formPage);
  const styleVars = [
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
      ? [`--block-radius:${+(theme.blockRadius * 0.75).toFixed(2)}px`]
      : []),
    ...(typeof theme.inputRadius === 'number'
      ? [`--input-radius:${+(theme.inputRadius * 0.75).toFixed(2)}px`]
      : []),
  ].join(';');

  const rowsMarkup = formPage.rows
    .map(
      (row, rIdx) => `<div class="ff-grid-row">
        ${row.columns
          .map(
            (col, cIdx) => `<div class="ff-grid-col" style="grid-column:span ${col.colSpan} / span ${col.colSpan};">
              ${col.cards
                .map((card, kIdx) =>
                  renderCardHtml(
                    card,
                    theme,
                    `p${pageIdx}_r${rIdx}_c${cIdx}_k${kIdx}`,
                  ),
                )
                .join('')}
            </div>`,
          )
          .join('')}
      </div>`,
    )
    .join('');

  const footerClass =
    formPage.footerStyle === 'diagonal_wave' ||
    theme.cornerAccent === 'diagonal_ribbons'
      ? 'is-wave'
      : formPage.footerStyle === 'motif_divider'
        ? 'is-motif'
        : theme.cornerAccent === 'bottom_bar'
          ? 'is-bar'
          : '';

  const footerMarkup =
    formPage.footerStyle === 'none'
      ? ''
      : `<footer class="ff-footer ${footerClass}">
          <span>${esc(theme.companyName)} &nbsp;|&nbsp; ${esc(theme.tagline)}</span>
          <span class="ff-page-num">Page ${pageIdx + 1} of ${totalPages}</span>
        </footer>`;

  return `<article class="ff-sheet ${theme.mode === 'dark' ? 'is-dark' : ''}" data-ff-page="${pageIdx}" style="${styleVars}">
    ${renderDiagonalRibbonsHtml(theme)}
    ${renderHeaderHtml(formPage, theme)}
    <main class="ff-body">${rowsMarkup}</main>
    ${footerMarkup}
  </article>`;
}

/** Builds the standalone print-ready HTML document (no DOM download). */
export function buildHtml(pack: FormPack): string {
  const pagesHtml = pack.pages
    .map((page, idx) =>
      renderPageHtml(page, idx, pack.pages.length, pack.theme),
    )
    .join('\n');

  const html = `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>${esc(pack.theme.companyName)} — ${esc(pack.name)}</title>
  <link rel="preconnect" href="https://fonts.googleapis.com" />
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
  <link href="https://fonts.googleapis.com/css2?family=Cormorant+Garamond:wght@500;600;700&family=DM+Sans:wght@400;500;600;700&family=Inter:wght@400;500;600;700&family=Lato:wght@400;700&family=Montserrat:wght@500;600;700;800&family=Playfair+Display:wght@500;600;700&family=Plus+Jakarta+Sans:wght@500;600;700;800&display=swap" rel="stylesheet" />
  <style>
    @page {
      size: 8.5in 11in;
      margin: 0;
    }
    *, *::before, *::after {
      box-sizing: border-box;
    }
    html, body {
      margin: 0;
      padding: 0;
      -webkit-print-color-adjust: exact !important;
      print-color-adjust: exact !important;
      color-adjust: exact !important;
    }
    body {
      background: #dfe5ea;
      font-family: 'Inter', -apple-system, BlinkMacSystemFont, sans-serif;
      padding: 28px 16px 88px;
      color: #0f172a;
    }

    /* Sheet Container (exact 8.5in x 11in) */
    .ff-sheet {
      position: relative;
      width: 8.5in;
      min-height: 11in;
      margin: 0 auto 28px;
      background: var(--page-bg);
      color: var(--primary-text);
      font-family: var(--font-body);
      box-shadow: 0 18px 46px rgba(15, 23, 42, 0.16);
      display: flex;
      flex-direction: column;
      overflow: hidden;
      page-break-after: always;
      break-after: page;
    }
    .ff-sheet:last-of-type {
      page-break-after: auto;
      break-after: auto;
    }

    /* Corner Diagonal Ribbons */
    .ff-corner-ribbon-top {
      position: absolute;
      top: 0;
      right: 0;
      width: 180px;
      height: 96px;
      pointer-events: none;
      z-index: 2;
    }

    /* Logo Helpers */
    .ff-logo-img {
      width: 44px;
      height: 44px;
      object-fit: contain;
      flex-shrink: 0;
      display: block;
    }
    .ff-logo-fallback {
      width: 40px;
      height: 40px;
      border-radius: 8px;
      border: 1.5px solid var(--accent);
      display: flex;
      align-items: center;
      justify-content: center;
      flex-shrink: 0;
    }

    /* Headers */
    .ff-header {
      position: relative;
      z-index: 3;
      flex-shrink: 0;
    }
    .ff-accent-rule {
      height: 3.5px;
      width: 100%;
      background: var(--accent);
    }
    .ff-brand-name {
      font-family: var(--font-heading);
      font-weight: 800;
      font-size: 13pt;
      letter-spacing: 0.04em;
      text-transform: uppercase;
      line-height: 1.1;
      color: var(--primary-text);
    }
    .ff-brand-name.is-on-dark {
      color: #ffffff;
    }
    .ff-brand-name.is-compact {
      color: var(--card-header-text);
      font-size: 10.5pt;
    }
    .ff-brand-tagline {
      font-size: 7.4pt;
      font-weight: 600;
      color: var(--accent);
      margin-top: 2px;
      letter-spacing: 0.03em;
    }
    .ff-page-title {
      margin: 0;
      font-family: var(--font-heading);
      font-weight: 800;
      font-size: 13.5pt;
      letter-spacing: 0.03em;
      text-transform: uppercase;
      line-height: 1.15;
      color: var(--primary-text);
    }
    .ff-page-title.is-on-dark {
      color: #ffffff;
    }
    .ff-page-title.is-compact {
      color: var(--card-header-text);
      font-size: 11.5pt;
    }
    .ff-page-title.is-centered {
      text-align: center;
      font-size: 15pt;
    }

    /* Header: Photo Hero Split */
    .ff-header-hero {
      position: relative;
      overflow: hidden;
      min-height: 104px;
    }
    .ff-hero-photo-layer {
      position: absolute;
      top: 0;
      right: 0;
      bottom: 3.5px;
      width: 64%;
      z-index: 1;
    }
    .ff-hero-content {
      position: relative;
      z-index: 2;
      padding: 16px 36px 13px;
    }
    .ff-hero-top {
      display: flex;
      align-items: center;
      gap: 11px;
    }
    .ff-hero-contact {
      margin-top: 6px;
      font-size: 7.1pt;
      color: rgba(255, 255, 255, 0.78);
    }
    .ff-hero-title-row {
      margin-top: 10px;
      display: flex;
      align-items: baseline;
      justify-content: space-between;
      gap: 12px;
    }
    .ff-hero-subtitle {
      font-size: 7.6pt;
      font-weight: 600;
      color: var(--accent);
      text-align: right;
    }

    /* Header: Dark Emblem Hero */
    .ff-header-emblem {
      position: relative;
      overflow: hidden;
      padding-bottom: 14px;
      border-bottom: 1.5px solid var(--accent);
    }
    .ff-emblem-top-rule {
      height: 3px;
      background: var(--accent);
    }
    .ff-emblem-glow {
      position: absolute;
      inset: 0;
      background: radial-gradient(circle at 50% 24%, color-mix(in srgb, var(--accent) 22%, transparent), transparent 62%);
      pointer-events: none;
    }
    .ff-emblem-inner {
      position: relative;
      z-index: 2;
      display: flex;
      flex-direction: column;
      align-items: center;
      padding: 10px 36px 0;
      gap: 4px;
    }
    .ff-emblem-inner .ff-logo-img {
      height: 28px;
      width: auto;
      max-width: 110px;
    }
    .ff-emblem-inner .ff-logo-fallback {
      width: 28px;
      height: 28px;
    }
    .ff-emblem-company {
      font-size: 7.2pt;
      font-weight: 700;
      letter-spacing: 0.14em;
      text-transform: uppercase;
      color: var(--accent);
    }
    .ff-emblem-sub {
      font-size: 7.5pt;
      color: rgba(255, 255, 255, 0.76);
    }

    /* Header: Logo Split */
    .ff-header-split {
      display: flex;
      align-items: center;
      gap: 18px;
      padding: 18px 36px 14px;
      border-bottom: 1px solid var(--border);
    }
    .ff-split-brand {
      display: flex;
      align-items: center;
      gap: 11px;
      width: 44%;
      flex-shrink: 0;
    }
    .ff-split-contact {
      margin-top: 3px;
      font-size: 6.7pt;
      color: var(--muted-text);
      line-height: 1.3;
    }
    .ff-split-divider {
      width: 2.5px;
      height: 44px;
      background: var(--accent);
      flex-shrink: 0;
    }
    .ff-split-title-wrap {
      flex: 1;
      padding-right: 76px;
    }
    .ff-split-subtitle {
      margin-top: 3px;
      font-size: 8pt;
      color: var(--muted-text);
    }

    /* Header: Compact Banner */
    .ff-header-compact {
      background: var(--card-header-bg);
      color: var(--card-header-text);
    }
    .ff-header-compact > div:not(.ff-accent-rule) {
      display: flex;
    }
    .ff-header-compact {
      display: grid;
      grid-template-columns: 1fr auto;
      align-items: center;
      padding: 13px 36px 12px;
      gap: 16px;
      border-bottom: 3px solid var(--accent);
    }
    .ff-header-compact .ff-accent-rule {
      display: none;
    }
    .ff-compact-left {
      display: flex;
      align-items: center;
      gap: 10px;
    }
    .ff-compact-left .ff-logo-img,
    .ff-compact-left .ff-logo-fallback {
      width: 32px;
      height: 32px;
    }
    .ff-compact-right {
      flex-direction: column;
      align-items: flex-end;
      text-align: right;
    }
    .ff-compact-sub {
      font-size: 7.2pt;
      opacity: 0.8;
      margin-top: 2px;
    }

    /* Header: Ribbon Title Bar */
    .ff-header-ribbon {
      display: flex;
      align-items: stretch;
      min-height: 64px;
      border-bottom: 1px solid var(--border);
    }
    .ff-ribbon-left {
      background: var(--card-header-bg);
      color: var(--card-header-text);
      padding: 12px 26px 12px 36px;
      display: flex;
      align-items: center;
      gap: 10px;
      width: 68%;
      clip-path: polygon(0 0, 100% 0, 94% 100%, 0 100%);
    }
    .ff-ribbon-left .ff-logo-img,
    .ff-ribbon-left .ff-logo-fallback {
      width: 30px;
      height: 30px;
    }
    .ff-ribbon-slant {
      width: 14px;
      margin-left: -18px;
      background: var(--accent);
      transform: skewX(-24deg);
    }
    .ff-ribbon-right {
      flex: 1;
      padding: 12px 36px 12px 12px;
      display: flex;
      flex-direction: column;
      justify-content: center;
      align-items: flex-end;
      text-align: right;
    }
    .ff-ribbon-company {
      font-family: var(--font-heading);
      font-weight: 700;
      font-size: 8.5pt;
      color: var(--primary-text);
    }
    .ff-ribbon-contact {
      font-size: 6.9pt;
      color: var(--muted-text);
      margin-top: 2px;
    }

    /* Body & 12-Column Grid */
    .ff-body {
      flex: 1;
      padding: 14px 36px 14px;
      display: flex;
      flex-direction: column;
      gap: 10px;
      position: relative;
      z-index: 2;
    }
    .ff-grid-row {
      display: grid;
      grid-template-columns: repeat(12, minmax(0, 1fr));
      gap: 11px;
      align-items: stretch;
    }
    .ff-grid-col {
      display: flex;
      flex-direction: column;
      gap: 9px;
      min-width: 0;
    }

    /* Section Cards */
    .ff-card {
      border-radius: var(--block-radius, 5px);
      overflow: hidden;
      display: flex;
      flex-direction: column;
    }
    .ff-card.is-header_bar_card,
    .ff-card.is-strip_bar {
      background: var(--card-bg);
      border: 1px solid var(--border);
    }
    .ff-card.is-tinted_callout {
      background: var(--card-bg);
      border: 1px solid var(--accent);
    }
    .ff-card.is-frameless {
      background: transparent;
      border: none;
    }
    .ff-card-head {
      font-family: var(--font-heading);
      font-weight: 700;
      font-size: 8pt;
      letter-spacing: 0.06em;
      text-transform: uppercase;
    }
    .ff-card-head.is-header_bar_card {
      background: var(--card-header-bg);
      color: var(--card-header-text);
      padding: 5.5px 10px;
      border-bottom: 1.5px solid var(--accent);
    }
    .ff-card-head.is-strip_bar {
      background: var(--accent);
      color: #0f161b;
      padding: 5px 10px;
    }
    .ff-card-head.is-tinted_callout {
      color: var(--primary-text);
      padding: 7px 10px 4px;
      border-bottom: 1px solid var(--accent);
    }
    .ff-card-head.is-frameless {
      color: var(--primary-text);
      padding: 2px 0 4px;
    }
    .ff-card-body {
      padding: 9px 10px;
      display: flex;
      flex-direction: column;
      gap: 8px;
    }
    .ff-card.is-frameless .ff-card-body {
      padding: 4px 0;
    }

    /* Inputs */
    .ff-field-grid {
      display: grid;
      gap: 7px 10px;
    }
    .ff-field-grid.cols-1 { grid-template-columns: 1fr; }
    .ff-field-grid.cols-2 { grid-template-columns: repeat(2, minmax(0, 1fr)); }
    .ff-field-grid.cols-4 { grid-template-columns: repeat(4, minmax(0, 1fr)); }
    .ff-field-stack {
      display: flex;
      flex-direction: column;
      gap: 2.5px;
      min-width: 0;
    }
    .ff-field-stack > span {
      font-size: 6.7pt;
      font-weight: 700;
      text-transform: uppercase;
      letter-spacing: 0.04em;
      color: var(--muted-text);
    }
    .ff-field-inline {
      display: flex;
      align-items: center;
      gap: 6px;
      min-width: 0;
    }
    .ff-field-inline > span {
      font-size: 7.4pt;
      font-weight: 700;
      color: var(--muted-text);
      white-space: nowrap;
    }
    .ff-input {
      width: 100%;
      height: 21px;
      font-family: var(--font-body);
      font-size: 8.3pt;
      color: var(--primary-text);
      padding: 0 6px;
      outline: none;
    }
    .ff-input.is-shaded {
      background: var(--input-fill);
      border: 1px solid var(--border);
      border-radius: var(--input-radius, 3px);
    }
    .ff-input.is-bordered {
      background: var(--page-bg);
      border: 1px solid var(--border);
      border-radius: var(--input-radius, 2px);
    }
    .ff-input.is-underline {
      background: transparent;
      border: none;
      border-bottom: 1px solid var(--border);
      border-radius: 0;
      padding: 0 2px;
    }
    .ff-input:focus {
      border-color: var(--accent);
    }

    /* Checkboxes */
    .ff-cb-prompt {
      margin: 0 0 5px;
      font-size: 7.6pt;
      font-weight: 700;
      color: var(--primary-text);
    }
    .ff-cb-group {
      display: grid;
      gap: 5px 10px;
    }
    .ff-cb-group.layout-inline {
      display: flex;
      flex-wrap: wrap;
      gap: 6px 14px;
    }
    .ff-cb-group.layout-grid_2 { grid-template-columns: repeat(2, minmax(0, 1fr)); }
    .ff-cb-group.layout-grid_4 { grid-template-columns: repeat(4, minmax(0, 1fr)); }
    .ff-cb-group.layout-vertical { grid-template-columns: 1fr; }
    .ff-cb-item {
      display: flex;
      align-items: center;
      gap: 5px;
      font-size: 7.6pt;
      color: var(--primary-text);
      cursor: pointer;
    }
    .ff-checkbox {
      width: 12px;
      height: 12px;
      margin: 0;
      accent-color: var(--accent);
      flex-shrink: 0;
      cursor: pointer;
    }
    .ff-cb-fill {
      width: 82px;
      height: 17px;
      font-size: 7.4pt;
      flex: 1;
      min-width: 56px;
    }

    /* Matrix Checklist */
    .ff-matrix {
      width: 100%;
      border-collapse: collapse;
      font-size: 7.6pt;
    }
    .ff-matrix th {
      padding: 4.5px 6px;
      background: var(--input-fill);
      border-bottom: 1px solid var(--border);
      font-size: 6.7pt;
      font-weight: 700;
      text-transform: uppercase;
      letter-spacing: 0.04em;
      color: var(--muted-text);
    }
    .ff-matrix td {
      padding: 4.5px 6px;
      border-bottom: 1px solid var(--border);
      color: var(--primary-text);
    }
    .ff-matrix .is-left { text-align: left; }
    .ff-matrix .is-center { text-align: center; width: 42px; }

    /* Fillable Table */
    .ff-table {
      width: 100%;
      border-collapse: collapse;
      font-size: 7.8pt;
      table-layout: fixed;
    }
    .ff-table th {
      background: var(--card-header-bg);
      color: var(--card-header-text);
      font-family: var(--font-heading);
      font-size: 6.8pt;
      font-weight: 700;
      text-transform: uppercase;
      letter-spacing: 0.04em;
      padding: 5px 6px;
      border: 1px solid var(--border);
    }
    .ff-sheet.is-dark .ff-table th {
      background: var(--input-fill);
      color: var(--accent);
    }
    .ff-table td {
      border: 1px solid var(--border);
      padding: 2px 4px;
      height: 22px;
      background: var(--page-bg);
    }
    .ff-table tbody tr:nth-child(even) td {
      background: var(--card-bg);
    }
    .ff-prefilled {
      display: block;
      padding: 2px 3px;
      font-weight: 600;
      font-size: 7.5pt;
      color: var(--primary-text);
    }
    .ff-table-input {
      width: 100%;
      height: 19px;
      border: none;
      background: transparent;
      color: var(--primary-text);
      font-family: var(--font-body);
      font-size: 7.8pt;
      padding: 0 3px;
      outline: none;
      font-variant-numeric: tabular-nums;
    }
    .ff-table-input:focus {
      background: var(--input-fill);
    }

    /* Totals Stack */
    .ff-totals {
      display: flex;
      flex-direction: column;
      gap: 5px;
    }
    .ff-total-row {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 10px;
      font-size: 7.8pt;
      font-weight: 600;
      color: var(--muted-text);
    }
    .ff-total-row.is-highlight {
      padding: 4px 7px;
      background: var(--input-fill);
      border: 1px solid var(--accent);
      border-radius: var(--input-radius, 3px);
      color: var(--primary-text);
      font-family: var(--font-heading);
      font-weight: 800;
      font-size: 8.3pt;
    }
    .ff-total-input {
      width: 122px;
      height: 21px;
      text-align: right;
      font-variant-numeric: tabular-nums;
      font-family: var(--font-body);
      font-size: 8.2pt;
      font-weight: 600;
      color: var(--primary-text);
      background: var(--input-fill);
      border: 1px solid var(--border);
      border-radius: var(--input-radius, 3px);
      padding: 0 6px;
      outline: none;
    }
    .ff-total-row.is-highlight .ff-total-input {
      border-color: var(--accent);
      font-weight: 800;
    }

    /* Ruled Notes */
    .ff-notes {
      width: 100%;
      background: var(--input-fill);
      border: 1px solid var(--border);
      border-radius: var(--input-radius, 3px);
      color: var(--primary-text);
      font-family: var(--font-body);
      font-size: 8.2pt;
      line-height: 20px;
      padding: 4px 8px;
      resize: none;
      outline: none;
    }
    .ff-notes.is-lined {
      background-image: repeating-linear-gradient(
        transparent,
        transparent 19px,
        var(--border) 20px
      );
      background-position: 0 4px;
    }

    /* Numbered Clauses */
    .ff-clauses {
      display: flex;
      flex-direction: column;
      gap: 7px;
    }
    .ff-clauses-intro {
      margin: 0;
      font-size: 7.8pt;
      font-weight: 600;
      line-height: 1.45;
      color: var(--primary-text);
    }
    .ff-clause-item {
      display: flex;
      align-items: flex-start;
      gap: 7px;
    }
    .ff-clause-cb {
      margin-top: 2px;
    }
    .ff-badge {
      flex-shrink: 0;
      font-family: var(--font-heading);
      font-weight: 700;
      font-size: 7.4pt;
    }
    .ff-badge.is-circle {
      width: 17px;
      height: 17px;
      border-radius: 999px;
      background: var(--card-header-bg);
      color: var(--card-header-text);
      display: inline-flex;
      align-items: center;
      justify-content: center;
    }
    .ff-badge.is-plain_number {
      color: var(--accent);
    }
    .ff-clause-title {
      font-family: var(--font-heading);
      font-weight: 700;
      font-size: 8pt;
      color: var(--primary-text);
    }
    .ff-clause-body {
      font-size: 7.4pt;
      color: var(--muted-text);
      line-height: 1.42;
      margin-top: 1.5px;
    }

    /* Signatures */
    .ff-sigs {
      display: grid;
      gap: 18px;
      padding-top: 4px;
    }
    .ff-sig-pair {
      display: flex;
      align-items: flex-start;
      gap: 10px;
      min-width: 0;
    }
    .ff-sig-field {
      flex: 1;
      min-width: 0;
      display: flex;
      flex-direction: column;
      gap: 3px;
      font-size: 7.3pt;
      line-height: 1.25;
      font-weight: 600;
      color: var(--muted-text);
    }
    .ff-sig-date {
      width: 88px;
      flex-shrink: 0;
      display: flex;
      flex-direction: column;
      gap: 3px;
      font-size: 7.3pt;
      line-height: 1.25;
      font-weight: 600;
      color: var(--muted-text);
    }
    .ff-sig-input {
      width: 100%;
      height: 24px;
      border: none;
      border-bottom: 1.2px solid var(--primary-text);
      background: transparent;
      color: var(--primary-text);
      font-family: var(--font-body);
      font-size: 9pt;
      padding: 0 3px;
      outline: none;
    }
    .ff-sig-input.is-date {
      text-align: center;
      font-size: 8pt;
    }

    /* Footer */
    .ff-footer {
      position: relative;
      z-index: 2;
      margin-top: auto;
      padding: 9px 36px 14px;
      border-top: 1px solid var(--border);
      display: flex;
      align-items: center;
      justify-content: space-between;
      font-size: 7pt;
      color: var(--muted-text);
    }
    .ff-page-num {
      font-weight: 700;
      color: var(--primary-text);
      font-variant-numeric: tabular-nums;
    }
    .ff-footer.is-wave::before {
      content: "";
      position: absolute;
      left: 0;
      bottom: 0;
      width: 146px;
      height: 9px;
      background: var(--accent);
      clip-path: polygon(0 0, 90% 0, 100% 100%, 0 100%);
    }
    .ff-footer.is-wave::after {
      content: "";
      position: absolute;
      right: 0;
      bottom: 0;
      width: 184px;
      height: 10px;
      background: var(--card-header-bg);
      clip-path: polygon(10% 0, 100% 0, 100% 100%, 0 100%);
    }
    .ff-footer.is-bar::before {
      content: "";
      position: absolute;
      left: 0;
      right: 26%;
      bottom: 0;
      height: 5px;
      background: var(--card-header-bg);
    }
    .ff-footer.is-bar::after {
      content: "";
      position: absolute;
      left: 74%;
      right: 0;
      bottom: 0;
      height: 5px;
      background: var(--accent);
    }
    .ff-footer.is-motif::before {
      content: "";
      position: absolute;
      top: -4px;
      left: 50%;
      width: 7px;
      height: 7px;
      background: var(--accent);
      transform: translateX(-50%) rotate(45deg);
    }

    /* Floating Print / Save PDF Toolbar (hidden in @media print) */
    .ff-floating-bar {
      position: fixed;
      right: 24px;
      bottom: 24px;
      z-index: 999;
      display: flex;
      align-items: center;
      gap: 8px;
      padding: 8px 10px;
      background: #0f172a;
      color: #ffffff;
      border-radius: 10px;
      box-shadow: 0 14px 36px rgba(15, 23, 42, 0.35);
      border: 1px solid rgba(255, 255, 255, 0.12);
    }
    .ff-floating-meta {
      padding: 0 8px;
      font-size: 12px;
      color: #cbd5e1;
      white-space: nowrap;
    }
    .ff-floating-meta strong {
      color: #ffffff;
    }
    .ff-btn-secondary {
      height: 34px;
      padding: 0 12px;
      border-radius: 7px;
      border: 1px solid rgba(255, 255, 255, 0.18);
      background: transparent;
      color: #e2e8f0;
      font-size: 12px;
      font-weight: 600;
      cursor: pointer;
    }
    .ff-btn-secondary:hover {
      background: rgba(255, 255, 255, 0.08);
    }
    .ff-btn-primary {
      height: 34px;
      padding: 0 15px;
      border-radius: 7px;
      border: none;
      background: #f2a922;
      color: #0f172a;
      font-size: 12px;
      font-weight: 700;
      cursor: pointer;
    }
    .ff-btn-primary:hover {
      filter: brightness(1.06);
    }

    @media print {
      body {
        background: transparent !important;
        padding: 0 !important;
      }
      .ff-floating-bar {
        display: none !important;
      }
      .ff-sheet {
        margin: 0 !important;
        box-shadow: none !important;
      }
    }
  </style>
</head>
<body>
${pagesHtml}

  <div class="ff-floating-bar" role="region" aria-label="Document export controls">
    <div class="ff-floating-meta">
      <strong>${esc(pack.theme.companyName)}</strong> &middot; ${pack.pages.length} ${pack.pages.length === 1 ? 'Page' : 'Pages'}
    </div>
    <button type="button" class="ff-btn-secondary" id="ffClearBtn">Clear Form</button>
    <button type="button" class="ff-btn-primary" onclick="window.print()">Print / Save PDF</button>
  </div>

  <script>
    (function () {
      function parseNum(val) {
        if (!val) return NaN;
        var cleaned = String(val).replace(/[^0-9.-]/g, '');
        if (!cleaned || cleaned === '-' || cleaned === '.') return NaN;
        return parseFloat(cleaned);
      }

      function formatCurrency(num) {
        if (!isFinite(num)) return '';
        return '$' + num.toLocaleString('en-US', {
          minimumFractionDigits: 2,
          maximumFractionDigits: 2
        });
      }

      function recalcSheet(sheet) {
        var tables = sheet.querySelectorAll('table[data-ff-table="1"]');
        var lineSum = 0;
        var hasAnyLineValue = false;

        tables.forEach(function (table) {
          var rows = table.querySelectorAll('tbody tr');
          rows.forEach(function (tr) {
            var qtyEl = tr.querySelector('input[data-ff-role="qty"]');
            var rateEl = tr.querySelector('input[data-ff-role="rate"]');
            var amtEl = tr.querySelector('input[data-ff-role="amount"]');

            if (qtyEl && rateEl && amtEl) {
              var q = parseNum(qtyEl.value);
              var r = parseNum(rateEl.value);
              if (!isNaN(q) && !isNaN(r)) {
                var lineVal = q * r;
                amtEl.value = formatCurrency(lineVal);
                amtEl.dataset.ffAuto = '1';
                lineSum += lineVal;
                hasAnyLineValue = true;
                return;
              } else if (amtEl.dataset.ffAuto === '1') {
                amtEl.value = '';
                delete amtEl.dataset.ffAuto;
              }
            }

            if (amtEl) {
              var manualAmt = parseNum(amtEl.value);
              if (!isNaN(manualAmt)) {
                lineSum += manualAmt;
                hasAnyLineValue = true;
              }
            }
          });
        });

        var totalsStacks = sheet.querySelectorAll('[data-ff-totals="1"]');
        totalsStacks.forEach(function (stack) {
          var subEl = stack.querySelector('input[data-ff-total-role="subtotal"]');
          var taxEl = stack.querySelector('input[data-ff-total-role="tax"]');
          var discEl = stack.querySelector('input[data-ff-total-role="discount"]');
          var depEl = stack.querySelector('input[data-ff-total-role="deposit"]');
          var grandEl = stack.querySelector('input[data-ff-total-role="grand_total"]');

          if (subEl && hasAnyLineValue) {
            subEl.value = formatCurrency(lineSum);
          }

          var base = subEl ? parseNum(subEl.value) : (hasAnyLineValue ? lineSum : NaN);
          if (isNaN(base)) return;

          var taxAmt = 0;
          if (taxEl && taxEl.value.trim()) {
            var rawTax = taxEl.value.trim();
            var tVal = parseNum(rawTax);
            if (!isNaN(tVal)) {
              taxAmt = rawTax.indexOf('%') !== -1 ? base * (tVal / 100) : tVal;
            }
          }

          var discAmt = discEl ? (parseNum(discEl.value) || 0) : 0;
          var depAmt = depEl ? (parseNum(depEl.value) || 0) : 0;

          if (grandEl) {
            var finalTotal = base + taxAmt - discAmt - depAmt;
            grandEl.value = formatCurrency(finalTotal);
          }
        });
      }

      document.querySelectorAll('.ff-sheet').forEach(function (sheet) {
        sheet.addEventListener('input', function (evt) {
          var target = evt.target;
          if (!target || target.tagName !== 'INPUT') return;
          if (target.dataset.ffRole === 'amount') {
            delete target.dataset.ffAuto;
          }
          if (
            target.dataset.ffRole ||
            (target.dataset.ffTotalRole && target.dataset.ffTotalRole !== 'grand_total')
          ) {
            recalcSheet(sheet);
          }
        });
      });

      var clearBtn = document.getElementById('ffClearBtn');
      if (clearBtn) {
        clearBtn.addEventListener('click', function () {
          document.querySelectorAll('input, textarea').forEach(function (el) {
            if (el.type === 'checkbox') {
              el.checked = false;
            } else {
              el.value = '';
              delete el.dataset.ffAuto;
            }
          });
        });
      }
    })();
  </script>
</body>
</html>`;
  return html;
}

export function exportHtml(pack: FormPack): void {
  const html = buildHtml(pack);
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
