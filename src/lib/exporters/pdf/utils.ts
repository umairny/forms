import { PDFDocument, StandardFonts, rgb, type PDFFont, type RGB } from 'pdf-lib';
import type { BrandTheme, PackBodyFont, PackHeadingFont } from '../../../types/formPack';

const HEADING_FONT_FILES: Record<PackHeadingFont, { regular: string; bold: string }> = {
  Montserrat: {
    regular: '/fonts/Montserrat-Regular.ttf',
    bold: '/fonts/Montserrat-Bold.ttf',
  },
  'Plus Jakarta Sans': {
    regular: '/fonts/PlusJakartaSans-Regular.ttf',
    bold: '/fonts/PlusJakartaSans-Bold.ttf',
  },
  Poppins: {
    regular: '/fonts/PlusJakartaSans-Regular.ttf',
    bold: '/fonts/PlusJakartaSans-Bold.ttf',
  },
  'Space Grotesk': {
    regular: '/fonts/Montserrat-Regular.ttf',
    bold: '/fonts/Montserrat-Bold.ttf',
  },
  'IBM Plex Sans': {
    regular: '/fonts/Inter-Regular.ttf',
    bold: '/fonts/Inter-Bold.ttf',
  },
  'Cormorant Garamond': {
    // Bundled CormorantGaramond-*.ttf triggers a @pdf-lib/fontkit bug
    // (buffer overflow on full embed, dropped glyphs on subsetting), so PDF
    // export uses Playfair Display (matching high-contrast serif) instead.
    regular: '/fonts/PlayfairDisplay-Regular.ttf',
    bold: '/fonts/PlayfairDisplay-SemiBold.ttf',
  },
  'Playfair Display': {
    regular: '/fonts/PlayfairDisplay-Regular.ttf',
    bold: '/fonts/PlayfairDisplay-SemiBold.ttf',
  },
  Merriweather: {
    regular: '/fonts/PlayfairDisplay-Regular.ttf',
    bold: '/fonts/PlayfairDisplay-SemiBold.ttf',
  },
  'Libre Baskerville': {
    regular: '/fonts/PlayfairDisplay-Regular.ttf',
    bold: '/fonts/PlayfairDisplay-SemiBold.ttf',
  },
  Lora: {
    regular: '/fonts/PlayfairDisplay-Regular.ttf',
    bold: '/fonts/PlayfairDisplay-SemiBold.ttf',
  },
};

const BODY_FONT_FILES: Record<
  PackBodyFont,
  { regular: string; bold: string; standardMono?: boolean }
> = {
  Inter: {
    regular: '/fonts/Inter-Regular.ttf',
    bold: '/fonts/Inter-Bold.ttf',
  },
  'DM Sans': {
    regular: '/fonts/DMSans-Regular.ttf',
    bold: '/fonts/DMSans-Medium.ttf',
  },
  Lato: {
    regular: '/fonts/Lato-Regular.ttf',
    bold: '/fonts/Lato-Bold.ttf',
  },
  'Work Sans': {
    regular: '/fonts/Inter-Regular.ttf',
    bold: '/fonts/Inter-Bold.ttf',
  },
  'Source Sans 3': {
    regular: '/fonts/Lato-Regular.ttf',
    bold: '/fonts/Lato-Bold.ttf',
  },
  Nunito: {
    regular: '/fonts/DMSans-Regular.ttf',
    bold: '/fonts/DMSans-Medium.ttf',
  },
  'IBM Plex Sans': {
    regular: '/fonts/Inter-Regular.ttf',
    bold: '/fonts/Inter-Bold.ttf',
  },
  'IBM Plex Mono': {
    regular: '/fonts/Inter-Regular.ttf',
    bold: '/fonts/Inter-Bold.ttf',
    standardMono: true,
  },
};

const fontBytesCache = new Map<string, ArrayBuffer>();

export type FontLoader = (url: string) => Promise<ArrayBuffer>;

export const fetchFontLoader: FontLoader = async (url) => {
  const base = (import.meta.env?.BASE_URL ?? '/').replace(/\/$/, '');
  const resolved = url.startsWith('/') ? `${base}${url}` : url;
  const response = await fetch(resolved);
  if (!response.ok) {
    throw new Error(`Unable to fetch font file: ${resolved}`);
  }
  return response.arrayBuffer();
};

