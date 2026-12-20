import { type PDFPage } from 'pdf-lib';
import {
  buildFooterChrome,
  buildHeaderChrome,
  chromeDisplayText,
  chromeTextBoxLeft,
  type ChromeColor,
  type ChromeHeroNode,
  type ChromeLogoNode,
  type ChromeNode,
  type ChromeTextNode,
} from '../../layout/chromeLayout';
import { DOCUMENT_LAYOUT, FOOTER_HEIGHT_PT } from '../../layout/documentLayout';
import { LETTER_PAGE_POINTS, type BrandTheme, type FormPage } from '../../../types/formPack';
import { resolveImageObjectUrl } from '../../storage/imageStore';
import { hexToRgb, hexToRgbaCss, sanitizePdfText, type EmbeddedFontSet } from './utils';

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
  ctx.drawImage(img, dx + (dw - w) / 2, dy + (dh - h) / 2, w, h);
}

const css = (c: ChromeColor): string => hexToRgbaCss(c.hex, c.a);

function roundedRectPath2d(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number,
) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

/** Fallback brand emblem; same 100-unit geometry as the HTML and Canvas SVG. */
function drawEmblem(ctx: CanvasRenderingContext2D, node: ChromeLogoNode, offsetY: number) {
  const size = Math.min(node.w, node.h);
  const x0 = node.x + (node.w - size) / 2;
  const y0 = offsetY + node.y + (node.h - size) / 2;
  const { fill, stroke, dot } = node.emblem;

  ctx.save();
  ctx.translate(x0, y0);
  ctx.scale(size / 100, size / 100);

  roundedRectPath2d(ctx, 2, 2, 96, 96, 22);
  ctx.fillStyle = css(fill);
  ctx.fill();
  ctx.strokeStyle = css(stroke);
  ctx.lineWidth = 4;
  ctx.stroke();

  ctx.beginPath();
  ctx.moveTo(50, 22);
  ctx.lineTo(78, 50);
  ctx.lineTo(50, 78);
  ctx.lineTo(22, 50);
  ctx.closePath();
  ctx.lineWidth = 4.7;
  ctx.stroke();

  ctx.beginPath();
  ctx.arc(50, 50, 8, 0, Math.PI * 2);
  ctx.fillStyle = css(dot);
  ctx.fill();
  ctx.restore();
}

function drawHero(
  ctx: CanvasRenderingContext2D,
  node: ChromeHeroNode,
  offsetY: number,
  img: HTMLImageElement | null,
  layerHeight: number,
) {
  const y = offsetY + node.y;
  if (img) {
    ctx.save();
    ctx.globalAlpha = node.opacity;
    drawImageCover(ctx, img, node.x, y, node.w, node.h);
    ctx.restore();
  } else if (node.fallback) {
    const diagonal = ctx.createLinearGradient(node.x, y, node.x + node.w, offsetY + layerHeight);
    diagonal.addColorStop(0, css(node.base));
    diagonal.addColorStop(0.55, hexToRgbaCss(node.accent.hex, 0.28));
    diagonal.addColorStop(1, '#102432');
    ctx.fillStyle = diagonal;
    ctx.fillRect(node.x, y, node.w, node.h);

    const gx = DOCUMENT_LAYOUT.pageWidthPt - 110;
    const gy = offsetY + layerHeight * 0.45;
    const glow = ctx.createRadialGradient(gx, gy, 0, gx, gy, 130);
    glow.addColorStop(0, hexToRgbaCss(node.accent.hex, 0.35));
    glow.addColorStop(1, hexToRgbaCss(node.accent.hex, 0));
    ctx.fillStyle = glow;
    ctx.fillRect(node.x, y, node.w, node.h);
  } else {
    return;
  }

  if (node.fade) {
    const fade = ctx.createLinearGradient(node.x, 0, node.x + 225, 0);
    fade.addColorStop(0, hexToRgbaCss(node.base.hex, 1));
    fade.addColorStop(72 / 225, hexToRgbaCss(node.base.hex, 0.94));
    fade.addColorStop(153 / 225, hexToRgbaCss(node.base.hex, 0.45));
    fade.addColorStop(1, hexToRgbaCss(node.base.hex, 0.14));
    ctx.fillStyle = fade;
    ctx.fillRect(node.x, y, node.w, node.h);
  }
}

