import { contrastRatio } from './contrast';
import type {
  BrandThemePalette,
  PackBodyFont,
  PackHeadingFont,
  ThemeMode,
} from '../types/formPack';

export interface CuratedFontPairing {
  id: string;
  label: string;
  vibe: string;
  headingFont: PackHeadingFont;
  bodyFont: PackBodyFont;
}

export const CURATED_FONT_PAIRINGS: readonly CuratedFontPairing[] = [
  {
    id: 'corporate',
    label: 'Modern Corporate',
    vibe: 'Crisp & geometric',
    headingFont: 'Montserrat',
    bodyFont: 'Inter',
  },
  {
    id: 'executive',
    label: 'Executive Serif',
    vibe: 'Editorial luxury',
    headingFont: 'Playfair Display',
    bodyFont: 'Inter',
  },
  {
    id: 'tech',
    label: 'Tech Minimal',
    vibe: 'Sharp & contemporary',
    headingFont: 'Space Grotesk',
    bodyFont: 'DM Sans',
  },
  {
    id: 'legal',
    label: 'Legal Classic',
    vibe: 'Formal & authoritative',
    headingFont: 'Libre Baskerville',
    bodyFont: 'Source Sans 3',
  },
  {
    id: 'financial',
    label: 'Financial Ledger',
    vibe: 'Tabular & technical',
    headingFont: 'IBM Plex Sans',
    bodyFont: 'IBM Plex Mono',
  },
  {
    id: 'boutique',
    label: 'Boutique Studio',
    vibe: 'Warm & refined',
    headingFont: 'Cormorant Garamond',
    bodyFont: 'Lato',
  },
  {
    id: 'friendly',
    label: 'Friendly Modern',
    vibe: 'Approachable SaaS',
    headingFont: 'Poppins',
    bodyFont: 'Nunito',
  },
  {
    id: 'editorial',
    label: 'Editorial Press',
    vibe: 'Readable & classic',
    headingFont: 'Merriweather',
    bodyFont: 'Work Sans',
  },
];

/* -------------------------------------------------------------------------- */
/*  HSL / Hex Color Math                                                      */
/* -------------------------------------------------------------------------- */

function hexToRgbTuple(hex: string): [number, number, number] {
  const clean = hex.replace('#', '').trim();
  const full =
    clean.length === 3
      ? clean
          .split('')
          .map((c) => c + c)
          .join('')
      : clean.padEnd(6, '0').slice(0, 6);
  const n = Number.parseInt(full, 16);
  if (Number.isNaN(n)) return [16, 50, 84];
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}

function rgbToHex(r: number, g: number, b: number): string {
  const clamp = (v: number) => Math.max(0, Math.min(255, Math.round(v)));
  return (
    '#' +
    [clamp(r), clamp(g), clamp(b)]
      .map((v) => v.toString(16).padStart(2, '0'))
      .join('')
      .toUpperCase()
  );
}

function rgbToHsl(r: number, g: number, b: number): [number, number, number] {
  const rn = r / 255;
  const gn = g / 255;
  const bn = b / 255;
  const max = Math.max(rn, gn, bn);
  const min = Math.min(rn, gn, bn);
  const l = (max + min) / 2;
  let h = 0;
  let s = 0;

  if (max !== min) {
    const d = max - min;
    s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
    switch (max) {
      case rn:
        h = (gn - bn) / d + (gn < bn ? 6 : 0);
        break;
      case gn:
        h = (bn - rn) / d + 2;
        break;
      case bn:
        h = (rn - gn) / d + 4;
        break;
    }
    h *= 60;
  }

  return [h, s * 100, l * 100];
}

function hslToHex(h: number, s: number, l: number): string {
  const hn = ((h % 360) + 360) % 360;
  const sn = Math.max(0, Math.min(100, s)) / 100;
  const ln = Math.max(0, Math.min(100, l)) / 100;

  const c = (1 - Math.abs(2 * ln - 1)) * sn;
  const x = c * (1 - Math.abs(((hn / 60) % 2) - 1));
  const m = ln - c / 2;

  let r = 0;
  let g = 0;
  let b = 0;
  if (hn < 60) [r, g, b] = [c, x, 0];
  else if (hn < 120) [r, g, b] = [x, c, 0];
  else if (hn < 180) [r, g, b] = [0, c, x];
  else if (hn < 240) [r, g, b] = [0, x, c];
  else if (hn < 300) [r, g, b] = [x, 0, c];
  else [r, g, b] = [c, 0, x];

  return rgbToHex((r + m) * 255, (g + m) * 255, (b + m) * 255);
}

function bestTextForBg(bgHex: string, lightChoice = '#FFFFFF', darkChoice = '#0F172A'): string {
  const lightRatio = contrastRatio(lightChoice, bgHex) ?? 1;
  const darkRatio = contrastRatio(darkChoice, bgHex) ?? 1;
  return lightRatio >= darkRatio ? lightChoice : darkChoice;
}

/**
 * Generates a complete, balanced, WCAG-AA-accessible BrandThemePalette from a single
 * seed brand color in either Light or Dark mode.
 */