async function fetchFontBytes(
  url: string,
  loader: FontLoader,
  useCache: boolean,
): Promise<ArrayBuffer> {
  const cached = useCache ? fontBytesCache.get(url) : undefined;
  if (cached) return cached;
  const buffer = await loader(url);
  if (useCache) fontBytesCache.set(url, buffer);
  return buffer;
}

export interface EmbeddedFontSet {
  headingRegular: PDFFont;
  headingBold: PDFFont;
  bodyRegular: PDFFont;
  bodyBold: PDFFont;
}

export async function embedThemeFonts(
  pdfDoc: PDFDocument,
  theme: BrandTheme,
  loader: FontLoader,
  useCache: boolean,
): Promise<EmbeddedFontSet> {
  const hFiles = HEADING_FONT_FILES[theme.headingFont];
  const bFiles = BODY_FONT_FILES[theme.bodyFont];

  try {
    const [hRegBuf, hBoldBuf] = await Promise.all([
      fetchFontBytes(hFiles.regular, loader, useCache),
      fetchFontBytes(hFiles.bold, loader, useCache),
    ]);

    const [headingRegular, headingBold] = await Promise.all([
      pdfDoc.embedFont(hRegBuf),
      pdfDoc.embedFont(hBoldBuf),
    ]);

    if (bFiles.standardMono) {
      const [bodyRegular, bodyBold] = await Promise.all([
        pdfDoc.embedFont(StandardFonts.Courier),
        pdfDoc.embedFont(StandardFonts.CourierBold),
      ]);
      return { headingRegular, headingBold, bodyRegular, bodyBold };
    }

    const [bRegBuf, bBoldBuf] = await Promise.all([
      fetchFontBytes(bFiles.regular, loader, useCache),
      fetchFontBytes(bFiles.bold, loader, useCache),
    ]);

    // Embed full font tables (subsetting in @pdf-lib/fontkit drops glyphs on
    // several Google Fonts TTFs such as Cormorant Garamond & Playfair Display).
    const [bodyRegular, bodyBold] = await Promise.all([
      pdfDoc.embedFont(bRegBuf),
      pdfDoc.embedFont(bBoldBuf),
    ]);

    return { headingRegular, headingBold, bodyRegular, bodyBold };
  } catch {
    const [helvetica, helveticaBold] = await Promise.all([
      pdfDoc.embedFont(StandardFonts.Helvetica),
      pdfDoc.embedFont(StandardFonts.HelveticaBold),
    ]);
    return {
      headingRegular: helvetica,
      headingBold: helveticaBold,
      bodyRegular: helvetica,
      bodyBold: helveticaBold,
    };
  }
}

/* -------------------------------------------------------------------------- */
/*  Color, Text & Unique Field Name Helpers                                   */
/* -------------------------------------------------------------------------- */

export function parseHexColor(hex: string): { r: number; g: number; b: number } {
  const cleaned = hex.replace('#', '').trim();
  const full =
    cleaned.length === 3
      ? cleaned
          .split('')
          .map((c) => c + c)
          .join('')
      : cleaned.length === 6
        ? cleaned
        : '103254';
  const num = Number.parseInt(full, 16);
  return {
    r: (num >> 16) & 255,
    g: (num >> 8) & 255,
    b: num & 255,
  };
}

export function hexToRgb(hex: string): RGB {
  const { r, g, b } = parseHexColor(hex);
  return rgb(r / 255, g / 255, b / 255);
}

export function hexToRgbaCss(hex: string, alpha: number): string {
  const { r, g, b } = parseHexColor(hex);
  return `rgba(${r}, ${g}, ${b}, ${alpha})`;
}

export function slugify(value: string): string {
  return (
    value
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-+|-+$/g, '') || 'form-pack'
  );
}

export function sanitizePdfText(raw: string): string {
  return raw
    .replace(/[\u2018\u2019]/g, "'")
    .replace(/[\u201C\u201D]/g, '"')
    .replace(/\u2014/g, '--')
    .replace(/\u2013/g, '-')
    .replace(/\u00D7/g, 'x')
    .replace(/\u2022/g, '*')
    .replace(/\u2713/g, 'v')
    .replace(/[^\x20-\x7E\xA0-\xFF]/g, '');
}

