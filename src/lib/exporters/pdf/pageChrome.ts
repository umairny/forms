import { rgb, type PDFPage } from 'pdf-lib';
import { LETTER_PAGE_POINTS, type BrandTheme, type FormPage } from '../../../types/formPack';
import { DOCUMENT_LAYOUT, HEADER_HEIGHT_PT } from '../../layout/documentLayout';
import { resolveImageObjectUrl } from '../../storage/imageStore';
import {
  hexToRgb,
  hexToRgbaCss,
  sanitizePdfText,
  wrapTextLines,
  type EmbeddedFontSet,
} from './utils';

async function loadHtmlImage(src: string): Promise<HTMLImageElement | null> {
  const resolved = await resolveImageObjectUrl(src);
  if (!resolved || (!resolved.startsWith('data:image/') && !resolved.startsWith('blob:'))) {
    return null;
  }
  return new Promise((resolve) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => resolve(img);
    img.onerror = () => resolve(null);
    img.src = resolved;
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

export async function renderPageChromeToPng(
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
    const mx = DOCUMENT_LAYOUT.marginXPt;
    if (logoImg) {
      drawImageContain(ctx, logoImg, mx, 17, 36, 36);
    } else {
      drawFallbackEmblem(ctx, mx, 17, 34, theme, true);
    }
  } else if (formPage.headerStyle === 'dark_emblem_hero') {
    const darkHeroBg = theme.mode === 'dark' ? '#0B1217' : theme.palette.cardHeaderBg;
    ctx.fillStyle = darkHeroBg;
    ctx.fillRect(0, 0, pageW, headerH);

    // Centered subtle ambient gold/accent halo
    const halo = ctx.createRadialGradient(pageW / 2, 24, 6, pageW / 2, 24, 190);
    halo.addColorStop(0, hexToRgbaCss(theme.palette.accent, 0.2));
    halo.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = halo;
    ctx.fillRect(0, 0, pageW, headerH);

    // Full-width top + bottom accent rules (matching HTML & Canvas)
    ctx.fillStyle = theme.palette.accent;
    ctx.fillRect(0, 0, pageW, 2.5);
    ctx.fillRect(0, headerH - 1.5, pageW, 1.5);

    // Centered logo or geometric emblem
    if (logoImg) {
      drawImageContain(ctx, logoImg, pageW / 2 - 44, 9, 88, 24);
    } else {
      drawFallbackEmblem(ctx, pageW / 2 - 12, 9, 24, theme, true);
    }
  } else if (formPage.headerStyle === 'compact_banner') {
    const mx = DOCUMENT_LAYOUT.marginXPt;
    ctx.fillStyle = theme.palette.cardHeaderBg;
    ctx.fillRect(0, 0, pageW, headerH - 2.5);
    ctx.fillStyle = theme.palette.accent;
    ctx.fillRect(0, headerH - 2.5, pageW, 2.5);

    if (logoImg) {
      drawImageContain(ctx, logoImg, mx, 13, 30, 30);
    } else {
      drawFallbackEmblem(ctx, mx, 13, 30, theme, true);
    }
  } else if (formPage.headerStyle === 'ribbon_title_bar') {
    const mx = DOCUMENT_LAYOUT.marginXPt;
    // Angled primary ribbon across top-left
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(432, 0);
    ctx.lineTo(404, headerH - 1);
    ctx.lineTo(0, headerH - 1);
    ctx.closePath();
    ctx.fillStyle = theme.palette.cardHeaderBg;
    ctx.fill();

    // Accent slanted chevron bar alongside
    ctx.beginPath();
    ctx.moveTo(438, 0);
    ctx.lineTo(452, 0);
    ctx.lineTo(424, headerH - 1);
    ctx.lineTo(410, headerH - 1);
    ctx.closePath();
    ctx.fillStyle = theme.palette.accent;
    ctx.fill();

    // Full-width bottom hairline (matching HTML & Canvas)
    ctx.fillStyle = theme.palette.border;
    ctx.fillRect(0, headerH - 0.75, pageW, 0.75);

    if (logoImg) {
      drawImageContain(ctx, logoImg, mx, 13, 28, 28);
    } else {
      drawFallbackEmblem(ctx, mx, 13, 28, theme, true);
    }
  } else {
    // logo_split_header
    const mx = DOCUMENT_LAYOUT.marginXPt;
    if (logoImg) {
      drawImageContain(ctx, logoImg, mx, 16, 38, 38);
    } else {
      drawFallbackEmblem(ctx, mx, 16, 36, theme, theme.mode === 'dark');
    }

    // Crisp vertical accent bar separating brand info (left) and page title (right)
    ctx.fillStyle = theme.palette.accent;
    ctx.fillRect(262, 16, 2.5, 42);

    // Full-width horizontal separator (matching HTML & Canvas)
    ctx.fillStyle = theme.palette.border;
    ctx.fillRect(0, headerH - 0.8, pageW, 0.8);
  }

  // 4. Footer Decorative Chrome
  if (formPage.footerStyle === 'diagonal_wave' || theme.cornerAccent === 'diagonal_ribbons') {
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

export function drawVectorHeaderText(
  page: PDFPage,
  formPage: FormPage,
  theme: BrandTheme,
  fonts: EmbeddedFontSet,
): number {
  const { widthPt: pageW, heightPt: pageH } = LETTER_PAGE_POINTS;
  const marginX = DOCUMENT_LAYOUT.marginXPt;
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
  const pageSubtitle = formPage.subtitle ? sanitizePdfText(formPage.subtitle) : '';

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
        x: marginX,
        y: pageH - 64,
        size: 6.8,
        font: fonts.bodyRegular,
        color: lightMuted,
      });
    }

    // Page title & subtitle anchored cleanly along bottom-left/center of hero
    const titleSize = pageTitle.length > 36 ? 11.5 : 13.5;
    page.drawText(pageTitle.toUpperCase(), {
      x: marginX,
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
      const shortContact = contactLine.split(/[|·]/)[0]?.trim() ?? contactLine;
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
    const compLine =
      wrapTextLines(compUpper, fonts.headingBold, compSize, leftMaxW)[0] ?? compUpper;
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
    const titleSize = fonts.headingBold.widthOfTextAtSize(titleUpper, 13) > rightMaxW ? 10.5 : 13;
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