export function generatePaletteFromColor(brandHex: string, mode: ThemeMode): BrandThemePalette {
  const [r, g, b] = hexToRgbTuple(brandHex);
  const [h, s, l] = rgbToHsl(r, g, b);
  const accentSat = Math.max(28, Math.min(82, s));

  if (mode === 'dark') {
    const pageBg = hslToHex(h, Math.min(26, s * 0.45), 9);
    const cardBg = hslToHex(h, Math.min(24, s * 0.42), 14);
    const inputFill = hslToHex(h, Math.min(22, s * 0.4), 19);
    const border = hslToHex(h, Math.min(22, s * 0.4), 28);
    const accent = hslToHex(h, accentSat, Math.max(54, Math.min(68, l < 45 ? 60 : l)));
    const cardHeaderBg = accent;
    const cardHeaderText = bestTextForBg(cardHeaderBg, '#F8FAFC', '#0B1117');
    const primaryText = hslToHex(h, Math.min(18, s * 0.25), 94);
    const mutedText = hslToHex(h, Math.min(16, s * 0.25), 72);

    return {
      pageBg,
      cardBg,
      cardHeaderBg,
      cardHeaderText,
      border,
      primaryText,
      mutedText,
      accent,
      inputFill,
    };
  }

  // Light mode
  const pageBg = '#FFFFFF';
  const cardBg = hslToHex(h, Math.min(24, s * 0.35), 97);
  const inputFill = hslToHex(h, Math.min(26, s * 0.4), 95);
  const border = hslToHex(h, Math.min(22, s * 0.35), 82);
  const cardHeaderBg = hslToHex(h, Math.min(58, Math.max(18, s)), Math.min(34, Math.max(18, l)));
  const cardHeaderText = bestTextForBg(cardHeaderBg, '#FFFFFF', '#0F172A');
  const primaryText = hslToHex(h, Math.min(38, s * 0.55), 16);
  const mutedText = hslToHex(h, Math.min(22, s * 0.35), 42);
  const accent = hslToHex(h, accentSat, Math.max(36, Math.min(54, l)));

  return {
    pageBg,
    cardBg,
    cardHeaderBg,
    cardHeaderText,
    border,
    primaryText,
    mutedText,
    accent,
    inputFill,
  };
}

/**
 * Extracts a dominant brand hex color from an image data URL / object URL using an offscreen canvas.
 * Prefers saturated non-white/non-black brand colors, falling back to the most prominent dark tone.
 */
export async function extractDominantColorFromImage(imageUrl: string): Promise<string | null> {
  if (typeof window === 'undefined' || typeof document === 'undefined') return null;

  return new Promise((resolve) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => {
      try {
        const size = 48;
        const canvas = document.createElement('canvas');
        canvas.width = size;
        canvas.height = size;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          resolve(null);
          return;
        }
        ctx.drawImage(img, 0, 0, size, size);
        const { data } = ctx.getImageData(0, 0, size, size);

        const vibrantBuckets = new Map<
          string,
          { count: number; r: number; g: number; b: number; weight: number }
        >();
        const neutralBuckets = new Map<
          string,
          { count: number; r: number; g: number; b: number }
        >();

        for (let i = 0; i < data.length; i += 4) {
          const r = data[i] ?? 0;
          const g = data[i + 1] ?? 0;
          const b = data[i + 2] ?? 0;
          const a = data[i + 3] ?? 0;
          if (a < 140) continue;

          const [, s, l] = rgbToHsl(r, g, b);
          // Skip pure white / near-white backgrounds
          if (l > 92) continue;

          const key = `${Math.floor(r / 24)}_${Math.floor(g / 24)}_${Math.floor(b / 24)}`;
          if (s >= 18 && l >= 12 && l <= 84) {
            const cur = vibrantBuckets.get(key) ?? { count: 0, r: 0, g: 0, b: 0, weight: 0 };
            cur.count += 1;
            cur.r += r;
            cur.g += g;
            cur.b += b;
            cur.weight += 1 + s / 50;
            vibrantBuckets.set(key, cur);
          } else if (l < 82) {
            const cur = neutralBuckets.get(key) ?? { count: 0, r: 0, g: 0, b: 0 };
            cur.count += 1;
            cur.r += r;
            cur.g += g;
            cur.b += b;
            neutralBuckets.set(key, cur);
          }
        }

        let bestHex: string | null = null;
        let bestScore = -1;
        for (const bucket of vibrantBuckets.values()) {
          if (bucket.weight > bestScore) {
            bestScore = bucket.weight;
            bestHex = rgbToHex(
              bucket.r / bucket.count,
              bucket.g / bucket.count,
              bucket.b / bucket.count,
            );
          }
        }

        if (!bestHex) {
          let bestCount = -1;
          for (const bucket of neutralBuckets.values()) {
            if (bucket.count > bestCount) {
              bestCount = bucket.count;
              bestHex = rgbToHex(
                bucket.r / bucket.count,
                bucket.g / bucket.count,
                bucket.b / bucket.count,
              );
            }
          }
        }

        resolve(bestHex);
      } catch {
        resolve(null);
      }
    };
    img.onerror = () => resolve(null);
    img.src = imageUrl;
  });
}
