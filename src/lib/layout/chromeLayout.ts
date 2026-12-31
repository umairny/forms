import {
  getPageDimensionsPt,
  getPageMarginXPt,
  type BrandTheme,
  type FormPage,
} from '../../types/formPack';
import { FOOTER_HEIGHT_PT, HEADER_HEIGHT_PT, assertNever } from './documentLayout';

/**
 * Single source of truth for page header and footer ("chrome") geometry.
 *
 * Every header and footer style is described once, as a list of primitives positioned in
 * US Letter points (1pt = 1/72in) relative to the top-left of its band. The Canvas editor,
 * the print HTML export, and the fillable PDF export all draw this same list, so the three
 * outputs agree by construction instead of by hand-tuned duplicates.
 */

export interface ChromeColor {
  hex: string;
  a: number;
}

export interface EmblemColors {
  fill: ChromeColor;
  stroke: ChromeColor;
  dot: ChromeColor;
}

export interface ChromeRectNode {
  kind: 'rect';
  x: number;
  y: number;
  w: number;
  h: number;
  fill: ChromeColor;
}

export interface ChromePolyNode {
  kind: 'poly';
  points: Array<[number, number]>;
  fill: ChromeColor;
}

export interface ChromeGlowNode {
  kind: 'glow';
  cx: number;
  cy: number;
  r: number;
  color: ChromeColor;
}

export interface ChromeHeroNode {
  kind: 'hero';
  x: number;
  y: number;
  w: number;
  h: number;
  /** Solid color the photo fades into on its left edge. */
  base: ChromeColor;
  accent: ChromeColor;
  /** Fade the left edge into `base` (photo hero split). */
  fade: boolean;
  /** Photo opacity (1 = opaque). */
  opacity: number;
  /** Paint an accent gradient when no photo is uploaded. */
  fallback: boolean;
}

export interface ChromeLogoNode {
  kind: 'logo';
  x: number;
  y: number;
  w: number;
  h: number;
  emblem: EmblemColors;
}

export interface ChromeTextNode {
  kind: 'text';
  /** Editable page field this text mirrors in the Canvas, if any. */
  id?: 'title' | 'subtitle';
  text: string;
  /** Shown when `text` is empty (and used as the input placeholder). */
  fallback?: string;
  /** Anchor x: box left (left), box right (right), or box center (center). */
  x: number;
  /** Baseline y in points from the top of the band. */
  baseline: number;
  size: number;
  font: 'heading' | 'body';
  bold: boolean;
  color: ChromeColor;
  align: 'left' | 'center' | 'right';
  /** Box width; longer text is truncated with an ellipsis. */
  maxW: number;
  upper?: boolean;
}

export type ChromeNode =
  | ChromeRectNode
  | ChromePolyNode
  | ChromeGlowNode
  | ChromeHeroNode
  | ChromeLogoNode
  | ChromeTextNode;

export interface ChromeLayer {
  width: number;
  height: number;
  nodes: ChromeNode[];
}

/** Baseline sits this fraction of the font size below the top of a 1.25 line-height box. */
export const TEXT_BASELINE_RATIO = 0.985;
export const TEXT_LINE_HEIGHT = 1.25;

const WHITE = '#FFFFFF';
const LIGHT_MUTED = '#D1DBE6';

const color = (hex: string, a = 1): ChromeColor => ({ hex, a });

export function chromeCss(c: ChromeColor): string {
  if (c.a >= 1) return c.hex;
  const full =
    c.hex.length === 4
      ? `#${c.hex[1]}${c.hex[1]}${c.hex[2]}${c.hex[2]}${c.hex[3]}${c.hex[3]}`
      : c.hex;
  const n = Number.parseInt(full.slice(1), 16);
  const r = (n >> 16) & 255;
  const g = (n >> 8) & 255;
  const b = n & 255;
  return `rgba(${r}, ${g}, ${b}, ${+c.a.toFixed(3)})`;
}

/** Text as displayed (fallback, uppercase) before truncation. */
export function chromeDisplayText(node: ChromeTextNode): string {
  const raw = node.text.trim() ? node.text : (node.fallback ?? '');
  return node.upper ? raw.toUpperCase() : raw;
}

/** Left edge of a text box for its alignment. */
export function chromeTextBoxLeft(node: ChromeTextNode): number {
  if (node.align === 'right') return node.x - node.maxW;
  if (node.align === 'center') return node.x - node.maxW / 2;
  return node.x;
}

/** Top of the line box whose baseline lands on `node.baseline`. */
export function chromeTextTop(node: ChromeTextNode): number {
  return node.baseline - node.size * TEXT_BASELINE_RATIO;
}

