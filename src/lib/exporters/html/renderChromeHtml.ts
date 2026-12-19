import type { BrandTheme, FormPage } from '../../../types/formPack';

export function esc(raw: string): string {
  return raw
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

export function slugify(value: string): string {
  return (
    value
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-+|-+$/g, '') || 'form-pack'
  );
}

export function sanitizeImageDataUrl(url?: string): string | null {
  if (!url) return null;
  return url.startsWith('data:image/') ? url : null;
}

export function detectTableColumnRole(
  header: string,
): 'qty' | 'rate' | 'amount' | '' {
  const h = header.toLowerCase().trim();
  if (/\b(qty|quantity|hrs|hours|units)\b/.test(h)) return 'qty';
  if (/\b(rate|unit\s*price|unit\s*cost|price|cost\/hr)\b/.test(h)) return 'rate';
  if (/\b(amount|line\s*total|ext|extended|total|subtotal|fee|cost)\b/.test(h))
    return 'amount';
  return '';
}

export function detectTotalsRowRole(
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

export function renderLogoMarkup(theme: BrandTheme, onDark: boolean): string {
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

export function renderHeaderHtml(formPage: FormPage, theme: BrandTheme): string {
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

export function renderDiagonalRibbonsHtml(theme: BrandTheme): string {
  if (theme.cornerAccent !== 'diagonal_ribbons') return '';
  return `<svg class="ff-corner-ribbon-top" viewBox="0 0 180 96" preserveAspectRatio="none" aria-hidden="true">
    <polygon points="18,0 180,0 180,82" fill="${esc(theme.palette.cardHeaderBg)}" />
    <polygon points="0,0 14,0 180,84 180,96" fill="${esc(theme.palette.accent)}" />
    <polygon points="74,0 180,0 180,52" fill="${esc(theme.palette.accent)}" fill-opacity="0.24" />
  </svg>`;
}

