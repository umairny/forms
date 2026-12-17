import fontkit from '@pdf-lib/fontkit';
import {
  PDFDocument,
  StandardFonts,
  TextAlignment,
  rgb,
  type PDFFont,
  type PDFForm,
  type PDFPage,
  type RGB,
} from 'pdf-lib';
import {
  LETTER_PAGE_POINTS,
  resolvePageTheme,
  type BrandTheme,
  type FormBlock,
  type FormPack,
  type FormPage,
  type GridRow,
  type PackBodyFont,
  type PackHeadingFont,
  type PageHeaderStyle,
  type SectionCard,
} from '../../types/formPack';

/* -------------------------------------------------------------------------- */
/*  Font Registry & Caching                                                   */
/* -------------------------------------------------------------------------- */

const HEADING_FONT_FILES: Record<
  PackHeadingFont,
  { regular: string; bold: string }
> = {
  Montserrat: {
    regular: '/fonts/Montserrat-Regular.ttf',
    bold: '/fonts/Montserrat-Bold.ttf',
  },
  'Plus Jakarta Sans': {
    regular: '/fonts/PlusJakartaSans-Regular.ttf',
    bold: '/fonts/PlusJakartaSans-Bold.ttf',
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
};

const BODY_FONT_FILES: Record<PackBodyFont, { regular: string; bold: string }> = {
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
};

const fontBytesCache = new Map<string, ArrayBuffer>();

export type FontLoader = (url: string) => Promise<ArrayBuffer>;

const fetchFontLoader: FontLoader = async (url) => {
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

interface EmbeddedFontSet {
  headingRegular: PDFFont;
  headingBold: PDFFont;
  bodyRegular: PDFFont;
  bodyBold: PDFFont;
}

async function embedThemeFonts(
  pdfDoc: PDFDocument,
  theme: BrandTheme,
  loader: FontLoader,
  useCache: boolean,
): Promise<EmbeddedFontSet> {
  const hFiles = HEADING_FONT_FILES[theme.headingFont];
  const bFiles = BODY_FONT_FILES[theme.bodyFont];

  try {
    const [hRegBuf, hBoldBuf, bRegBuf, bBoldBuf] = await Promise.all([
      fetchFontBytes(hFiles.regular, loader, useCache),
      fetchFontBytes(hFiles.bold, loader, useCache),
      fetchFontBytes(bFiles.regular, loader, useCache),
      fetchFontBytes(bFiles.bold, loader, useCache),
    ]);

    // Embed full font tables (subsetting in @pdf-lib/fontkit drops glyphs on
    // several Google Fonts TTFs such as Cormorant Garamond & Playfair Display).
    const [headingRegular, headingBold, bodyRegular, bodyBold] =
      await Promise.all([
        pdfDoc.embedFont(hRegBuf),
        pdfDoc.embedFont(hBoldBuf),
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

function parseHexColor(hex: string): { r: number; g: number; b: number } {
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

function hexToRgb(hex: string): RGB {
  const { r, g, b } = parseHexColor(hex);
  return rgb(r / 255, g / 255, b / 255);
}

function hexToRgbaCss(hex: string, alpha: number): string {
  const { r, g, b } = parseHexColor(hex);
  return `rgba(${r}, ${g}, ${b}, ${alpha})`;
}

function slugify(value: string): string {
  return (
    value
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-+|-+$/g, '') || 'form-pack'
  );
}

function sanitizePdfText(raw: string): string {
  return raw
    .replace(/[\u2018\u2019]/g, "'")
    .replace(/[\u201C\u201D]/g, '"')
    .replace(/\u2014/g, '--')
    .replace(/\u2013/g, '-')
    .replace(/\u00D7/g, 'x')
    .replace(/\u00B7/g, ' - ')
    .replace(/\u2022/g, '*')
    .replace(/\u2713/g, 'v')
    .replace(/[^\x20-\x7E\xA0-\xFF]/g, '');
}

function wrapTextLines(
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

class FieldNameRegistry {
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

const HEADER_HEIGHT_PT: Record<PageHeaderStyle, number> = {
  photo_hero_split: 94,
  dark_emblem_hero: 84,
  logo_split_header: 76,
  compact_banner: 62,
  ribbon_title_bar: 64,
};

function loadHtmlImage(src: string): Promise<HTMLImageElement | null> {
  return new Promise((resolve) => {
    if (!src || !src.startsWith('data:image/')) {
      resolve(null);
      return;
    }
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => resolve(img);
    img.onerror = () => resolve(null);
    img.src = src;
  });
}

function drawImageCover(
  ctx: CanvasRenderingContext2D,
  img: HTMLImageElement,
  dx: number,
  dy: number,
  dw: number,
  dh: number,
) {
  const imgRatio = img.width / Math.max(1, img.height);
  const boxRatio = dw / Math.max(1, dh);
  let sx = 0;
  let sy = 0;
  let sw = img.width;
  let sh = img.height;

  if (imgRatio > boxRatio) {
    sw = img.height * boxRatio;
    sx = (img.width - sw) / 2;
  } else {
    sh = img.width / boxRatio;
    sy = (img.height - sh) / 2;
  }

  ctx.save();
  ctx.beginPath();
  ctx.rect(dx, dy, dw, dh);
  ctx.clip();
  ctx.drawImage(img, sx, sy, sw, sh, dx, dy, dw, dh);
  ctx.restore();
}

function drawImageContain(
  ctx: CanvasRenderingContext2D,
  img: HTMLImageElement,
  dx: number,
  dy: number,
  dw: number,
  dh: number,
) {
  const scale = Math.min(dw / Math.max(1, img.width), dh / Math.max(1, img.height));
  const w = img.width * scale;
  const h = img.height * scale;
  const x = dx + (dw - w) / 2;
  const y = dy + (dh - h) / 2;
  ctx.drawImage(img, x, y, w, h);
}

function drawFallbackEmblem(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  size: number,
  theme: BrandTheme,
  onDarkSurface: boolean,
) {
  ctx.save();
  const radius = size * 0.22;
  ctx.beginPath();
  ctx.moveTo(x + radius, y);
  ctx.lineTo(x + size - radius, y);
  ctx.quadraticCurveTo(x + size, y, x + size, y + radius);
  ctx.lineTo(x + size, y + size - radius);
  ctx.quadraticCurveTo(x + size, y + size, x + size - radius, y + size);
  ctx.lineTo(x + radius, y + size);
  ctx.quadraticCurveTo(x, y + size, x, y + size - radius);
  ctx.lineTo(x, y + radius);
  ctx.quadraticCurveTo(x, y, x + radius, y);
  ctx.closePath();

  ctx.fillStyle = onDarkSurface
    ? hexToRgbaCss(theme.palette.accent, 0.16)
    : theme.palette.cardHeaderBg;
  ctx.fill();
  ctx.strokeStyle = theme.palette.accent;
  ctx.lineWidth = 1.4;
  ctx.stroke();

  // Inner geometric diamond / architectural crest
  const cx = x + size / 2;
  const cy = y + size / 2;
  const r = size * 0.28;
  ctx.beginPath();
  ctx.moveTo(cx, cy - r);
  ctx.lineTo(cx + r, cy);
  ctx.lineTo(cx, cy + r);
  ctx.lineTo(cx - r, cy);
  ctx.closePath();
  ctx.strokeStyle = theme.palette.accent;
  ctx.lineWidth = 1.6;
  ctx.stroke();

  ctx.beginPath();
  ctx.arc(cx, cy, size * 0.08, 0, Math.PI * 2);
  ctx.fillStyle = onDarkSurface ? theme.palette.accent : '#FFFFFF';
  ctx.fill();
  ctx.restore();
}

async function renderPageChromeToPng(
  formPage: FormPage,
  theme: BrandTheme,
): Promise<Uint8Array | null> {
  if (typeof document === 'undefined') return null;

  const { widthPt: pageW, heightPt: pageH } = LETTER_PAGE_POINTS;
  const scale = 2; // 144 DPI crisp retina chrome layer
  const canvas = document.createElement('canvas');
  canvas.width = pageW * scale;
  canvas.height = pageH * scale;
  const ctx = canvas.getContext('2d');
  if (!ctx) return null;

  ctx.scale(scale, scale);

  const [logoImg, heroImg] = await Promise.all([
    theme.logoDataUrl ? loadHtmlImage(theme.logoDataUrl) : Promise.resolve(null),
    theme.heroPhotoDataUrl && formPage.showHeroPhoto !== false
      ? loadHtmlImage(theme.heroPhotoDataUrl)
      : Promise.resolve(null),
  ]);

  // 1. Base full-page background fill
  ctx.fillStyle = theme.palette.pageBg;
  ctx.fillRect(0, 0, pageW, pageH);

  // 2. Corner Accent: Diagonal Ribbons (background geometric chrome)
  if (theme.cornerAccent === 'diagonal_ribbons') {
    // Top-right bold primary corner triangle
    ctx.beginPath();
    ctx.moveTo(pageW - 150, 0);
    ctx.lineTo(pageW, 0);
    ctx.lineTo(pageW, 74);
    ctx.closePath();
    ctx.fillStyle = theme.palette.cardHeaderBg;
    ctx.fill();

    // Parallel accent diagonal ribbon
    ctx.beginPath();
    ctx.moveTo(pageW - 168, 0);
    ctx.lineTo(pageW - 154, 0);
    ctx.lineTo(pageW, 76);
    ctx.lineTo(pageW, 89);
    ctx.closePath();
    ctx.fillStyle = theme.palette.accent;
    ctx.fill();

    // Subtle secondary translucent accent triangle
    ctx.beginPath();
    ctx.moveTo(pageW - 102, 0);
    ctx.lineTo(pageW, 0);
    ctx.lineTo(pageW, 48);
    ctx.closePath();
    ctx.fillStyle = hexToRgbaCss(theme.palette.accent, 0.22);
    ctx.fill();
  }

  // 3. Header Chrome Layer (matching exact HEADER_HEIGHT_PT)
  const headerH = HEADER_HEIGHT_PT[formPage.headerStyle];

  if (formPage.headerStyle === 'photo_hero_split') {
    const darkBase = theme.mode === 'dark' ? '#0C1318' : theme.palette.cardHeaderBg;
    ctx.fillStyle = darkBase;
    ctx.fillRect(0, 0, pageW, headerH);

    // Right-hand photo zone (x: 230..612)
    const photoX = 225;
    const photoW = pageW - photoX;
    if (heroImg) {
      drawImageCover(ctx, heroImg, photoX, 0, photoW, headerH);
    } else {
      // Rich editorial studio bokeh / atmospheric gradient fallback
      const bgGrad = ctx.createLinearGradient(photoX, 0, pageW, headerH);
      bgGrad.addColorStop(0, darkBase);
      bgGrad.addColorStop(0.55, hexToRgbaCss(theme.palette.accent, 0.28));
      bgGrad.addColorStop(1, '#102432');
      ctx.fillStyle = bgGrad;
      ctx.fillRect(photoX, 0, photoW, headerH);

      // Subtle glowing deck/lighting rings
      const glow = ctx.createRadialGradient(
        pageW - 110,
        headerH * 0.45,
        8,
        pageW - 110,
        headerH * 0.45,
        130,
      );
      glow.addColorStop(0, hexToRgbaCss(theme.palette.accent, 0.35));
      glow.addColorStop(0.5, hexToRgbaCss(theme.palette.accent, 0.1));
      glow.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = glow;
      ctx.fillRect(photoX, 0, photoW, headerH);

      // Architectural diagonal highlight stripes
      ctx.save();
      ctx.beginPath();
      ctx.rect(photoX, 0, photoW, headerH);
      ctx.clip();
      ctx.strokeStyle = hexToRgbaCss('#FFFFFF', 0.08);
      ctx.lineWidth = 1;
      for (let i = 0; i < 9; i += 1) {
        ctx.beginPath();
        ctx.moveTo(photoX + 60 + i * 38, 0);
        ctx.lineTo(photoX + 18 + i * 38, headerH);
        ctx.stroke();
      }
      ctx.restore();
    }

    // Smooth horizontal gradient fade blending hero photo into dark left brand zone
    const maskGrad = ctx.createLinearGradient(photoX - 10, 0, photoX + 215, 0);
    maskGrad.addColorStop(0, hexToRgbaCss(darkBase, 1));
    maskGrad.addColorStop(0.32, hexToRgbaCss(darkBase, 0.94));
    maskGrad.addColorStop(0.68, hexToRgbaCss(darkBase, 0.45));
    maskGrad.addColorStop(1, hexToRgbaCss(darkBase, 0.14));
    ctx.fillStyle = maskGrad;
    ctx.fillRect(photoX - 10, 0, photoW + 10, headerH);

    // Subtle dark vignette at bottom for legibility
    const vGrad = ctx.createLinearGradient(0, headerH - 28, 0, headerH);
    vGrad.addColorStop(0, 'rgba(0,0,0,0)');
    vGrad.addColorStop(1, 'rgba(0,0,0,0.34)');
    ctx.fillStyle = vGrad;
    ctx.fillRect(0, headerH - 28, pageW, 28);

    // Bottom crisp accent bar
    ctx.fillStyle = theme.palette.accent;
    ctx.fillRect(0, headerH - 3, pageW, 3);

    // Left Logo badge
    if (logoImg) {
      drawImageContain(ctx, logoImg, 36, 17, 36, 36);
    } else {
      drawFallbackEmblem(ctx, 36, 17, 34, theme, true);
    }
  } else if (formPage.headerStyle === 'dark_emblem_hero') {
    const darkHeroBg = theme.mode === 'dark' ? '#0B1217' : theme.palette.cardHeaderBg;
    ctx.fillStyle = darkHeroBg;
    ctx.fillRect(0, 0, pageW, headerH);

    // Centered subtle ambient gold/accent halo
    const halo = ctx.createRadialGradient(
      pageW / 2,
      24,
      6,
      pageW / 2,
      24,
      190,
    );
    halo.addColorStop(0, hexToRgbaCss(theme.palette.accent, 0.2));
    halo.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = halo;
    ctx.fillRect(0, 0, pageW, headerH);

    // Subtle top + bottom accent rules
    ctx.fillStyle = theme.palette.accent;
    ctx.fillRect(0, 0, pageW, 2.5);
    ctx.fillRect(36, headerH - 1.5, pageW - 72, 1.5);

    // Centered logo or geometric emblem
    if (logoImg) {
      drawImageContain(ctx, logoImg, pageW / 2 - 44, 9, 88, 24);
    } else {
      drawFallbackEmblem(ctx, pageW / 2 - 12, 9, 24, theme, true);
    }
  } else if (formPage.headerStyle === 'compact_banner') {
    ctx.fillStyle = theme.palette.cardHeaderBg;
    ctx.fillRect(0, 0, pageW, headerH - 2.5);
    ctx.fillStyle = theme.palette.accent;
    ctx.fillRect(0, headerH - 2.5, pageW, 2.5);

    if (logoImg) {
      drawImageContain(ctx, logoImg, 36, 14, 30, 30);
    } else {
      drawFallbackEmblem(ctx, 36, 14, 30, theme, true);
    }
  } else if (formPage.headerStyle === 'ribbon_title_bar') {
    // Angled primary ribbon across top-left
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(432, 0);
    ctx.lineTo(404, headerH - 6);
    ctx.lineTo(0, headerH - 6);
    ctx.closePath();
    ctx.fillStyle = theme.palette.cardHeaderBg;
    ctx.fill();

    // Accent slanted chevron bar alongside
    ctx.beginPath();
    ctx.moveTo(438, 0);
    ctx.lineTo(452, 0);
    ctx.lineTo(424, headerH - 6);
    ctx.lineTo(410, headerH - 6);
    ctx.closePath();
    ctx.fillStyle = theme.palette.accent;
    ctx.fill();

    // Subtle bottom hairline
    ctx.fillStyle = theme.palette.border;
    ctx.fillRect(36, headerH - 2, pageW - 72, 0.75);

    if (logoImg) {
      drawImageContain(ctx, logoImg, 36, 13, 28, 28);
    } else {
      drawFallbackEmblem(ctx, 36, 13, 28, theme, true);
    }
  } else {
    // logo_split_header
    if (logoImg) {
      drawImageContain(ctx, logoImg, 36, 16, 38, 38);
    } else {
      drawFallbackEmblem(ctx, 36, 16, 36, theme, theme.mode === 'dark');
    }

    // Crisp vertical accent bar separating brand info (left) and page title (right)
    ctx.fillStyle = theme.palette.accent;
    ctx.fillRect(262, 16, 2.5, 42);

    // Bottom horizontal separator
    ctx.fillStyle = theme.palette.border;
    ctx.fillRect(36, headerH - 6, pageW - 72, 0.8);
  }

  // 4. Footer Decorative Chrome
  if (
    formPage.footerStyle === 'diagonal_wave' ||
    theme.cornerAccent === 'diagonal_ribbons'
  ) {
    // Bottom-left accent wedge
    ctx.beginPath();
    ctx.moveTo(0, pageH - 12);
    ctx.lineTo(136, pageH - 12);
    ctx.lineTo(152, pageH);
    ctx.lineTo(0, pageH);
    ctx.closePath();
    ctx.fillStyle = theme.palette.accent;
    ctx.fill();

    // Bottom-right primary angled ribbon
    ctx.beginPath();
    ctx.moveTo(pageW - 186, pageH);
    ctx.lineTo(pageW - 168, pageH - 14);
    ctx.lineTo(pageW, pageH - 14);
    ctx.lineTo(pageW, pageH);
    ctx.closePath();
    ctx.fillStyle = theme.palette.cardHeaderBg;
    ctx.fill();
  } else if (theme.cornerAccent === 'bottom_bar') {
    ctx.fillStyle = theme.palette.cardHeaderBg;
    ctx.fillRect(0, pageH - 5, pageW * 0.74, 5);
    ctx.fillStyle = theme.palette.accent;
    ctx.fillRect(pageW * 0.74, pageH - 5, pageW * 0.26, 5);
  }

  if (formPage.footerStyle === 'motif_divider') {
    const midX = pageW / 2;
    const lineY = pageH - 28;
    ctx.fillStyle = theme.palette.accent;
    ctx.beginPath();
    ctx.moveTo(midX, lineY - 3);
    ctx.lineTo(midX + 3.5, lineY);
    ctx.lineTo(midX, lineY + 3);
    ctx.lineTo(midX - 3.5, lineY);
    ctx.closePath();
    ctx.fill();
  }

  // Convert canvas to PNG bytes
  const blob = await new Promise<Blob | null>((resolve) =>
    canvas.toBlob((b) => resolve(b), 'image/png'),
  );
  if (blob) {
    const arr = await blob.arrayBuffer();
    return new Uint8Array(arr);
  }

  // Fallback via dataURL
  const dataUrl = canvas.toDataURL('image/png');
  const b64 = dataUrl.split(',')[1];
  if (!b64) return null;
  const binary = atob(b64);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i += 1) {
    bytes[i] = binary.charCodeAt(i);
  }
  return bytes;
}

/* -------------------------------------------------------------------------- */
/*  Vector Header Text Renderer (paired with Canvas Chrome)                   */
/* -------------------------------------------------------------------------- */

function drawVectorHeaderText(
  page: PDFPage,
  formPage: FormPage,
  theme: BrandTheme,
  fonts: EmbeddedFontSet,
): number {
  const { widthPt: pageW, heightPt: pageH } = LETTER_PAGE_POINTS;
  const marginX = 36;
  const headerH = HEADER_HEIGHT_PT[formPage.headerStyle];
  const headerBottomY = pageH - headerH;

  const white = rgb(1, 1, 1);
  const lightMuted = rgb(0.82, 0.86, 0.9);
  const accentRgb = hexToRgb(theme.palette.accent);
  const textRgb = hexToRgb(theme.palette.primaryText);
  const mutedRgb = hexToRgb(theme.palette.mutedText);
  const headerTextRgb = hexToRgb(theme.palette.cardHeaderText);

  const companyName = sanitizePdfText(theme.companyName);
  const tagline = sanitizePdfText(theme.tagline);
  const contactLine = sanitizePdfText(theme.contactLine);
  const pageTitle = sanitizePdfText(formPage.title);
  const pageSubtitle = formPage.subtitle
    ? sanitizePdfText(formPage.subtitle)
    : '';

  if (formPage.headerStyle === 'photo_hero_split') {
    // Left company lockup beside logo (logo is at x=36..72, top=17..53)
    page.drawText(companyName.toUpperCase(), {
      x: 80,
      y: pageH - 30,
      size: 12.5,
      font: fonts.headingBold,
      color: white,
    });
    page.drawText(tagline, {
      x: 80,
      y: pageH - 43,
      size: 7.5,
      font: fonts.bodyRegular,
      color: accentRgb,
    });
    if (contactLine) {
      page.drawText(contactLine, {
        x: 36,
        y: pageH - 64,
        size: 6.8,
        font: fonts.bodyRegular,
        color: lightMuted,
      });
    }

    // Page title & subtitle anchored cleanly along bottom-left/center of hero
    const titleSize = pageTitle.length > 36 ? 11.5 : 13.5;
    page.drawText(pageTitle.toUpperCase(), {
      x: 36,
      y: pageH - 82,
      size: titleSize,
      font: fonts.headingBold,
      color: white,
    });
    if (pageSubtitle) {
      const subW = fonts.bodyBold.widthOfTextAtSize(pageSubtitle, 7.5);
      page.drawText(pageSubtitle, {
        x: Math.max(290, pageW - marginX - subW),
        y: pageH - 81,
        size: 7.5,
        font: fonts.bodyBold,
        color: accentRgb,
      });
    }
  } else if (formPage.headerStyle === 'dark_emblem_hero') {
    // Centered editorial title stack below top logo emblem (y=9..33)
    const compStr = `${companyName.toUpperCase()}`;
    const compW = fonts.bodyBold.widthOfTextAtSize(compStr, 7.2);
    page.drawText(compStr, {
      x: (pageW - compW) / 2,
      y: pageH - 44,
      size: 7.2,
      font: fonts.bodyBold,
      color: accentRgb,
    });

    const titleUpper = pageTitle.toUpperCase();
    const titleSize = titleUpper.length > 34 ? 13 : 15;
    const titleW = fonts.headingBold.widthOfTextAtSize(titleUpper, titleSize);
    page.drawText(titleUpper, {
      x: (pageW - titleW) / 2,
      y: pageH - 62,
      size: titleSize,
      font: fonts.headingBold,
      color: white,
    });

    const subText = pageSubtitle || contactLine;
    if (subText) {
      const subW = fonts.bodyRegular.widthOfTextAtSize(subText, 7.4);
      page.drawText(subText, {
        x: (pageW - subW) / 2,
        y: pageH - 74,
        size: 7.4,
        font: fonts.bodyRegular,
        color: lightMuted,
      });
    }
  } else if (formPage.headerStyle === 'compact_banner') {
    page.drawText(companyName.toUpperCase(), {
      x: 74,
      y: pageH - 26,
      size: 10.5,
      font: fonts.headingBold,
      color: headerTextRgb,
    });
    page.drawText(tagline, {
      x: 74,
      y: pageH - 38,
      size: 7.2,
      font: fonts.bodyRegular,
      color: accentRgb,
    });

    const titleUpper = pageTitle.toUpperCase();
    const titleSize = titleUpper.length > 34 ? 10.5 : 12;
    const titleW = fonts.headingBold.widthOfTextAtSize(titleUpper, titleSize);
    page.drawText(titleUpper, {
      x: pageW - marginX - titleW,
      y: pageH - 29,
      size: titleSize,
      font: fonts.headingBold,
      color: headerTextRgb,
    });
    if (pageSubtitle) {
      const subW = fonts.bodyRegular.widthOfTextAtSize(pageSubtitle, 7.2);
      page.drawText(pageSubtitle, {
        x: pageW - marginX - subW,
        y: pageH - 42,
        size: 7.2,
        font: fonts.bodyRegular,
        color: lightMuted,
      });
    }
  } else if (formPage.headerStyle === 'ribbon_title_bar') {
    page.drawText(pageTitle.toUpperCase(), {
      x: 72,
      y: pageH - 28,
      size: pageTitle.length > 34 ? 10.5 : 12,
      font: fonts.headingBold,
      color: headerTextRgb,
    });
    const subLine = pageSubtitle || `${companyName} · ${tagline}`;
    page.drawText(sanitizePdfText(subLine), {
      x: 72,
      y: pageH - 41,
      size: 7.2,
      font: fonts.bodyRegular,
      color: accentRgb,
    });

    const compW = fonts.headingBold.widthOfTextAtSize(companyName, 8);
    page.drawText(companyName, {
      x: pageW - marginX - compW,
      y: pageH - 28,
      size: 8,
      font: fonts.headingBold,
      color: textRgb,
    });
    if (contactLine) {
      const shortContact = contactLine.split('|')[0]?.trim() ?? contactLine;
      const cw = fonts.bodyRegular.widthOfTextAtSize(shortContact, 6.8);
      page.drawText(shortContact, {
        x: pageW - marginX - cw,
        y: pageH - 40,
        size: 6.8,
        font: fonts.bodyRegular,
        color: mutedRgb,
      });
    }
  } else {
    // logo_split_header (left: logo + brand info x=80..254; vertical accent bar at x=262; right: page title/subtitle)
    const leftMaxW = 174;
    const compUpper = companyName.toUpperCase();
    const compSize =
      fonts.headingBold.widthOfTextAtSize(compUpper, 10.5) <= leftMaxW
        ? 10.5
        : fonts.headingBold.widthOfTextAtSize(compUpper, 8.8) <= leftMaxW
          ? 8.8
          : 7.8;
    const compLine = wrapTextLines(compUpper, fonts.headingBold, compSize, leftMaxW)[0] ?? compUpper;
    page.drawText(compLine, {
      x: 80,
      y: pageH - 29,
      size: compSize,
      font: fonts.headingBold,
      color: textRgb,
    });
    const tagLine = wrapTextLines(tagline, fonts.bodyBold, 7.0, leftMaxW)[0] ?? '';
    if (tagLine) {
      page.drawText(tagLine, {
        x: 80,
        y: pageH - 41,
        size: 7.0,
        font: fonts.bodyBold,
        color: accentRgb,
      });
    }
    if (contactLine) {
      const contactLines = wrapTextLines(contactLine, fonts.bodyRegular, 6.4, leftMaxW);
      page.drawText(contactLines[0] ?? '', {
        x: 80,
        y: pageH - 52,
        size: 6.4,
        font: fonts.bodyRegular,
        color: mutedRgb,
      });
    }

    // Right side of vertical divider (x=274..576, accounting for diagonal ribbon if present)
    const rightMaxW = theme.cornerAccent === 'diagonal_ribbons' ? 210 : 300;
    const titleUpper = pageTitle.toUpperCase();
    const titleSize =
      fonts.headingBold.widthOfTextAtSize(titleUpper, 13) > rightMaxW ? 10.5 : 13;
    const titleLines = wrapTextLines(titleUpper, fonts.headingBold, titleSize, rightMaxW);
    page.drawText(titleLines[0] ?? '', {
      x: 274,
      y: pageH - 31,
      size: titleSize,
      font: fonts.headingBold,
      color: textRgb,
    });
    if (titleLines[1]) {
      page.drawText(titleLines[1], {
        x: 274,
        y: pageH - 44,
        size: titleSize,
        font: fonts.headingBold,
        color: textRgb,
      });
    }
    if (pageSubtitle) {
      const subY = titleLines[1] ? pageH - 56 : pageH - 46;
      const subLines = wrapTextLines(pageSubtitle, fonts.bodyRegular, 7.8, rightMaxW);
      page.drawText(subLines[0] ?? '', {
        x: 274,
        y: subY,
        size: 7.8,
        font: fonts.bodyRegular,
        color: mutedRgb,
      });
    }
  }

  return headerBottomY - 10;
}

/* -------------------------------------------------------------------------- */
/*  Height Measurement (ensures crisp fit above footer on dense pages)        */
/* -------------------------------------------------------------------------- */

function measureBlockHeight(
  block: FormBlock,
  innerW: number,
  fonts: EmbeddedFontSet,
  density: number,
): number {
  const s = (n: number) => n * density;

  switch (block.type) {
    case 'field_grid': {
      const cols = block.columns;
      const rows = Math.ceil(block.fields.length / cols);
      const anyInline = block.fields.some((f) => f.inlineLabel);
      const rowH = anyInline ? s(22) : s(30);
      return rows * rowH + s(2);
    }
    case 'checkbox_group': {
      const promptH = block.prompt ? s(13) : 0;
      if (block.layout === 'inline') {
        const approxPerRow = Math.max(2, Math.floor(innerW / 108));
        const rows = Math.ceil(block.options.length / approxPerRow);
        return promptH + rows * s(16) + s(2);
      }
      if (block.layout === 'grid_2') {
        const rows = Math.ceil(block.options.length / 2);
        return promptH + rows * s(16.5) + s(2);
      }
      if (block.layout === 'grid_4') {
        const rows = Math.ceil(block.options.length / 4);
        return promptH + rows * s(16.5) + s(2);
      }
      return promptH + block.options.length * s(16.5) + s(2);
    }
    case 'matrix_checklist': {
      const headerH = s(17);
      const colArea = block.columns.length * 36;
      const labelW = Math.max(90, innerW - colArea - 8);
      let rowsH = 0;
      for (const item of block.items) {
        const lines = wrapTextLines(item, fonts.bodyRegular, 7.6, labelW);
        rowsH += Math.max(s(17), lines.length * s(10) + s(6));
      }
      return headerH + rowsH + s(2);
    }
    case 'fillable_table': {
      const headerH = s(19);
      const rowH = s(19);
      return headerH + block.rowCount * rowH + s(3);
    }
    case 'totals_stack':
      return block.rows.length * s(21) + s(2);
    case 'ruled_notes': {
      const lineGap = s(16.5);
      return Math.max(s(38), block.lineCount * lineGap + s(6));
    }
    case 'numbered_clauses': {
      let total = 0;
      if (block.introText) {
        const introLines = wrapTextLines(
          block.introText,
          fonts.bodyBold,
          7.6,
          innerW,
        );
        total += introLines.length * s(10.2) + s(5);
      }
      for (const item of block.items) {
        const leftOffset =
          (item.includeCheckbox ? 16 : 0) +
          (block.badgeStyle === 'plain_number' ? 16 : 21);
        const textW = Math.max(80, innerW - leftOffset);
        const bodyLines = wrapTextLines(item.body, fonts.bodyRegular, 7.3, textW);
        total += s(10.5) + bodyLines.length * s(9.6) + s(6);
      }
      return total;
    }
    case 'signature_row':
      return s(44);
  }
}

/**
 * Converts a theme radius to PDF points, clamped to the box size. The canvas
 * preview renders the 612pt-wide page at 1 CSS px per pt, so radius px == pt.
 */
function pdfRadius(px: number, w: number, h: number): number {
  if (px <= 0) return 0;
  return Math.min(px, w / 2, h / 2);
}

/**
 * SVG path of a rounded rectangle using cubic Bézier curves (M/L/C/Z only,
 * avoiding pdf-lib's buggy SVG arc solver) with the origin at the top-left
 * corner (pdf-lib's drawSvgPath uses a y-down coordinate system from (x, y)).
 */
function roundedRectPath(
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
    parts.push(
      `C ${f(w - tr * (1 - K))} 0 ${f(w)} ${f(tr * (1 - K))} ${f(w)} ${f(tr)}`,
    );
  }
  parts.push(`L ${f(w)} ${f(h - br)}`);
  if (br > 0) {
    parts.push(
      `C ${f(w)} ${f(h - br * (1 - K))} ${f(w - br * (1 - K))} ${f(h)} ${f(w - br)} ${f(h)}`,
    );
  }
  parts.push(`L ${f(bl)} ${f(h)}`);
  if (bl > 0) {
    parts.push(
      `C ${f(bl * (1 - K))} ${f(h)} 0 ${f(h - bl * (1 - K))} 0 ${f(h - bl)}`,
    );
  }
  parts.push(`L 0 ${f(tl)}`);
  if (tl > 0) {
    parts.push(
      `C 0 ${f(tl * (1 - K))} ${f(tl * (1 - K))} 0 ${f(tl)} 0`,
    );
  }
  parts.push('Z');
  return parts.join(' ');
}

function measureCardHeight(
  card: SectionCard,
  cardW: number,
  fonts: EmbeddedFontSet,
  density: number,
): number {
  const padX = card.variant === 'frameless' ? 0 : 10;
  const padY = card.variant === 'frameless' ? 2 : 10 * density;
  const headerH =
    card.title && card.variant === 'header_bar_card'
      ? 20 * density
      : card.title && card.variant === 'tinted_callout'
        ? 20 * density
        : card.title && card.variant === 'frameless'
          ? 14 * density
          : 0;
  const innerW = Math.max(60, cardW - padX * 2);

  let blocksH = 0;
  for (let i = 0; i < card.blocks.length; i += 1) {
    blocksH += measureBlockHeight(card.blocks[i], innerW, fonts, density);
    if (i < card.blocks.length - 1) blocksH += 8 * density;
  }

  return headerH + padY * 2 + blocksH;
}

function measureRowHeight(
  row: GridRow,
  contentW: number,
  colGap: number,
  fonts: EmbeddedFontSet,
  density: number,
): number {
  let maxColH = 0;
  const totalGaps = Math.max(0, row.columns.length - 1) * colGap;
  const usableW = contentW - totalGaps;

  for (const col of row.columns) {
    const colW = (usableW * col.colSpan) / 12;
    let colH = 0;
    for (let i = 0; i < col.cards.length; i += 1) {
      colH += measureCardHeight(col.cards[i], colW, fonts, density);
      if (i < col.cards.length - 1) colH += 12 * density;
    }
    maxColH = Math.max(maxColH, colH);
  }
  return maxColH;
}

/* -------------------------------------------------------------------------- */
/*  AcroForm Field Creation Helpers                                           */
/* -------------------------------------------------------------------------- */

function createStyledTextField(
  page: PDFPage,
  form: PDFForm,
  registry: FieldNameRegistry,
  rawName: string,
  opts: {
    x: number;
    y: number;
    width: number;
    height: number;
    theme: BrandTheme;
    bodyFont: PDFFont;
    fontSize?: number;
    alignment?: TextAlignment;
    multiline?: boolean;
    forceBorder?: boolean;
    highlightBorder?: boolean;
    transparentFill?: boolean;
  },
) {
  const fieldName = registry.next(rawName);
  const tf = form.createTextField(fieldName);
  const isUnderline = opts.theme.inputStyle === 'underline' && !opts.forceBorder;

  if (opts.multiline) {
    tf.enableMultiline();
  }
  if (opts.alignment !== undefined) {
    tf.setAlignment(opts.alignment);
  }

  const textRgb = hexToRgb(opts.theme.palette.primaryText);
  const borderRgb = opts.highlightBorder
    ? hexToRgb(opts.theme.palette.accent)
    : hexToRgb(opts.theme.palette.border);
  const fillRgb = hexToRgb(opts.theme.palette.inputFill);

  const fieldW = Math.max(12, opts.width);
  const fieldH = Math.max(10, opts.height);
  const skipRoundedChrome =
    isUnderline || (Boolean(opts.transparentFill) && !opts.forceBorder);
  const fieldR = skipRoundedChrome
    ? 0
    : pdfRadius(opts.theme.inputRadius ?? 3, fieldW, fieldH);
  const roundedBox = fieldR > 0;
  const bw = opts.highlightBorder ? 1.1 : 0.65;

  if (roundedBox) {
    // AcroForm widgets cannot have rounded corners, so draw a rounded box
    // underneath and make the widget itself transparent and borderless.
    page.drawSvgPath(roundedRectPath(fieldW, fieldH, fieldR, fieldR, fieldR, fieldR), {
      x: opts.x,
      y: opts.y + fieldH,
      color: opts.transparentFill ? undefined : fillRgb,
      borderColor: borderRgb,
      borderWidth: bw,
    });
  }

  const widgetOpts: Parameters<typeof tf.addToPage>[1] = {
    x: opts.x,
    y: opts.y,
    width: fieldW,
    height: fieldH,
    textColor: textRgb,
    borderWidth: isUnderline || roundedBox ? 0 : bw,
    borderColor: isUnderline || roundedBox ? undefined : borderRgb,
    backgroundColor:
      opts.transparentFill || isUnderline || roundedBox ? undefined : fillRgb,
  };

  tf.addToPage(page, widgetOpts);
  // The /DA entry only exists once the widget is added, so size must be set after.
  tf.setFontSize(opts.fontSize ?? 8.2);
  tf.updateAppearances(opts.bodyFont);

  if (isUnderline) {
    page.drawLine({
      start: { x: opts.x, y: opts.y },
      end: { x: opts.x + Math.max(12, opts.width), y: opts.y },
      thickness: 0.75,
      color: borderRgb,
    });
  }

  return tf;
}

function createStyledCheckBox(
  page: PDFPage,
  form: PDFForm,
  registry: FieldNameRegistry,
  rawName: string,
  opts: {
    x: number;
    y: number;
    size: number;
    theme: BrandTheme;
  },
) {
  const fieldName = registry.next(rawName);
  const cb = form.createCheckBox(fieldName);
  cb.addToPage(page, {
    x: opts.x,
    y: opts.y,
    width: opts.size,
    height: opts.size,
    textColor: hexToRgb(opts.theme.palette.primaryText),
    backgroundColor: hexToRgb(opts.theme.palette.inputFill),
    borderColor: hexToRgb(opts.theme.palette.primaryText),
    borderWidth: 0.75,
  });
  cb.updateAppearances();
  return cb;
}

/* -------------------------------------------------------------------------- */
/*  Vector Block + AcroForm Drawing Engine                                    */
/* -------------------------------------------------------------------------- */

function drawBlock(
  page: PDFPage,
  form: PDFForm,
  registry: FieldNameRegistry,
  block: FormBlock,
  prefix: string,
  x: number,
  topY: number,
  width: number,
  theme: BrandTheme,
  fonts: EmbeddedFontSet,
  density: number,
): number {
  const s = (n: number) => n * density;
  const textRgb = hexToRgb(theme.palette.primaryText);
  const mutedRgb = hexToRgb(theme.palette.mutedText);
  const borderRgb = hexToRgb(theme.palette.border);
  const accentRgb = hexToRgb(theme.palette.accent);
  const headerBgRgb = hexToRgb(theme.palette.cardHeaderBg);
  const headerTextRgb = hexToRgb(theme.palette.cardHeaderText);
  const cardBgRgb = hexToRgb(theme.palette.cardBg);
  const inputFillRgb = hexToRgb(theme.palette.inputFill);

  switch (block.type) {
    case 'field_grid': {
      const cols = block.columns;
      const gap = 8;
      const colW = (width - gap * (cols - 1)) / cols;
      const anyInline = block.fields.some((f) => f.inlineLabel);
      const rowH = anyInline ? s(22) : s(30);
      let cursorY = topY;

      for (let i = 0; i < block.fields.length; i += cols) {
        const rowFields = block.fields.slice(i, i + cols);
        for (let c = 0; c < rowFields.length; c += 1) {
          const field = rowFields[c];
          const fx = x + c * (colW + gap);
          const labelStr = sanitizePdfText(field.label);
          const fIdx = i + c;

          if (field.inlineLabel) {
            const labelW = Math.min(
              colW * 0.44,
              fonts.bodyBold.widthOfTextAtSize(`${labelStr}:`, 7.5) + 5,
            );
            page.drawText(`${labelStr}:`, {
              x: fx,
              y: cursorY - s(13.5),
              size: 7.5,
              font: fonts.bodyBold,
              color: mutedRgb,
            });
            createStyledTextField(
              page,
              form,
              registry,
              `${prefix}_fg_${fIdx}_${field.name}`,
              {
                x: fx + labelW,
                y: cursorY - s(17.5),
                width: Math.max(24, colW - labelW),
                height: s(15),
                theme,
                bodyFont: fonts.bodyRegular,
                fontSize: 8.2,
              },
            );
          } else {
            page.drawText(labelStr.toUpperCase(), {
              x: fx,
              y: cursorY - s(8),
              size: 6.6,
              font: fonts.bodyBold,
              color: mutedRgb,
            });
            createStyledTextField(
              page,
              form,
              registry,
              `${prefix}_fg_${fIdx}_${field.name}`,
              {
                x: fx,
                y: cursorY - s(25.5),
                width: colW,
                height: s(15.5),
                theme,
                bodyFont: fonts.bodyRegular,
                fontSize: 8.2,
              },
            );
          }
        }
        cursorY -= rowH;
      }

      return cursorY - s(2);
    }

    case 'checkbox_group': {
      let cursorY = topY;
      if (block.prompt) {
        page.drawText(sanitizePdfText(block.prompt), {
          x,
          y: cursorY - s(9),
          size: 7.6,
          font: fonts.bodyBold,
          color: textRgb,
        });
        cursorY -= s(13);
      }

      const cbSize = 9.5;
      const cols =
        block.layout === 'vertical'
          ? 1
          : block.layout === 'grid_2'
            ? 2
            : block.layout === 'grid_4'
              ? 4
              : Math.max(2, Math.floor(width / 108));
      const colGap = 6;
      const colW = (width - colGap * (cols - 1)) / cols;
      const stepY = s(16.5);

      for (let i = 0; i < block.options.length; i += 1) {
        const opt = block.options[i];
        const col = i % cols;
        const row = Math.floor(i / cols);
        const ox = x + col * (colW + colGap);
        const oy = cursorY - row * stepY;

        createStyledCheckBox(page, form, registry, `${prefix}_cb_${i}`, {
          x: ox,
          y: oy - cbSize - 1,
          size: cbSize,
          theme,
        });

        const labelSafe = sanitizePdfText(opt.label);
        const labelX = ox + cbSize + 5;
        page.drawText(labelSafe, {
          x: labelX,
          y: oy - cbSize + 1.2,
          size: 7.6,
          font: fonts.bodyRegular,
          color: textRgb,
        });

        if (opt.hasFillLine) {
          const textW = fonts.bodyRegular.widthOfTextAtSize(labelSafe, 7.6);
          const lineX = labelX + textW + 5;
          const remainW = ox + colW - lineX - 2;
          if (remainW > 22) {
            createStyledTextField(
              page,
              form,
              registry,
              `${prefix}_cb_${i}_other`,
              {
                x: lineX,
                y: oy - cbSize - 1.5,
                width: remainW,
                height: 12,
                theme: { ...theme, inputStyle: 'underline' },
                bodyFont: fonts.bodyRegular,
                fontSize: 7.6,
              },
            );
          }
        }
      }

      const totalRows = Math.ceil(block.options.length / cols);
      return cursorY - totalRows * stepY - s(2);
    }

    case 'matrix_checklist': {
      let cursorY = topY;
      const colW = 36;
      const colsTotalW = block.columns.length * colW;
      const labelW = Math.max(90, width - colsTotalW - 8);
      const headerH = s(17);

      // Header band
      page.drawRectangle({
        x,
        y: cursorY - headerH,
        width,
        height: headerH,
        color: inputFillRgb,
        borderColor: borderRgb,
        borderWidth: 0.5,
      });

      page.drawText('INSPECTION / CHECKLIST ITEM', {
        x: x + 5,
        y: cursorY - headerH + s(5.5),
        size: 6.6,
        font: fonts.bodyBold,
        color: mutedRgb,
      });

      block.columns.forEach((colLabel, cIdx) => {
        const safeCol = sanitizePdfText(colLabel).toUpperCase();
        const cw = fonts.bodyBold.widthOfTextAtSize(safeCol, 6.6);
        const cx = x + width - (block.columns.length - cIdx) * colW;
        page.drawText(safeCol, {
          x: cx + (colW - cw) / 2,
          y: cursorY - headerH + s(5.5),
          size: 6.6,
          font: fonts.bodyBold,
          color: textRgb,
        });
      });

      cursorY -= headerH;
      const cbSize = 9.5;

      block.items.forEach((item, rIdx) => {
        const lines = wrapTextLines(item, fonts.bodyRegular, 7.6, labelW);
        const rowH = Math.max(s(17), lines.length * s(10) + s(6));

        // Subtle row border
        page.drawLine({
          start: { x, y: cursorY - rowH },
          end: { x: x + width, y: cursorY - rowH },
          thickness: 0.45,
          color: borderRgb,
        });

        lines.forEach((line, lIdx) => {
          page.drawText(line, {
            x: x + 5,
            y: cursorY - s(10.5) - lIdx * s(10),
            size: 7.6,
            font: fonts.bodyRegular,
            color: textRgb,
          });
        });

        block.columns.forEach((colLabel, cIdx) => {
          const cx =
            x +
            width -
            (block.columns.length - cIdx) * colW +
            (colW - cbSize) / 2;
          const cy = cursorY - rowH / 2 - cbSize / 2;
          createStyledCheckBox(
            page,
            form,
            registry,
            `${prefix}_mx_r${rIdx}_c${cIdx}_${colLabel}`,
            {
              x: cx,
              y: cy,
              size: cbSize,
              theme,
            },
          );
        });

        cursorY -= rowH;
      });

      return cursorY - s(2);
    }

    case 'fillable_table': {
      let cursorY = topY;
      const headerH = s(19);
      const rowH = s(19);
      const totalPct =
        block.columns.reduce((sum, c) => sum + c.widthPct, 0) || 100;
      const colWidths = block.columns.map((c) => (width * c.widthPct) / totalPct);

      // Table Header Strip
      page.drawRectangle({
        x,
        y: cursorY - headerH,
        width,
        height: headerH,
        color: theme.mode === 'dark' ? inputFillRgb : headerBgRgb,
        borderColor: borderRgb,
        borderWidth: 0.6,
      });

      let colX = x;
      block.columns.forEach((col, cIdx) => {
        const cw = colWidths[cIdx];
        const headerStr = sanitizePdfText(col.header).toUpperCase();
        const textW = fonts.bodyBold.widthOfTextAtSize(headerStr, 6.8);
        let tx = colX + 5;
        if (col.align === 'center') tx = colX + (cw - textW) / 2;
        if (col.align === 'right') tx = colX + cw - textW - 5;

        page.drawText(headerStr, {
          x: Math.max(colX + 3, tx),
          y: cursorY - headerH + s(6),
          size: 6.8,
          font: fonts.bodyBold,
          color: theme.mode === 'dark' ? accentRgb : headerTextRgb,
        });

        if (cIdx > 0) {
          page.drawLine({
            start: { x: colX, y: cursorY },
            end: { x: colX, y: cursorY - headerH },
            thickness: 0.45,
            color: borderRgb,
          });
        }
        colX += cw;
      });

      cursorY -= headerH;

      // Table Rows + Interactive AcroForm Cells
      for (let r = 0; r < block.rowCount; r += 1) {
        // Row background (subtle alternating zebra tint)
        page.drawRectangle({
          x,
          y: cursorY - rowH,
          width,
          height: rowH,
          color: r % 2 === 1 ? cardBgRgb : hexToRgb(theme.palette.pageBg),
          borderColor: borderRgb,
          borderWidth: 0.5,
        });

        let cellX = x;
        for (let c = 0; c < block.columns.length; c += 1) {
          const col = block.columns[c];
          const cw = colWidths[c];
          const prefilledText = col.prefilledValues?.[r]?.trim() ?? '';

          if (c > 0) {
            page.drawLine({
              start: { x: cellX, y: cursorY },
              end: { x: cellX, y: cursorY - rowH },
              thickness: 0.45,
              color: borderRgb,
            });
          }

          if (prefilledText) {
            const safe = sanitizePdfText(prefilledText);
            const clipped = wrapTextLines(
              safe,
              fonts.bodyBold,
              7.5,
              Math.max(18, cw - 8),
            )[0];
            const tw = fonts.bodyBold.widthOfTextAtSize(clipped, 7.5);
            let tx = cellX + 5;
            if (col.align === 'center') tx = cellX + (cw - tw) / 2;
            if (col.align === 'right') tx = cellX + cw - tw - 5;

            page.drawText(clipped, {
              x: Math.max(cellX + 3, tx),
              y: cursorY - rowH + s(6),
              size: 7.5,
              font: fonts.bodyBold,
              color: textRgb,
            });
          } else {
            const alignment =
              col.align === 'right'
                ? TextAlignment.Right
                : col.align === 'center'
                  ? TextAlignment.Center
                  : TextAlignment.Left;

            createStyledTextField(
              page,
              form,
              registry,
              `${prefix}_tbl_r${r}_c${c}`,
              {
                x: cellX + 2,
                y: cursorY - rowH + 2,
                width: Math.max(12, cw - 4),
                height: Math.max(11, rowH - 4),
                theme,
                bodyFont: fonts.bodyRegular,
                fontSize: 7.8,
                alignment,
                transparentFill: true,
                forceBorder: false,
              },
            );
          }

          cellX += cw;
        }

        cursorY -= rowH;
      }

      return cursorY - s(3);
    }

    case 'totals_stack': {
      let cursorY = topY;
      const rowH = s(21);
      const boxW = Math.min(126, width * 0.48);

      block.rows.forEach((row, rIdx) => {
        const labelSafe = sanitizePdfText(row.label);
        const isHi = Boolean(row.highlight);

        if (isHi) {
          page.drawRectangle({
            x,
            y: cursorY - rowH + 2,
            width,
            height: rowH - 2,
            color: inputFillRgb,
            borderColor: accentRgb,
            borderWidth: 0.9,
          });
        }

        page.drawText(labelSafe, {
          x: x + 6,
          y: cursorY - rowH + s(7),
          size: isHi ? 8.3 : 7.8,
          font: isHi ? fonts.headingBold : fonts.bodyBold,
          color: isHi ? textRgb : mutedRgb,
        });

        createStyledTextField(
          page,
          form,
          registry,
          `${prefix}_tot_${rIdx}_${row.fieldName}`,
          {
            x: x + width - boxW - 2,
            y: cursorY - rowH + 3.5,
            width: boxW,
            height: rowH - 5.5,
            theme,
            bodyFont: isHi ? fonts.bodyBold : fonts.bodyRegular,
            fontSize: isHi ? 8.6 : 8,
            alignment: TextAlignment.Right,
            forceBorder: true,
            highlightBorder: isHi,
          },
        );

        cursorY -= rowH;
      });

      return cursorY - s(2);
    }

    case 'ruled_notes': {
      const lineGap = s(16.5);
      const boxH = Math.max(s(38), block.lineCount * lineGap + s(6));
      const boxBottomY = topY - boxH;

      // Vector container / ruled lines underneath the multiline AcroForm field
      page.drawRectangle({
        x,
        y: boxBottomY,
        width,
        height: boxH,
        color: inputFillRgb,
        borderColor: borderRgb,
        borderWidth: 0.65,
      });

      if (block.mode === 'lined') {
        for (let l = 1; l <= block.lineCount; l += 1) {
          const ly = topY - l * lineGap - 1;
          if (ly > boxBottomY + 2) {
            page.drawLine({
              start: { x: x + 6, y: ly },
              end: { x: x + width - 6, y: ly },
              thickness: 0.45,
              color: borderRgb,
            });
          }
        }
      }

      createStyledTextField(
        page,
        form,
        registry,
        `${prefix}_notes_${block.fieldName}`,
        {
          x: x + 3,
          y: boxBottomY + 2,
          width: Math.max(24, width - 6),
          height: Math.max(24, boxH - 4),
          theme,
          bodyFont: fonts.bodyRegular,
          fontSize: 8.2,
          multiline: true,
          transparentFill: true,
          forceBorder: false,
        },
      );

      return boxBottomY - s(2);
    }

    case 'numbered_clauses': {
      let cursorY = topY;

      if (block.introText) {
        const introLines = wrapTextLines(
          block.introText,
          fonts.bodyBold,
          7.6,
          width,
        );
        for (const line of introLines) {
          page.drawText(line, {
            x,
            y: cursorY - s(8.5),
            size: 7.6,
            font: fonts.bodyBold,
            color: textRgb,
          });
          cursorY -= s(10.2);
        }
        cursorY -= s(4);
      }

      block.items.forEach((item, idx) => {
        let contentX = x;

        if (item.includeCheckbox) {
          createStyledCheckBox(page, form, registry, `${prefix}_cl_cb_${idx}`, {
            x: contentX,
            y: cursorY - 10.5,
            size: 9.5,
            theme,
          });
          contentX += 15;
        }

        const numStr = sanitizePdfText(item.number);
        if (block.badgeStyle === 'circle') {
          const r = 6.8;
          page.drawCircle({
            x: contentX + r,
            y: cursorY - 6.5,
            size: r,
            color: headerBgRgb,
          });
          const nw = fonts.bodyBold.widthOfTextAtSize(numStr, 7);
          page.drawText(numStr, {
            x: contentX + r - nw / 2,
            y: cursorY - 9,
            size: 7,
            font: fonts.bodyBold,
            color: headerTextRgb,
          });
          contentX += 20;
        } else {
          page.drawText(`${numStr}.`, {
            x: contentX,
            y: cursorY - 9,
            size: 7.8,
            font: fonts.headingBold,
            color: accentRgb,
          });
          contentX += 15;
        }

        const textW = Math.max(70, x + width - contentX);
        page.drawText(sanitizePdfText(item.title), {
          x: contentX,
          y: cursorY - 9,
          size: 7.9,
          font: fonts.headingBold,
          color: textRgb,
        });
        cursorY -= s(10.8);

        const bodyLines = wrapTextLines(
          item.body,
          fonts.bodyRegular,
          7.2,
          textW,
        );
        for (const line of bodyLines) {
          page.drawText(line, {
            x: contentX,
            y: cursorY - 8,
            size: 7.2,
            font: fonts.bodyRegular,
            color: mutedRgb,
          });
          cursorY -= s(9.5);
        }

        cursorY -= s(5.5);
      });

      return cursorY;
    }

    case 'signature_row': {
      const count = Math.max(1, block.signers.length);
      const gap = 16;
      const slotW = (width - gap * (count - 1)) / count;
      const fieldH = s(22);
      const lineY = topY - fieldH - s(2);

      block.signers.forEach((signer, sIdx) => {
        const sx = x + sIdx * (slotW + gap);
        const dateW = signer.includeDate ? Math.min(78, slotW * 0.34) : 0;
        const sigW = signer.includeDate ? slotW - dateW - 8 : slotW;

        // Interactive Signature Field
        createStyledTextField(
          page,
          form,
          registry,
          `${prefix}_sig_${sIdx}`,
          {
            x: sx,
            y: lineY + 1,
            width: sigW,
            height: fieldH - 2,
            theme: { ...theme, inputStyle: 'underline' },
            bodyFont: fonts.bodyRegular,
            fontSize: 9.5,
          },
        );
        page.drawLine({
          start: { x: sx, y: lineY },
          end: { x: sx + sigW, y: lineY },
          thickness: 0.85,
          color: textRgb,
        });
        page.drawText(sanitizePdfText(signer.label), {
          x: sx,
          y: lineY - s(10.5),
          size: 7.2,
          font: fonts.bodyBold,
          color: mutedRgb,
        });

        if (signer.includeDate) {
          const dx = sx + sigW + 8;
          createStyledTextField(
            page,
            form,
            registry,
            `${prefix}_sig_${sIdx}_date`,
            {
              x: dx,
              y: lineY + 1,
              width: dateW,
              height: fieldH - 2,
              theme: { ...theme, inputStyle: 'underline' },
              bodyFont: fonts.bodyRegular,
              fontSize: 8.2,
              alignment: TextAlignment.Center,
            },
          );
          page.drawLine({
            start: { x: dx, y: lineY },
            end: { x: dx + dateW, y: lineY },
            thickness: 0.85,
            color: textRgb,
          });
          page.drawText('Date', {
            x: dx,
            y: lineY - s(10.5),
            size: 7.2,
            font: fonts.bodyBold,
            color: mutedRgb,
          });
        }
      });

      return lineY - s(16);
    }
  }
}

/* -------------------------------------------------------------------------- */
/*  SectionCard Vector Container Renderer                                     */
/* -------------------------------------------------------------------------- */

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
): number {
  const cardH = measureCardHeight(card, width, fonts, density);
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
  const { widthPt: pageW, heightPt: pageH } = LETTER_PAGE_POINTS;
  // Matches FormForgeCanvas (612pt page: px-8 = 32pt margins, gap-3 = 12pt)
  const marginX = 32;
  const contentW = pageW - marginX * 2;
  const colGap = 12;
  const footerReservedY = 34;

  // Cache embedded fonts per (headingFont + bodyFont) combo
  const fontSetCache = new Map<string, EmbeddedFontSet>();
  let fallbackBodyFont: PDFFont | null = null;

  for (let pIdx = 0; pIdx < pack.pages.length; pIdx += 1) {
    const formPage = pack.pages[pIdx];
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
    const baseRowGap = 14;
    const rowCount = formPage.rows.length;
    const measureTotalAt = (d: number) =>
      formPage.rows.reduce(
        (acc, row) => acc + measureRowHeight(row, contentW, colGap, fonts, d),
        0,
      ) + Math.max(0, rowCount - 1) * (baseRowGap * d);

    let density = 1.0;
    const rawTotalH = measureTotalAt(1.0);
    if (rawTotalH > availableH) {
      density = Math.max(0.74, Math.min(0.98, availableH / rawTotalH));
    } else if (rawTotalH > 0 && rowCount >= 2) {
      density = Math.min(1.22, availableH / rawTotalH);
    } else if (rawTotalH > 0) {
      density = 1.1;
    }

    // Re-measure at the chosen density so non-linear text heights never collide with footer
    let scaledTotalH = measureTotalAt(density);
    if (scaledTotalH > availableH && scaledTotalH > 0) {
      density = Math.max(0.74, density * (availableH / scaledTotalH) * 0.99);
      scaledTotalH = measureTotalAt(density);
    }

    const leftoverH = Math.max(0, availableH - scaledTotalH);
    const extraPerGap =
      rowCount >= 2 && leftoverH > 0
        ? Math.min(28, leftoverH / (rowCount - 1))
        : 0;
    const rowGap = baseRowGap * density + extraPerGap;

    const remainingAfterGap = Math.max(
      0,
      leftoverH - extraPerGap * Math.max(0, rowCount - 1),
    );
    const lastRow = formPage.rows[rowCount - 1];
    const lastRowHasSignature = Boolean(
      lastRow?.columns.some((col) =>
        col.cards.some((card) =>
          card.blocks.some((b) => b.type === 'signature_row'),
        ),
      ),
    );
    const lastRowBottomOffset =
      rowCount >= 2 && lastRowHasSignature && remainingAfterGap > 0
        ? Math.min(remainingAfterGap, 72)
        : 0;

    // 4. Render 12-Column Grid Rows, SectionCards & Interactive AcroForm Fields
    let cursorY = bodyStartY;

    for (let rIdx = 0; rIdx < rowCount; rIdx += 1) {
      if (rIdx === rowCount - 1 && lastRowBottomOffset > 0) {
        cursorY -= lastRowBottomOffset;
      }
      const row = formPage.rows[rIdx];
      const totalGaps = Math.max(0, row.columns.length - 1) * colGap;
      const usableW = contentW - totalGaps;
      let colX = marginX;
      let lowestY = cursorY;

      for (let cIdx = 0; cIdx < row.columns.length; cIdx += 1) {
        const col = row.columns[cIdx];
        const colW = (usableW * col.colSpan) / 12;
        let cardY = cursorY;

        for (let kIdx = 0; kIdx < col.cards.length; kIdx += 1) {
          const card = col.cards[kIdx];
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
          );
          if (kIdx < col.cards.length - 1) {
            cardY -= 12 * density;
          }
        }

        lowestY = Math.min(lowestY, cardY);
        colX += colW + colGap;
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

      const leftMeta = sanitizePdfText(
        `${theme.companyName}  |  ${theme.tagline}`,
      );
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