/** First contact segment ("(555) 000-0000  ·  hello@x.com" -> "(555) 000-0000"). */
export function firstContactSegment(contactLine: string): string {
  return contactLine.split(/[|·]/)[0]?.trim() || contactLine.trim();
}

/** Largest candidate size whose estimated width fits; otherwise the smallest. */
export function fitSize(text: string, maxW: number, sizes: readonly number[], em: number): number {
  for (const size of sizes) {
    if (text.length * em * size <= maxW) return size;
  }
  return sizes[sizes.length - 1] ?? 10;
}

const HEADING_UPPER_EM = 0.75;
const HEADING_MIXED_EM = 0.6;

function logoNode(
  theme: BrandTheme,
  x: number,
  y: number,
  w: number,
  h: number,
  onDark: boolean,
): ChromeLogoNode {
  const p = theme.palette;
  return {
    kind: 'logo',
    x,
    y,
    w,
    h,
    emblem: {
      fill: onDark ? color(p.accent, 0.16) : color(p.cardHeaderBg),
      stroke: color(p.accent),
      dot: onDark ? color(p.accent) : color(WHITE),
    },
  };
}

function rect(x: number, y: number, w: number, h: number, fill: ChromeColor): ChromeRectNode {
  return { kind: 'rect', x, y, w, h, fill };
}