export function wrapTextLines(
  text: string,
  font: PDFFont,
  fontSize: number,
  maxWidth: number,
): string[] {
  const safe = sanitizePdfText(text).trim();
  if (!safe) return [''];
  const words = safe.split(/\s+/);
  const lines: string[] = [];
  let current = '';

  for (const word of words) {
    const candidate = current ? `${current} ${word}` : word;
    if (font.widthOfTextAtSize(candidate, fontSize) <= maxWidth || !current) {
      current = candidate;
    } else {
      lines.push(current);
      current = word;
    }
  }
  if (current) lines.push(current);
  return lines;
}

export class FieldNameRegistry {
  private readonly used = new Set<string>();

  next(base: string): string {
    const clean = base.replace(/[^a-zA-Z0-9_]/g, '_').slice(0, 80);
    if (!this.used.has(clean)) {
      this.used.add(clean);
      return clean;
    }
    let counter = 2;
    while (this.used.has(`${clean}_${counter}`)) {
      counter += 1;
    }
    const unique = `${clean}_${counter}`;
    this.used.add(unique);
    return unique;
  }
}

/* -------------------------------------------------------------------------- */
/*  High-DPI (2x / 144 DPI) Offscreen HTML5 Canvas Page Chrome Renderer       */
/* -------------------------------------------------------------------------- */

/**
 * Converts a theme radius to PDF points, clamped to the box size. The canvas
 * preview renders the 612pt-wide page at 1 CSS px per pt, so radius px == pt.
 */
export function pdfRadius(px: number, w: number, h: number): number {
  if (px <= 0) return 0;
  return Math.min(px, w / 2, h / 2);
}

/**
 * SVG path of a rounded rectangle using cubic Bézier curves (M/L/C/Z only,
 * avoiding pdf-lib's buggy SVG arc solver) with the origin at the top-left
 * corner (pdf-lib's drawSvgPath uses a y-down coordinate system from (x, y)).
 */
export function roundedRectPath(
  w: number,
  h: number,
  tlIn: number,
  trIn: number,
  brIn: number,
  blIn: number,
): string {
  // Clamp corner radii proportionally so adjacent corners never overlap.
  let tl = Math.max(0, tlIn);
  let tr = Math.max(0, trIn);
  let br = Math.max(0, brIn);
  let bl = Math.max(0, blIn);
  const scale = Math.min(
    1,
    tl + tr > 0 ? w / (tl + tr) : 1,
    bl + br > 0 ? w / (bl + br) : 1,
    tl + bl > 0 ? h / (tl + bl) : 1,
    tr + br > 0 ? h / (tr + br) : 1,
  );
  tl *= scale;
  tr *= scale;
  br *= scale;
  bl *= scale;

  // Quarter-circle cubic Bézier constant: 4 * (sqrt(2) - 1) / 3
  const K = 0.5522847498;
  const f = (n: number) => Number(n.toFixed(3));

  const parts: string[] = [`M ${f(tl)} 0`, `L ${f(w - tr)} 0`];
  if (tr > 0) {
    parts.push(`C ${f(w - tr * (1 - K))} 0 ${f(w)} ${f(tr * (1 - K))} ${f(w)} ${f(tr)}`);
  }
  parts.push(`L ${f(w)} ${f(h - br)}`);
  if (br > 0) {
    parts.push(
      `C ${f(w)} ${f(h - br * (1 - K))} ${f(w - br * (1 - K))} ${f(h)} ${f(w - br)} ${f(h)}`,
    );
  }
  parts.push(`L ${f(bl)} ${f(h)}`);
  if (bl > 0) {
    parts.push(`C ${f(bl * (1 - K))} ${f(h)} 0 ${f(h - bl * (1 - K))} 0 ${f(h - bl)}`);
  }
  parts.push(`L 0 ${f(tl)}`);
  if (tl > 0) {
    parts.push(`C 0 ${f(tl * (1 - K))} ${f(tl * (1 - K))} 0 ${f(tl)} 0`);
  }
  parts.push('Z');
  return parts.join(' ');
}
