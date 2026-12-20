import type { BrandTheme, FormPage } from '../../../types/formPack';
import {
  buildFooterChrome,
  buildHeaderChrome,
  chromeCss,
  chromeDisplayText,
  chromeTextBoxLeft,
  chromeTextTop,
  type ChromeColor,
  type ChromeHeroNode,
  type ChromeLayer,
  type ChromeLogoNode,
  type ChromeNode,
  type ChromeTextNode,
  TEXT_LINE_HEIGHT,
} from '../../layout/chromeLayout';
import { DOCUMENT_LAYOUT } from '../../layout/documentLayout';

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

export function detectTableColumnRole(header: string): 'qty' | 'rate' | 'amount' | '' {
  const h = header.toLowerCase().trim();
  if (/\b(qty|quantity|hrs|hours|units)\b/.test(h)) return 'qty';
  if (/\b(rate|unit\s*price|unit\s*cost|price|cost\/hr)\b/.test(h)) return 'rate';
  if (/\b(amount|line\s*total|ext|extended|total|subtotal|fee|cost)\b/.test(h)) return 'amount';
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
    /\b(grand\s*total|total\s*due|balance\s*due|total\s*estimate|total\s*amount|total)\b/.test(l)
  ) {
    return 'grand_total';
  }
  return 'other';
}

/* -------------------------------------------------------------------------- */
/*  Header & footer chrome (drawn from the shared layout spec)                */
/* -------------------------------------------------------------------------- */

const pt = (n: number): string => `${+n.toFixed(2)}pt`;

function emblemSvg(node: ChromeLogoNode): string {
  const { fill, stroke, dot } = node.emblem;
  const size = Math.min(node.w, node.h);
  const left = node.x + (node.w - size) / 2;
  const top = node.y + (node.h - size) / 2;
  return `<svg class="ff-cn" style="left:${pt(left)};top:${pt(top)};width:${pt(size)};height:${pt(size)};" viewBox="0 0 100 100" fill="none" aria-hidden="true">
      <rect x="2" y="2" width="96" height="96" rx="22" fill="${esc(chromeCss(fill))}" stroke="${esc(chromeCss(stroke))}" stroke-width="4" />
      <path d="M50 22L78 50L50 78L22 50Z" stroke="${esc(chromeCss(stroke))}" stroke-width="4.7" />
      <circle cx="50" cy="50" r="8" fill="${esc(chromeCss(dot))}" />
    </svg>`;
}

function fadeGradient(base: ChromeColor): string {
  const stop = (a: number): string => chromeCss({ hex: base.hex, a });
  return `linear-gradient(90deg, ${stop(1)} 0pt, ${stop(0.94)} 72pt, ${stop(0.45)} 153pt, ${stop(0.14)} 225pt, ${stop(0.14)} 100%)`;
}

function heroHtml(node: ChromeHeroNode, photo: string | null, layerHeight: number): string {
  const box = `left:${pt(node.x)};top:${pt(node.y)};width:${pt(node.w)};height:${pt(node.h)};`;
  const fade = node.fade ? fadeGradient(node.base) : null;

  if (photo) {
    const layers = [fade, `url('${esc(photo)}') center / cover no-repeat`].filter(Boolean);
    const opacity = node.opacity < 1 ? `opacity:${node.opacity};` : '';
    return `<div class="ff-cn" style="${box}${opacity}background:${layers.join(', ')};"></div>`;
  }
  if (!node.fallback) return '';

  const accent = (a: number): string => chromeCss({ hex: node.accent.hex, a });
  const glowX = DOCUMENT_LAYOUT.pageWidthPt - 110 - node.x;
  const glowY = layerHeight * 0.45;
  const layers = [
    fade,
    `radial-gradient(circle 130pt at ${pt(glowX)} ${pt(glowY)}, ${accent(0.35)} 0%, ${accent(0)} 100%)`,
    `linear-gradient(105deg, ${chromeCss(node.base)} 0%, ${accent(0.28)} 55%, #102432 100%)`,
  ].filter(Boolean);
  return `<div class="ff-cn" style="${box}background:${layers.join(', ')};"></div>`;
}