/** Builds the header band for a page: height plus ordered paint primitives. */
export function buildHeaderChrome(page: FormPage, theme: BrandTheme): ChromeLayer {
  const PAGE_W = getPageDimensionsPt(page).widthPt;
  const MARGIN = getPageMarginXPt(page);
  const RIGHT = PAGE_W - MARGIN;
  const CENTER = PAGE_W / 2;
  const p = theme.palette;
  const height = HEADER_HEIGHT_PT[page.headerStyle];
  const accent = color(p.accent);
  const muted = color(p.mutedText);
  const primary = color(p.primaryText);
  const headerText = color(p.cardHeaderText);
  const white = color(WHITE);
  const lightMuted = color(LIGHT_MUTED);
  const company = theme.companyName;
  const tagline = theme.tagline;
  const contact = theme.contactLine;
  const title = page.title;
  const subtitle = page.subtitle ?? '';
  const ribbons = theme.cornerAccent === 'diagonal_ribbons';
  const nodes: ChromeNode[] = [];

  const titleNode = (
    o: Pick<ChromeTextNode, 'x' | 'baseline' | 'align' | 'maxW' | 'color' | 'upper'> & {
      sizes: readonly number[];
    },
  ): ChromeTextNode => ({
    kind: 'text',
    id: 'title',
    text: title,
    x: o.x,
    baseline: o.baseline,
    size: fitSize(title, o.maxW, o.sizes, o.upper ? HEADING_UPPER_EM : HEADING_MIXED_EM),
    font: 'heading',
    bold: true,
    color: o.color,
    align: o.align,
    maxW: o.maxW,
    upper: o.upper,
  });

  const subtitleNode = (
    o: Pick<ChromeTextNode, 'x' | 'baseline' | 'align' | 'maxW' | 'color' | 'size'> &
      Partial<Pick<ChromeTextNode, 'bold' | 'fallback'>>,
  ): ChromeTextNode => ({
    kind: 'text',
    id: 'subtitle',
    text: subtitle,
    fallback: o.fallback,
    x: o.x,
    baseline: o.baseline,
    size: o.size,
    font: 'body',
    bold: o.bold ?? false,
    color: o.color,
    align: o.align,
    maxW: o.maxW,
  });

  const textNode = (o: Omit<ChromeTextNode, 'kind' | 'id' | 'fallback'>): ChromeTextNode => ({
    kind: 'text',
    ...o,
  });

  switch (page.headerStyle) {
    case 'photo_hero_split': {
      const base = color(theme.mode === 'dark' ? '#0C1318' : p.cardHeaderBg);
      nodes.push(
        rect(0, 0, PAGE_W, height, base),
        {
          kind: 'hero',
          x: 215,
          y: 0,
          w: PAGE_W - 215,
          h: height - 3,
          base,
          accent,
          fade: true,
          opacity: 1,
          fallback: true,
        },
        rect(0, height - 3, PAGE_W, 3, accent),
        logoNode(theme, MARGIN, 17, 36, 36, true),
        textNode({
          text: company,
          x: MARGIN + 44,
          baseline: 30,
          size: fitSize(company, 250, [12.5, 10.5, 9], HEADING_UPPER_EM),
          font: 'heading',
          bold: true,
          color: white,
          align: 'left',
          maxW: 250,
          upper: true,
        }),
        textNode({
          text: tagline,
          x: MARGIN + 44,
          baseline: 43,
          size: 7.5,
          font: 'body',
          bold: false,
          color: accent,
          align: 'left',
          maxW: 250,
        }),
        textNode({
          text: contact,
          x: MARGIN,
          baseline: 64,
          size: 6.8,
          font: 'body',
          bold: false,
          color: lightMuted,
          align: 'left',
          maxW: 340,
        }),
        titleNode({
          x: MARGIN,
          baseline: 82,
          align: 'left',
          maxW: 296,
          color: white,
          upper: true,
          sizes: [13.5, 11.5, 10],
        }),
        subtitleNode({
          x: RIGHT,
          baseline: 81,
          align: 'right',
          maxW: 240,
          color: accent,
          size: 7.5,
          bold: true,
        }),
      );
      break;
    }

    case 'dark_emblem_hero': {
      const base = color(theme.mode === 'dark' ? '#0B1217' : p.cardHeaderBg);
      nodes.push(
        rect(0, 0, PAGE_W, height, base),
        {
          kind: 'hero',
          x: 0,
          y: 0,
          w: PAGE_W,
          h: height,
          base,
          accent,
          fade: false,
          opacity: 0.25,
          fallback: false,
        },
        { kind: 'glow', cx: CENTER, cy: 24, r: 190, color: color(p.accent, 0.2) },
        rect(0, 0, PAGE_W, 2.5, accent),
        rect(0, height - 1.5, PAGE_W, 1.5, accent),
        logoNode(theme, CENTER - 44, 9, 88, 24, true),
        textNode({
          text: company,
          x: CENTER,
          baseline: 44,
          size: 7.2,
          font: 'body',
          bold: true,
          color: accent,
          align: 'center',
          maxW: 480,
          upper: true,
        }),
        titleNode({
          x: CENTER,
          baseline: 62,
          align: 'center',
          maxW: 520,
          color: white,
          upper: true,
          sizes: [15, 13, 11],
        }),
        subtitleNode({
          x: CENTER,
          baseline: 74,
          align: 'center',
          maxW: 520,
          color: lightMuted,
          size: 7.4,
          fallback: contact,
        }),
      );
      break;
    }

    case 'compact_banner': {
      nodes.push(
        rect(0, 0, PAGE_W, height - 2.5, color(p.cardHeaderBg)),
        rect(0, height - 2.5, PAGE_W, 2.5, accent),
        logoNode(theme, MARGIN, 13, 30, 30, true),
        textNode({
          text: company,
          x: MARGIN + 38,
          baseline: 26,
          size: fitSize(company, 220, [10.5, 9, 8], HEADING_UPPER_EM),
          font: 'heading',
          bold: true,
          color: headerText,
          align: 'left',
          maxW: 220,
          upper: true,
        }),
        textNode({
          text: tagline,
          x: MARGIN + 38,
          baseline: 38,
          size: 7.2,
          font: 'body',
          bold: false,
          color: accent,
          align: 'left',
          maxW: 220,
        }),
        titleNode({
          x: RIGHT,
          baseline: 29,
          align: 'right',
          maxW: 290,
          color: headerText,
          upper: true,
          sizes: [12, 10.5, 9],
        }),
        subtitleNode({
          x: RIGHT,
          baseline: 42,
          align: 'right',
          maxW: 290,
          color: lightMuted,
          size: 7.2,
        }),
      );
      break;
    }

    case 'ribbon_title_bar': {
      nodes.push(
        {
          kind: 'poly',
          points: [
            [0, 0],
            [432, 0],
            [404, height - 1],
            [0, height - 1],
          ],
          fill: color(p.cardHeaderBg),
        },
        {
          kind: 'poly',
          points: [
            [438, 0],
            [452, 0],
            [424, height - 1],
            [410, height - 1],
          ],
          fill: accent,
        },
        rect(0, height - 0.75, PAGE_W, 0.75, color(p.border)),
        logoNode(theme, MARGIN, 13, 28, 28, true),
        titleNode({
          x: MARGIN + 36,
          baseline: 28,
          align: 'left',
          maxW: 330,
          color: headerText,
          upper: true,
          sizes: [12, 10.5, 9],
        }),
        subtitleNode({
          x: MARGIN + 36,
          baseline: 41,
          align: 'left',
          maxW: 330,
          color: accent,
          size: 7.2,
          fallback: `${company} · ${tagline}`,
        }),
        textNode({
          text: company,
          x: RIGHT,
          baseline: 28,
          size: 8,
          font: 'heading',
          bold: true,
          color: primary,
          align: 'right',
          maxW: 120,
        }),
        textNode({
          text: firstContactSegment(contact),
          x: RIGHT,
          baseline: 40,
          size: 6.8,
          font: 'body',
          bold: false,
          color: muted,
          align: 'right',
          maxW: 120,
        }),
      );
      break;
    }

    case 'logo_split_header': {
      const rightMaxW = ribbons ? 210 : 298;
      nodes.push(
        logoNode(theme, MARGIN, 16, 38, 38, theme.mode === 'dark'),
        textNode({
          text: company,
          x: MARGIN + 46,
          baseline: 29,
          size: fitSize(company, 176, [10.5, 8.8, 7.8], HEADING_UPPER_EM),
          font: 'heading',
          bold: true,
          color: primary,
          align: 'left',
          maxW: 176,
          upper: true,
        }),
        textNode({
          text: tagline,
          x: MARGIN + 46,
          baseline: 41,
          size: 7,
          font: 'body',
          bold: true,
          color: accent,
          align: 'left',
          maxW: 176,
        }),
        textNode({
          text: contact,
          x: MARGIN + 46,
          baseline: 52,
          size: 6.4,
          font: 'body',
          bold: false,
          color: muted,
          align: 'left',
          maxW: 176,
        }),
        rect(262, 16, 2.5, 42, accent),
        titleNode({
          x: 274,
          baseline: 31,
          align: 'left',
          maxW: rightMaxW,
          color: primary,
          upper: true,
          sizes: [13, 11, 9.5],
        }),
        subtitleNode({
          x: 274,
          baseline: 46,
          align: 'left',
          maxW: rightMaxW,
          color: muted,
          size: 7.8,
        }),
        rect(0, height - 0.8, PAGE_W, 0.8, color(p.border)),
      );
      break;
    }

    case 'minimal_line': {
      nodes.push(
        textNode({
          text: company,
          x: MARGIN,
          baseline: 18,
          size: 7.5,
          font: 'body',
          bold: true,
          color: accent,
          align: 'left',
          maxW: 300,
          upper: true,
        }),
        textNode({
          text: contact,
          x: RIGHT,
          baseline: 18,
          size: 6.8,
          font: 'body',
          bold: false,
          color: muted,
          align: 'right',
          maxW: 240,
        }),
        titleNode({
          x: MARGIN,
          baseline: 42,
          align: 'left',
          maxW: 340,
          color: primary,
          sizes: [17, 14, 11.5],
        }),
        subtitleNode({
          x: RIGHT,
          baseline: 42,
          align: 'right',
          maxW: 200,
          color: muted,
          size: 7.8,
        }),
        rect(MARGIN, height - 6, PAGE_W - MARGIN * 2, 2, accent),
      );
      break;
    }

    case 'centered_classic': {
      nodes.push(
        logoNode(theme, CENTER - 40, 9, 80, 26, theme.mode === 'dark'),
        textNode({
          text: company,
          x: CENTER,
          baseline: 47,
          size: 8.5,
          font: 'heading',
          bold: true,
          color: primary,
          align: 'center',
          maxW: 450,
          upper: true,
        }),
        titleNode({
          x: CENTER,
          baseline: 65,
          align: 'center',
          maxW: 520,
          color: primary,
          sizes: [17, 14, 11.5],
        }),
        subtitleNode({
          x: CENTER,
          baseline: 77,
          align: 'center',
          maxW: 520,
          color: muted,
          size: 7.8,
        }),
        rect(MARGIN, height - 5, PAGE_W - MARGIN * 2, 1.6, accent),
        rect(MARGIN, height - 2.2, PAGE_W - MARGIN * 2, 0.8, color(p.border)),
      );
      break;
    }

    case 'accent_block': {
      const blockW = 150;
      nodes.push(
        rect(0, 0, blockW, height, color(p.cardHeaderBg)),
        rect(blockW, 0, 3, height, accent),
        logoNode(theme, MARGIN, 12, 28, 28, true),
        textNode({
          text: company,
          x: MARGIN,
          baseline: 56,
          size: 7.2,
          font: 'heading',
          bold: true,
          color: headerText,
          align: 'left',
          maxW: blockW - MARGIN - 8,
          upper: true,
        }),
        titleNode({
          x: blockW + 22,
          baseline: 30,
          align: 'left',
          maxW: RIGHT - (blockW + 22),
          color: primary,
          upper: true,
          sizes: [14, 12, 10],
        }),
        subtitleNode({
          x: blockW + 22,
          baseline: 43,
          align: 'left',
          maxW: RIGHT - (blockW + 22),
          color: muted,
          size: 7.8,
        }),
        textNode({
          text: contact,
          x: blockW + 22,
          baseline: 57,
          size: 6.5,
          font: 'body',
          bold: false,
          color: muted,
          align: 'left',
          maxW: RIGHT - (blockW + 22),
        }),
        rect(blockW + 3, height - 0.8, PAGE_W - blockW - 3, 0.8, color(p.border)),
      );
      break;
    }

    default:
      return assertNever(page.headerStyle);
  }

  return { width: PAGE_W, height, nodes };
}