function drawNodes(
  ctx: CanvasRenderingContext2D,
  nodes: ChromeNode[],
  offsetY: number,
  layerHeight: number,
  images: { logo: HTMLImageElement | null; hero: HTMLImageElement | null },
) {
  for (const node of nodes) {
    switch (node.kind) {
      case 'rect':
        ctx.fillStyle = css(node.fill);
        ctx.fillRect(node.x, offsetY + node.y, node.w, node.h);
        break;
      case 'poly': {
        const [first, ...rest] = node.points;
        if (!first) break;
        ctx.beginPath();
        ctx.moveTo(first[0], offsetY + first[1]);
        for (const [px, py] of rest) ctx.lineTo(px, offsetY + py);
        ctx.closePath();
        ctx.fillStyle = css(node.fill);
        ctx.fill();
        break;
      }
      case 'glow': {
        const cy = offsetY + node.cy;
        const g = ctx.createRadialGradient(node.cx, cy, 0, node.cx, cy, node.r);
        g.addColorStop(0, css(node.color));
        g.addColorStop(1, hexToRgbaCss(node.color.hex, 0));
        ctx.fillStyle = g;
        ctx.fillRect(0, offsetY, DOCUMENT_LAYOUT.pageWidthPt, layerHeight);
        break;
      }
      case 'hero':
        drawHero(ctx, node, offsetY, images.hero, layerHeight);
        break;
      case 'logo':
        if (images.logo) {
          drawImageContain(ctx, images.logo, node.x, offsetY + node.y, node.w, node.h);
        } else {
          drawEmblem(ctx, node, offsetY);
        }
        break;
      case 'text':
        break;
      default:
        break;
    }
  }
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
    theme.heroPhotoDataUrl && formPage.showHeroPhoto
      ? loadHtmlImage(theme.heroPhotoDataUrl)
      : Promise.resolve(null),
  ]);
  const images = { logo: logoImg, hero: heroImg };

  // 1. Base full-page background fill
  ctx.fillStyle = theme.palette.pageBg;
  ctx.fillRect(0, 0, pageW, pageH);

  // 2. Corner Accent: Diagonal Ribbons (same geometry as the HTML and Canvas SVG)
  if (theme.cornerAccent === 'diagonal_ribbons') {
    ctx.beginPath();
    ctx.moveTo(pageW - 150, 0);
    ctx.lineTo(pageW, 0);
    ctx.lineTo(pageW, 74);
    ctx.closePath();
    ctx.fillStyle = theme.palette.cardHeaderBg;
    ctx.fill();

    ctx.beginPath();
    ctx.moveTo(pageW - 168, 0);
    ctx.lineTo(pageW - 154, 0);
    ctx.lineTo(pageW, 76);
    ctx.lineTo(pageW, 89);
    ctx.closePath();
    ctx.fillStyle = theme.palette.accent;
    ctx.fill();

    ctx.beginPath();
    ctx.moveTo(pageW - 102, 0);
    ctx.lineTo(pageW, 0);
    ctx.lineTo(pageW, 48);
    ctx.closePath();
    ctx.fillStyle = hexToRgbaCss(theme.palette.accent, 0.22);
    ctx.fill();
  }

  // 3. Header band (clipped to its box, like the HTML header)
  const header = buildHeaderChrome(formPage, theme);
  ctx.save();
  ctx.beginPath();
  ctx.rect(0, 0, pageW, header.height);
  ctx.clip();
  drawNodes(ctx, header.nodes, 0, header.height, images);
  ctx.restore();

  // 4. Footer band
  const footer = buildFooterChrome(formPage, theme, 0, 1);
  if (footer) {
    drawNodes(ctx, footer.nodes, pageH - FOOTER_HEIGHT_PT, footer.height, images);
  }

  // 5. Corner Accent: Bottom Bar
  if (theme.cornerAccent === 'bottom_bar') {
    ctx.fillStyle = theme.palette.cardHeaderBg;
    ctx.fillRect(0, pageH - 5, pageW * 0.74, 5);
    ctx.fillStyle = theme.palette.accent;
    ctx.fillRect(pageW * 0.74, pageH - 5, pageW * 0.26, 5);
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
/*  Vector chrome text (paired with the canvas chrome layer)                  */
/* -------------------------------------------------------------------------- */

function fitPdfText(
  text: string,
  font: { widthOfTextAtSize: (t: string, size: number) => number },
  size: number,
  maxW: number,
): string {
  if (font.widthOfTextAtSize(text, size) <= maxW) return text;
  let end = text.length;
  while (end > 1 && font.widthOfTextAtSize(`${text.slice(0, end).trimEnd()}...`, size) > maxW) {
    end -= 1;
  }
  return `${text.slice(0, end).trimEnd()}...`;
}

/**
 * Draws every text primitive of a chrome band as crisp vector text. `layerTopPt` is the band's
 * distance from the top of the page, so header text uses 0 and footer text uses `pageH - height`.
 */
export function drawChromeText(
  page: PDFPage,
  nodes: ChromeNode[],
  layerTopPt: number,
  fonts: EmbeddedFontSet,
): void {
  const pageH = LETTER_PAGE_POINTS.heightPt;

  for (const node of nodes) {
    if (node.kind !== 'text') continue;
    const display = chromeDisplayText(node as ChromeTextNode);
    if (!display.trim()) continue;

    const font =
      node.font === 'heading'
        ? node.bold
          ? fonts.headingBold
          : fonts.headingRegular
        : node.bold
          ? fonts.bodyBold
          : fonts.bodyRegular;

    const safe = fitPdfText(sanitizePdfText(display), font, node.size, node.maxW);
    const width = font.widthOfTextAtSize(safe, node.size);
    const boxLeft = chromeTextBoxLeft(node);
    const x =
      node.align === 'left'
        ? boxLeft
        : node.align === 'right'
          ? boxLeft + node.maxW - width
          : boxLeft + (node.maxW - width) / 2;

    page.drawText(safe, {
      x,
      y: pageH - (layerTopPt + node.baseline),
      size: node.size,
      font,
      color: hexToRgb(node.color.hex),
    });
  }
}