function textHtml(node: ChromeTextNode): string {
  const display = chromeDisplayText(node);
  if (!display.trim()) return '';
  const family = node.font === 'heading' ? 'var(--font-heading)' : 'var(--font-body)';
  const style = [
    `left:${pt(chromeTextBoxLeft(node))}`,
    `top:${pt(chromeTextTop(node))}`,
    `width:${pt(node.maxW)}`,
    `font-family:${family}`,
    `font-size:${pt(node.size)}`,
    `font-weight:${node.bold ? 700 : 400}`,
    `color:${chromeCss(node.color)}`,
    `text-align:${node.align}`,
    `line-height:${TEXT_LINE_HEIGHT}`,
  ].join(';');
  return `<span class="ff-ct" style="${style};">${esc(display)}</span>`;
}

function renderNodeHtml(
  node: ChromeNode,
  ctx: { logo: string | null; hero: string | null; height: number; companyName: string },
): string {
  switch (node.kind) {
    case 'rect':
      return `<div class="ff-cn" style="left:${pt(node.x)};top:${pt(node.y)};width:${pt(node.w)};height:${pt(node.h)};background:${chromeCss(node.fill)};"></div>`;
    case 'poly': {
      const points = node.points.map(([x, y]) => `${+x.toFixed(2)},${+y.toFixed(2)}`).join(' ');
      return `<svg class="ff-cn" style="left:0;top:0;width:${pt(DOCUMENT_LAYOUT.pageWidthPt)};height:${pt(ctx.height)};overflow:visible;" viewBox="0 0 ${DOCUMENT_LAYOUT.pageWidthPt} ${ctx.height}" aria-hidden="true"><polygon points="${points}" fill="${esc(chromeCss(node.fill))}" /></svg>`;
    }
    case 'glow': {
      const near = chromeCss(node.color);
      const far = chromeCss({ hex: node.color.hex, a: 0 });
      return `<div class="ff-cn" style="left:0;top:0;width:${pt(DOCUMENT_LAYOUT.pageWidthPt)};height:${pt(ctx.height)};background:radial-gradient(circle ${pt(node.r)} at ${pt(node.cx)} ${pt(node.cy)}, ${near} 0%, ${far} 100%);"></div>`;
    }
    case 'hero':
      return heroHtml(node, ctx.hero, ctx.height);
    case 'logo':
      return ctx.logo
        ? `<img class="ff-cn" src="${esc(ctx.logo)}" alt="${esc(ctx.companyName)} logo" style="left:${pt(node.x)};top:${pt(node.y)};width:${pt(node.w)};height:${pt(node.h)};object-fit:contain;" />`
        : emblemSvg(node);
    case 'text':
      return textHtml(node);
    default:
      return '';
  }
}

function renderLayerHtml(
  tag: 'header' | 'footer',
  className: string,
  layer: ChromeLayer,
  theme: BrandTheme,
  heroPhoto: string | null,
): string {
  const ctx = {
    logo: sanitizeImageDataUrl(theme.logoDataUrl),
    hero: heroPhoto,
    height: layer.height,
    companyName: theme.companyName,
  };
  const inner = layer.nodes.map((node) => renderNodeHtml(node, ctx)).join('\n      ');
  return `<${tag} class="ff-chrome ${className}" style="height:${pt(layer.height)};">
      ${inner}
    </${tag}>`;
}

export function renderHeaderHtml(formPage: FormPage, theme: BrandTheme): string {
  const hero = formPage.showHeroPhoto ? sanitizeImageDataUrl(theme.heroPhotoDataUrl) : null;
  return renderLayerHtml(
    'header',
    'ff-chrome-header',
    buildHeaderChrome(formPage, theme),
    theme,
    hero,
  );
}

export function renderFooterHtml(
  formPage: FormPage,
  theme: BrandTheme,
  pageIndex: number,
  totalPages: number,
): string {
  const layer = buildFooterChrome(formPage, theme, pageIndex, totalPages);
  if (!layer) return '';
  return renderLayerHtml('footer', 'ff-chrome-footer', layer, theme, null);
}

export function renderDiagonalRibbonsHtml(theme: BrandTheme): string {
  if (theme.cornerAccent !== 'diagonal_ribbons') return '';
  // Same geometry as the PDF page chrome (points, anchored to the top-right corner).
  return `<svg class="ff-corner-ribbon-top" viewBox="0 0 168 89" aria-hidden="true">
    <polygon points="18,0 168,0 168,74" fill="${esc(theme.palette.cardHeaderBg)}" />
    <polygon points="0,0 14,0 168,76 168,89" fill="${esc(theme.palette.accent)}" />
    <polygon points="66,0 168,0 168,48" fill="${esc(theme.palette.accent)}" fill-opacity="0.22" />
  </svg>`;
}