/** Builds the footer band, or `null` when the page has no footer. */
export function buildFooterChrome(
  page: FormPage,
  theme: BrandTheme,
  pageIndex: number,
  totalPages: number,
): ChromeLayer | null {
  if (page.footerStyle === 'none') return null;

  const PAGE_W = getPageDimensionsPt(page).widthPt;
  const MARGIN = getPageMarginXPt(page);
  const RIGHT = PAGE_W - MARGIN;
  const CENTER = PAGE_W / 2;
  const p = theme.palette;
  const height = FOOTER_HEIGHT_PT;
  const accent = color(p.accent);
  const muted = color(p.mutedText);
  const primary = color(p.primaryText);
  const pageLabel = `Page ${pageIndex + 1} of ${totalPages}`;
  const brand = `${theme.companyName}  |  ${theme.tagline}`;
  const ribbons = theme.cornerAccent === 'diagonal_ribbons';
  const baseline = 14;
  const nodes: ChromeNode[] = [];

  const rule = (): ChromeRectNode => rect(MARGIN, 0, PAGE_W - MARGIN * 2, 0.6, color(p.border));
  const brandLeft = (): ChromeTextNode => ({
    kind: 'text',
    text: brand,
    x: MARGIN,
    baseline,
    size: 6.8,
    font: 'body',
    bold: false,
    color: muted,
    align: 'left',
    maxW: 380,
  });
  const pageRight = (colorValue: ChromeColor, baselineValue = baseline): ChromeTextNode => ({
    kind: 'text',
    text: pageLabel,
    x: RIGHT,
    baseline: baselineValue,
    size: 6.8,
    font: 'body',
    bold: true,
    color: colorValue,
    align: 'right',
    maxW: 120,
  });
  const waves = (): ChromeNode[] => [
    {
      kind: 'poly',
      points: [
        [0, height - 9],
        [131, height - 9],
        [146, height],
        [0, height],
      ],
      fill: accent,
    },
    {
      kind: 'poly',
      points: [
        [PAGE_W - 184 + 18.4, height - 10],
        [PAGE_W, height - 10],
        [PAGE_W, height],
        [PAGE_W - 184, height],
      ],
      fill: color(p.cardHeaderBg),
    },
  ];

  switch (page.footerStyle) {
    case 'motif_divider': {
      nodes.push(rule());
      if (ribbons) {
        nodes.push(...waves());
      } else {
        nodes.push({
          kind: 'poly',
          points: [
            [CENTER, -3.5],
            [CENTER + 3.5, 0],
            [CENTER, 3.5],
            [CENTER - 3.5, 0],
          ],
          fill: accent,
        });
      }
      nodes.push(brandLeft(), pageRight(primary));
      break;
    }
    case 'diagonal_wave': {
      nodes.push(rule(), ...waves(), brandLeft(), pageRight(primary));
      break;
    }
    case 'simple_line': {
      nodes.push(rule(), brandLeft(), pageRight(primary));
      break;
    }
    case 'centered_minimal': {
      nodes.push({
        kind: 'text',
        text: `${theme.companyName}  ·  ${pageLabel}`,
        x: CENTER,
        baseline,
        size: 6.8,
        font: 'body',
        bold: false,
        color: muted,
        align: 'center',
        maxW: 520,
      });
      break;
    }
    case 'page_number_only': {
      nodes.push(pageRight(primary));
      break;
    }
    case 'contact_strip': {
      const textColor = color(p.cardHeaderText);
      nodes.push(
        rect(0, 0, PAGE_W, height, color(p.cardHeaderBg)),
        rect(0, 0, PAGE_W, 1.5, accent),
        {
          kind: 'text',
          text: theme.contactLine,
          fallback: theme.tagline,
          x: MARGIN,
          baseline: 17,
          size: 6.8,
          font: 'body',
          bold: false,
          color: textColor,
          align: 'left',
          maxW: 380,
        },
        pageRight(textColor, 17),
      );
      break;
    }
    default:
      return assertNever(page.footerStyle);
  }

  return { width: PAGE_W, height, nodes };
}
