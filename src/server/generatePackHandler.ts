import type { Request, Response } from 'express';
import { GoogleGenAI } from '@google/genai';
import { z } from 'zod';
import {
  GeneratedFormPackPayloadSchema,
  type BrandTheme,
  type ColSpan,
  type PackAestheticName,
} from '../types/formPack.ts';

const GeneratePackRequestSchema = z.object({
  industry: z
    .string()
    .trim()
    .min(2, 'Please enter an industry or niche')
    .max(120, 'Industry name is too long'),
  companyName: z
    .string()
    .trim()
    .min(2, 'Please enter a company name')
    .max(80, 'Company name is too long'),
  aesthetic: z.enum([
    'Corporate Navy & Amber',
    'Dark Luxury Gold',
    'Modern Slate & Teal',
    'Warm Minimal Neutral',
    'Botanical Sage & Charcoal',
    'Executive Crimson & Slate',
  ]),
  pageCount: z.coerce.number().int().min(3).max(6),
});

const AESTHETIC_THEME_BASES: Record<
  PackAestheticName,
  Omit<BrandTheme, 'companyName' | 'tagline' | 'contactLine'>
> = {
  'Corporate Navy & Amber': {
    mode: 'light',
    headingFont: 'Montserrat',
    bodyFont: 'Inter',
    inputStyle: 'bordered_cell',
    cornerAccent: 'diagonal_ribbons',
    palette: {
      pageBg: '#FFFFFF',
      cardBg: '#F7F9FC',
      cardHeaderBg: '#103254',
      cardHeaderText: '#FFFFFF',
      border: '#CBD5E1',
      primaryText: '#103254',
      mutedText: '#5B6B7C',
      accent: '#F2A922',
      inputFill: '#F8FAFC',
    },
  },
  'Dark Luxury Gold': {
    mode: 'dark',
    headingFont: 'Plus Jakarta Sans',
    bodyFont: 'DM Sans',
    inputStyle: 'shaded_box',
    cornerAccent: 'bottom_bar',
    palette: {
      pageBg: '#0F161B',
      cardBg: '#162129',
      cardHeaderBg: '#C8A461',
      cardHeaderText: '#0F161B',
      border: '#2B3A45',
      primaryText: '#F4EFE8',
      mutedText: '#9AA8B3',
      accent: '#C8A461',
      inputFill: '#1B2832',
    },
  },
  'Modern Slate & Teal': {
    mode: 'light',
    headingFont: 'Plus Jakarta Sans',
    bodyFont: 'Inter',
    inputStyle: 'shaded_box',
    cornerAccent: 'diagonal_ribbons',
    palette: {
      pageBg: '#FFFFFF',
      cardBg: '#F4F8F9',
      cardHeaderBg: '#132A36',
      cardHeaderText: '#FFFFFF',
      border: '#C5D6DD',
      primaryText: '#132A36',
      mutedText: '#546A76',
      accent: '#1A8F99',
      inputFill: '#EEF5F7',
    },
  },
  'Warm Minimal Neutral': {
    mode: 'light',
    headingFont: 'Cormorant Garamond',
    bodyFont: 'DM Sans',
    inputStyle: 'underline',
    cornerAccent: 'none',
    palette: {
      pageBg: '#F8F5F0',
      cardBg: '#EFEAE2',
      cardHeaderBg: '#2B2420',
      cardHeaderText: '#F8F5F0',
      border: '#D6CEC4',
      primaryText: '#2B2420',
      mutedText: '#7A6F68',
      accent: '#9C7A54',
      inputFill: '#FBF9F6',
    },
  },
  'Botanical Sage & Charcoal': {
    mode: 'light',
    headingFont: 'Cormorant Garamond',
    bodyFont: 'DM Sans',
    inputStyle: 'underline',
    cornerAccent: 'bottom_bar',
    palette: {
      pageBg: '#F7F8F5',
      cardBg: '#EDF1EA',
      cardHeaderBg: '#1F362C',
      cardHeaderText: '#F7F8F5',
      border: '#C9D4C5',
      primaryText: '#1F362C',
      mutedText: '#5A6D62',
      accent: '#6B8F71',
      inputFill: '#FAFBF9',
    },
  },
  'Executive Crimson & Slate': {
    mode: 'light',
    headingFont: 'Montserrat',
    bodyFont: 'Inter',
    inputStyle: 'bordered_cell',
    cornerAccent: 'diagonal_ribbons',
    palette: {
      pageBg: '#FFFFFF',
      cardBg: '#F8F9FA',
      cardHeaderBg: '#182026',
      cardHeaderText: '#FFFFFF',
      border: '#CBD2D9',
      primaryText: '#182026',
      mutedText: '#52606D',
      accent: '#C0392B',
      inputFill: '#F4F6F8',
    },
  },
};

function createGeminiClient(): GoogleGenAI | null {
  const apiKey = process.env.GEMINI_API_KEY?.trim();
  if (!apiKey || apiKey === 'MY_GEMINI_API_KEY') return null;
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });
}

function slugId(raw: unknown, fallback: string): string {
  if (typeof raw !== 'string' || !raw.trim()) return fallback;
  const cleaned = raw
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9_.-]+/g, '_')
    .replace(/^_+|_+$/g, '');
  return cleaned || fallback;
}

function nonEmpty(raw: unknown, fallback: string): string {
  return typeof raw === 'string' && raw.trim() ? raw.trim() : fallback;
}

function clampString(raw: unknown, maxLen: number, fallback: string): string {
  const s = nonEmpty(raw, fallback);
  return s.length <= maxLen ? s : s.slice(0, maxLen).trimEnd();
}

function normalizeHex(raw: unknown, fallback: string): string {
  if (typeof raw !== 'string') return fallback;
  const t = raw.trim();
  const h = t.startsWith('#') ? t : `#${t}`;
  return /^#[0-9A-Fa-f]{6}$/.test(h) ? h.toUpperCase() : fallback;
}

function toColSpan(raw: unknown, fallback: ColSpan): ColSpan {
  const n = Math.round(Number(raw));
  if (Number.isFinite(n) && n >= 1 && n <= 12) return n as ColSpan;
  return fallback;
}

function normalizeBlock(raw: unknown, prefix: string): unknown | null {
  if (!raw || typeof raw !== 'object') return null;
  const b = raw as Record<string, unknown>;
  const type = b.type;

  switch (type) {
    case 'field_grid': {
      const cols = b.columns === 1 || b.columns === 4 ? b.columns : 2;
      const fieldsRaw = Array.isArray(b.fields) ? b.fields : [];
      const fields = fieldsRaw
        .map((item, idx) => {
          if (!item || typeof item !== 'object') return null;
          const f = item as Record<string, unknown>;
          const fType =
            f.type === 'date' ||
            f.type === 'number' ||
            f.type === 'phone' ||
            f.type === 'email'
              ? f.type
              : 'text';
          return {
            name: slugId(f.name, `${prefix}_f${idx + 1}`),
            label: nonEmpty(f.label, `Field ${idx + 1}`),
            type: fType,
            ...(typeof f.inlineLabel === 'boolean'
              ? { inlineLabel: f.inlineLabel }
              : {}),
          };
        })
        .filter(Boolean);
      if (fields.length === 0) return null;
      return { type: 'field_grid', columns: cols, fields };
    }

    case 'checkbox_group': {
      const layout =
        b.layout === 'inline' ||
        b.layout === 'grid_2' ||
        b.layout === 'grid_4' ||
        b.layout === 'vertical'
          ? b.layout
          : 'grid_2';
      const optsRaw = Array.isArray(b.options) ? b.options : [];
      const options = optsRaw
        .map((item, idx) => {
          if (typeof item === 'string' && item.trim()) {
            return { label: item.trim() };
          }
          if (!item || typeof item !== 'object') return null;
          const o = item as Record<string, unknown>;
          return {
            label: nonEmpty(o.label, `Option ${idx + 1}`),
            ...(o.hasFillLine === true ? { hasFillLine: true } : {}),
          };
        })
        .filter(Boolean);
      if (options.length === 0) return null;
      const prompt =
        typeof b.prompt === 'string' && b.prompt.trim()
          ? b.prompt.trim()
          : undefined;
      return {
        type: 'checkbox_group',
        ...(prompt ? { prompt } : {}),
        layout,
        options,
      };
    }

    case 'matrix_checklist': {
      const cols = (Array.isArray(b.columns) ? b.columns : ['Pass', 'N/A'])
        .map((c) => (typeof c === 'string' ? c.trim() : ''))
        .filter(Boolean)
        .slice(0, 4);
      const items = (Array.isArray(b.items) ? b.items : [])
        .map((i) => (typeof i === 'string' ? i.trim() : ''))
        .filter(Boolean);
      if (items.length === 0) return null;
      return {
        type: 'matrix_checklist',
        columns: cols.length > 0 ? cols : ['Pass', 'N/A'],
        items,
      };
    }

    case 'fillable_table': {
      const colsRaw = Array.isArray(b.columns) ? b.columns : [];
      const rawCount = Math.round(Number(b.rowCount));
      const rowCount =
        Number.isFinite(rawCount) && rawCount >= 1
          ? Math.min(12, rawCount)
          : 5;

      const parsedCols = colsRaw
        .map((item, idx) => {
          if (!item || typeof item !== 'object') return null;
          const c = item as Record<string, unknown>;
          const align =
            c.align === 'center' || c.align === 'right' ? c.align : 'left';
          const rawW = Number(c.widthPct);
          const widthPct =
            Number.isFinite(rawW) && rawW >= 8 && rawW <= 85 ? rawW : 25;
          const prefilled = Array.isArray(c.prefilledValues)
            ? c.prefilledValues.map((v) =>
                typeof v === 'string' ? v.trim() : '',
              )
            : undefined;
          return {
            header: nonEmpty(c.header, `Column ${idx + 1}`),
            widthPct,
            align,
            ...(prefilled && prefilled.some(Boolean)
              ? { prefilledValues: prefilled }
              : {}),
          };
        })
        .filter((c): c is NonNullable<typeof c> => c !== null)
        .slice(0, 6);

      if (parsedCols.length === 0) return null;

      // Normalize widthPct cleanly to sum to 100
      const sum = parsedCols.reduce((acc, c) => acc + c.widthPct, 0) || 100;
      let running = 0;
      const normalizedCols = parsedCols.map((c, idx) => {
        if (idx === parsedCols.length - 1) {
          return { ...c, widthPct: Math.max(8, 100 - running) };
        }
        const scaled = Math.max(8, Math.round((c.widthPct / sum) * 100));
        running += scaled;
        return { ...c, widthPct: scaled };
      });

      return {
        type: 'fillable_table',
        columns: normalizedCols,
        rowCount,
      };
    }

    case 'totals_stack': {
      const rowsRaw = Array.isArray(b.rows) ? b.rows : [];
      const rows = rowsRaw
        .map((item, idx) => {
          if (!item || typeof item !== 'object') return null;
          const r = item as Record<string, unknown>;
          return {
            label: nonEmpty(r.label, `Row ${idx + 1}`),
            fieldName: slugId(r.fieldName, `${prefix}_tot_${idx + 1}`),
            ...(r.highlight === true ? { highlight: true } : {}),
          };
        })
        .filter(Boolean);
      if (rows.length === 0) return null;
      return { type: 'totals_stack', rows };
    }

    case 'ruled_notes': {
      const lc = Math.round(Number(b.lineCount));
      const lineCount =
        Number.isFinite(lc) && lc >= 2 ? Math.min(10, lc) : 4;
      const mode = b.mode === 'open_box' ? 'open_box' : 'lined';
      return {
        type: 'ruled_notes',
        lineCount,
        fieldName: slugId(b.fieldName, `${prefix}_notes`),
        mode,
      };
    }

    case 'numbered_clauses': {
      const badgeStyle =
        b.badgeStyle === 'plain_number' ? 'plain_number' : 'circle';
      const itemsRaw = Array.isArray(b.items) ? b.items : [];
      const items = itemsRaw
        .map((item, idx) => {
          if (!item || typeof item !== 'object') return null;
          const it = item as Record<string, unknown>;
          return {
            number: nonEmpty(it.number, String(idx + 1)),
            title: nonEmpty(it.title, `Clause ${idx + 1}`),
            body: nonEmpty(
              it.body,
              'Client acknowledges and agrees to the terms outlined in this section.',
            ),
            ...(it.includeCheckbox === true ? { includeCheckbox: true } : {}),
          };
        })
        .filter(Boolean);
      if (items.length === 0) return null;
      const introText =
        typeof b.introText === 'string' && b.introText.trim()
          ? b.introText.trim()
          : undefined;
      return {
        type: 'numbered_clauses',
        ...(introText ? { introText } : {}),
        badgeStyle,
        items,
      };
    }

    case 'signature_row': {
      const signersRaw = Array.isArray(b.signers) ? b.signers : [];
      const signers = signersRaw
        .map((item, idx) => {
          if (!item || typeof item !== 'object') return null;
          const s = item as Record<string, unknown>;
          return {
            label: nonEmpty(
              s.label,
              idx === 0 ? 'Client Signature' : 'Authorized Representative',
            ),
            includeDate: s.includeDate !== false,
          };
        })
        .filter(Boolean)
        .slice(0, 3);
      if (signers.length === 0) return null;
      return { type: 'signature_row', signers };
    }

    default:
      return null;
  }
}

function normalizeGeneratedPackPayload(
  raw: unknown,
  req: {
    industry: string;
    companyName: string;
    aesthetic: PackAestheticName;
    pageCount: number;
  },
): unknown {
  if (!raw || typeof raw !== 'object') return raw;
  const obj = raw as Record<string, unknown>;
  const packRaw =
    obj.pack && typeof obj.pack === 'object'
      ? (obj.pack as Record<string, unknown>)
      : null;
  const mkRaw =
    obj.marketplaceKit && typeof obj.marketplaceKit === 'object'
      ? (obj.marketplaceKit as Record<string, unknown>)
      : null;
  if (!packRaw || !mkRaw) return raw;

  const baseTheme = AESTHETIC_THEME_BASES[req.aesthetic];
  const rawTheme =
    packRaw.theme && typeof packRaw.theme === 'object'
      ? (packRaw.theme as Record<string, unknown>)
      : {};

  const normalizedTheme: BrandTheme = {
    companyName: nonEmpty(rawTheme.companyName, req.companyName),
    tagline: nonEmpty(rawTheme.tagline, `${req.industry} Operational Forms`),
    contactLine: nonEmpty(
      rawTheme.contactLine,
      `(555) 234-8910  |  hello@${slugId(req.companyName, 'studio').replace(/_/g, '')}.com`,
    ),
    mode: baseTheme.mode,
    headingFont: baseTheme.headingFont,
    bodyFont: baseTheme.bodyFont,
    inputStyle: baseTheme.inputStyle,
    cornerAccent: baseTheme.cornerAccent,
    palette: { ...baseTheme.palette },
  };

  const pagesRaw = Array.isArray(packRaw.pages) ? packRaw.pages : [];
  const validHeaders = new Set([
    'photo_hero_split',
    'logo_split_header',
    'dark_emblem_hero',
    'compact_banner',
    'ribbon_title_bar',
  ]);
  const validFooters = new Set(['none', 'motif_divider', 'diagonal_wave']);
  const validVariants = new Set([
    'header_bar_card',
    'tinted_callout',
    'frameless',
    'strip_bar',
  ]);

  const normalizedPages = pagesRaw
    .slice(0, req.pageCount)
    .map((pageItem, pIdx) => {
      if (!pageItem || typeof pageItem !== 'object') return null;
      const p = pageItem as Record<string, unknown>;
      const rowsRaw = Array.isArray(p.rows) ? p.rows : [];

      const normalizedRows = rowsRaw
        .map((rowItem, rIdx) => {
          if (!rowItem || typeof rowItem !== 'object') return null;
          const r = rowItem as Record<string, unknown>;
          const colsRaw = Array.isArray(r.columns) ? r.columns : [];

          const parsedCols = colsRaw
            .slice(0, 2)
            .map((colItem, cIdx) => {
              if (!colItem || typeof colItem !== 'object') return null;
              const col = colItem as Record<string, unknown>;
              const cardsRaw = Array.isArray(col.cards) ? col.cards : [];

              const normalizedCards = cardsRaw
                .map((cardItem, kIdx) => {
                  if (!cardItem || typeof cardItem !== 'object') return null;
                  const card = cardItem as Record<string, unknown>;
                  const blocksRaw = Array.isArray(card.blocks)
                    ? card.blocks
                    : [];
                  const blocks = blocksRaw
                    .map((bl, bIdx) =>
                      normalizeBlock(
                        bl,
                        `p${pIdx + 1}_r${rIdx + 1}_c${cIdx + 1}_k${kIdx + 1}_b${bIdx + 1}`,
                      ),
                    )
                    .filter(Boolean);
                  if (blocks.length === 0) return null;
                  const title =
                    typeof card.title === 'string' && card.title.trim()
                      ? card.title.trim()
                      : undefined;
                  return {
                    id: slugId(
                      card.id,
                      `p${pIdx + 1}_r${rIdx + 1}_c${cIdx + 1}_k${kIdx + 1}`,
                    ),
                    ...(title ? { title } : {}),
                    variant: validVariants.has(String(card.variant))
                      ? card.variant
                      : 'header_bar_card',
                    blocks,
                  };
                })
                .filter(Boolean);

              if (normalizedCards.length === 0) return null;
              return {
                colSpan: toColSpan(col.colSpan, colsRaw.length === 1 ? 12 : 6),
                cards: normalizedCards,
              };
            })
            .filter((c): c is NonNullable<typeof c> => c !== null);

          if (parsedCols.length === 0) return null;

          // Ensure row column spans always equal 12
          if (parsedCols.length === 1) {
            parsedCols[0].colSpan = 12;
          } else {
            const left = Math.min(8, Math.max(4, parsedCols[0].colSpan)) as ColSpan;
            parsedCols[0].colSpan = left;
            parsedCols[1].colSpan = (12 - left) as ColSpan;
          }

          return {
            id: slugId(r.id, `p${pIdx + 1}_r${rIdx + 1}`),
            columns: parsedCols,
          };
        })
        .filter(Boolean);

      if (normalizedRows.length === 0) return null;

      // Preserve optional dark-mode override on secondary pages if generated cleanly
      let themeOverrides: Record<string, unknown> | undefined;
      if (p.themeOverrides && typeof p.themeOverrides === 'object') {
        const ov = p.themeOverrides as Record<string, unknown>;
        const ovMode =
          ov.mode === 'dark' || ov.mode === 'light' ? ov.mode : undefined;
        if (ovMode && ovMode !== normalizedTheme.mode) {
          themeOverrides =
            ovMode === 'dark'
              ? {
                  mode: 'dark',
                  palette: {
                    pageBg: '#0F161B',
                    cardBg: '#162129',
                    cardHeaderBg: normalizedTheme.palette.accent,
                    cardHeaderText: '#0F161B',
                    border: '#2B3A45',
                    primaryText: '#F4EFE8',
                    mutedText: '#9AA8B3',
                    accent: normalizedTheme.palette.accent,
                    inputFill: '#1B2832',
                  },
                }
              : {
                  mode: 'light',
                  palette: {
                    pageBg: '#FFFFFF',
                    cardBg: '#F7F9FC',
                    cardHeaderBg: '#122938',
                    cardHeaderText: '#FFFFFF',
                    border: '#CBD5E1',
                    primaryText: '#122938',
                    mutedText: '#5B6B7C',
                    accent: normalizeHex(
                      (ov.palette as Record<string, unknown> | undefined)
                        ?.accent,
                      normalizedTheme.palette.accent,
                    ),
                    inputFill: '#F4F7FA',
                  },
                };
        }
      }

      const defaultHeader =
        baseTheme.mode === 'dark'
          ? pIdx === 0
            ? 'photo_hero_split'
            : 'dark_emblem_hero'
          : pIdx === 0
            ? 'logo_split_header'
            : 'ribbon_title_bar';

      const subtitle =
        typeof p.subtitle === 'string' && p.subtitle.trim()
          ? p.subtitle.trim()
          : undefined;

      return {
        id: slugId(p.id, `page_${pIdx + 1}`),
        title: nonEmpty(p.title, `Operational Form ${pIdx + 1}`),
        ...(subtitle ? { subtitle } : {}),
        size: 'letter',
        headerStyle: validHeaders.has(String(p.headerStyle))
          ? p.headerStyle
          : defaultHeader,
        footerStyle: validFooters.has(String(p.footerStyle))
          ? p.footerStyle
          : baseTheme.cornerAccent === 'diagonal_ribbons'
            ? 'diagonal_wave'
            : 'motif_divider',
        showHeroPhoto: p.headerStyle === 'photo_hero_split',
        ...(themeOverrides ? { themeOverrides } : {}),
        rows: normalizedRows,
      };
    })
    .filter(Boolean);

  // Normalize Marketplace Listing Kit (strict Etsy/Gumroad 140-char title & 13 tags <= 20 chars)
  const rawTags = Array.isArray(mkRaw.tags) ? mkRaw.tags : [];
  const tags: string[] = [];
  const seen = new Set<string>();

  for (const t of rawTags) {
    if (typeof t !== 'string') continue;
    const cleaned = clampString(t.replace(/,/g, ''), 20, '').toLowerCase();
    if (cleaned && !seen.has(cleaned)) {
      seen.add(cleaned);
      tags.push(cleaned);
    }
    if (tags.length === 13) break;
  }

  const nicheShort = req.industry
    .toLowerCase()
    .replace(/[^a-z0-9 ]+/g, '')
    .split(/\s+/)
    .slice(0, 2)
    .join(' ')
    .slice(0, 14)
    .trim();

  const fallbackTags = [
    `${nicheShort} forms`.slice(0, 20),
    `${nicheShort} bundle`.slice(0, 20),
    'fillable pdf forms',
    'client intake form',
    'service agreement',
    'work order template',
    'estimate quote pdf',
    'invoice template',
    'inspection checklist',
    'liability waiver pdf',
    'small business kit',
    'printable form pack',
    'editable pdf bundle',
  ];

  for (const fb of fallbackTags) {
    if (tags.length >= 13) break;
    const cleaned = fb.trim().slice(0, 20);
    if (cleaned && !seen.has(cleaned)) {
      seen.add(cleaned);
      tags.push(cleaned);
    }
  }

  const rawDelivery =
    mkRaw.buyerDeliverySheet && typeof mkRaw.buyerDeliverySheet === 'object'
      ? (mkRaw.buyerDeliverySheet as Record<string, unknown>)
      : {};

  const pageTitles = normalizedPages
    .map((p) => (p as { title: string }).title)
    .filter(Boolean);

  const includedFilesRaw = Array.isArray(rawDelivery.includedFiles)
    ? rawDelivery.includedFiles
        .map((x) => (typeof x === 'string' ? x.trim() : ''))
        .filter(Boolean)
    : [];
  const quickStartRaw = Array.isArray(rawDelivery.quickStartSteps)
    ? rawDelivery.quickStartSteps
        .map((x) => (typeof x === 'string' ? x.trim() : ''))
        .filter(Boolean)
    : [];

  return {
    pack: {
      id: `ai_${slugId(req.companyName, 'pack')}_${Date.now().toString(36)}`,
      name: nonEmpty(packRaw.name, `${req.industry} Operational Pack`),
      industry: req.industry,
      description: nonEmpty(
        packRaw.description,
        `${req.pageCount}-page branded operational form pack for ${req.companyName} (${req.industry}).`,
      ),
      theme: normalizedTheme,
      pages: normalizedPages,
    },
    marketplaceKit: {
      industry: req.industry,
      companyName: req.companyName,
      aesthetic: req.aesthetic,
      seoTitle: clampString(
        mkRaw.seoTitle,
        140,
        `${req.industry} Business Forms Bundle | Fillable PDF Estimate, Work Order, Waiver & Checklist | ${req.pageCount}-Page Pack`,
      ),
      tags: tags.slice(0, 13),
      description: nonEmpty(
        mkRaw.description,
        `Complete ${req.pageCount}-page ${req.industry} operational form pack designed for instant client onboarding, estimates, field work orders, and signed service agreements.`,
      ),
      buyerDeliverySheet: {
        headline: nonEmpty(
          rawDelivery.headline,
          `Thank You for Purchasing the ${req.industry} Operational Form Pack`,
        ),
        welcomeNote: nonEmpty(
          rawDelivery.welcomeNote,
          `Your ${req.pageCount}-page fillable PDF and print-ready HTML templates are ready for immediate use across desktop, tablet, and print.`,
        ),
        includedFiles:
          includedFilesRaw.length > 0
            ? includedFilesRaw
            : pageTitles.map((t, i) => `Page ${i + 1}: ${t} (US Letter 8.5×11")`),
        quickStartSteps:
          quickStartRaw.length > 0
            ? quickStartRaw
            : [
                'Open the Fillable PDF in Adobe Acrobat Reader, Apple Preview, or any modern browser to type directly into every field and checkbox.',
                'Open the Print-Ready HTML file in Chrome or Safari for automatic line-item & totals math, then click "Print / Save PDF".',
                'Keep a blank master copy saved in your cloud folder before duplicating for each new client job.',
              ],
        licenseSummary: nonEmpty(
          rawDelivery.licenseSummary,
          'Single-business commercial license: unlimited internal and client use for your own company. Reselling, redistributing, or sharing the blank template files is prohibited.',
        ),
        supportNote: nonEmpty(
          rawDelivery.supportNote,
          'Need help opening or printing your templates? Reply via your marketplace order message and we will respond within 1 business day.',
        ),
      },
    },
  };
}

const SYSTEM_INSTRUCTION = `You are a Principal Brand Systems Architect and Operational Forms Designer for FormForge Studio.
Return ONLY valid JSON (no markdown fences, no commentary) matching this exact schema:

{
  "pack": {
    "id": "string",
    "name": "string (e.g. 'Mobile Auto Detailing Operations Pack')",
    "industry": "string",
    "description": "string (1 crisp sentence)",
    "theme": {
      "companyName": "string",
      "tagline": "string (3-6 punchy words)",
      "contactLine": "string (realistic phone | email | website)"
    },
    "pages": [
      {
        "id": "string",
        "title": "string (e.g. 'Client Intake & Service Estimate')",
        "subtitle": "string (short descriptive line)",
        "size": "letter",
        "headerStyle": "photo_hero_split" | "logo_split_header" | "dark_emblem_hero" | "compact_banner" | "ribbon_title_bar",
        "footerStyle": "diagonal_wave" | "motif_divider" | "none",
        "showHeroPhoto": true | false,
        "themeOverrides": { "mode": "dark" } (OPTIONAL — only use if making Page 4 a dramatic dark checklist in a light pack),
        "rows": [
          {
            "id": "string",
            "columns": [
              {
                "colSpan": 12 | 6 | 7 | 5 | 8 | 4,
                "cards": [
                  {
                    "id": "string",
                    "title": "string (section header bar title)",
                    "variant": "header_bar_card" | "tinted_callout" | "frameless" | "strip_bar",
                    "blocks": [ ...FormBlock ]
                  }
                ]
              }
            ]
          }
        ]
      }
    ]
  },
  "marketplaceKit": {
    "industry": "string",
    "companyName": "string",
    "aesthetic": "string",
    "seoTitle": "string (MAX 140 characters, high-converting Etsy/Gumroad SEO title)",
    "tags": ["EXACTLY 13 unique lowercase strings, EACH <= 20 characters"],
    "description": "string (polished Etsy/Gumroad listing copy with sections: WHAT'S INCLUDED, PERFECT FOR, HOW IT WORKS, LICENSE)",
    "buyerDeliverySheet": {
      "headline": "string",
      "welcomeNote": "string (2-3 sentences)",
      "includedFiles": ["4-6 concise bullet items listing each page/file included"],
      "quickStartSteps": ["3-4 concise buyer steps for Fillable PDF & Print-Ready HTML"],
      "licenseSummary": "string (commercial use + legal template disclaimer)",
      "supportNote": "string"
    }
  }
}

Allowed FormBlock variants (strict discriminated union on "type"):
1. { "type": "field_grid", "columns": 1 | 2 | 4, "fields": [{ "name": "snake_case_id", "label": "string", "type": "text" | "date" | "number" | "phone" | "email", "inlineLabel": true | false }] }
2. { "type": "checkbox_group", "prompt": "optional string", "layout": "inline" | "grid_2" | "grid_4" | "vertical", "options": [{ "label": "string", "hasFillLine": true | false }] }
3. { "type": "matrix_checklist", "columns": ["Pass", "N/A"], "items": ["5-8 niche-specific inspection items"] }
4. { "type": "fillable_table", "rowCount": 4..8, "columns": [{ "header": "string", "widthPct": number, "align": "left" | "center" | "right", "prefilledValues": ["optional prefilled labels for col 0"] }] }
   (IMPORTANT: widthPct values across columns MUST sum to 100. For estimate/invoice tables, include columns like "Service / Description" (50%), "Qty" (12%), "Rate" (18%), "Amount" (20%) so auto-totals work!)
5. { "type": "totals_stack", "rows": [{ "label": "Subtotal", "fieldName": "subtotal" }, { "label": "Tax (%)", "fieldName": "tax" }, { "label": "Deposit", "fieldName": "deposit" }, { "label": "Total Due", "fieldName": "total_due", "highlight": true }] }
6. { "type": "ruled_notes", "lineCount": 3..6, "fieldName": "snake_case_id", "mode": "lined" | "open_box" }
7. { "type": "numbered_clauses", "introText": "optional intro", "badgeStyle": "circle" | "plain_number", "items": [{ "number": "1", "title": "string", "body": "2-3 sentence realistic clause", "includeCheckbox": true | false }] }
8. { "type": "signature_row", "signers": [{ "label": "Client Signature", "includeDate": true }, { "label": "Authorized Representative", "includeDate": true }] }

Layout & Density Rules (CRITICAL for single-page 8.5x11 fit):
- Every GridRow's columns MUST have colSpans summing to 12 (e.g., [12], [6, 6], [7, 5], or [8, 4]).
- Design each page to fit comfortably on ONE US Letter page (typically 3-4 rows per page, rich and operational without overflowing).
- Page Blueprints by Page Number:
  * Page 1: Client Intake & Quote Estimate — Row 1: 6+6 split cards (Client Details field_grid + Service/Site Details field_grid & checkbox_group); Row 2: 12-col itemized fillable_table (5-6 rows with Qty, Rate, Amount columns); Row 3: 7+5 split (tinted_callout ruled_notes left + totals_stack right); Row 4: 12-col frameless signature_row.
  * Page 2: Service Work Order & Inspection Checklist — Row 1: 7+5 split (Job Assignment field_grid + Priority / Service Scope checkbox_group); Row 2: 12-col matrix_checklist with ["Pass", "N/A"] and 6-7 authentic industry inspection items; Row 3: 12-col ruled_notes (mode "lined") + signature_row.
  * Page 3: Service Agreement & Liability Waiver — Row 1: 12-col Client & Job Reference field_grid (columns: 4 or 2); Row 2: 12-col numbered_clauses (5 niche-accurate legal/service clauses with badgeStyle "circle" and includeCheckbox: true); Row 3: 12-col signature_row with dual signers + dates.
  * Page 4 (if pageCount >= 4): Job Tracker / Equipment & Prep Checklist — Use crisp multi-column layout (6+6 cards with vertical/grid_2 checkbox_group equipment/supply lists + 12-col fillable_table pre-populated with key operational phases/milestones via prefilledValues on column 0).
  * Page 5 (if pageCount >= 5): Change Order / Add-On Authorization — Row 1: 6+6 split (Original Job Ref + Requested Change Scope); Row 2: 12-col fillable_table (4 rows with Qty, Rate, Amount) + 7+5 row (Reason Notes + Adjusted totals_stack); Row 3: dual signature_row.
  * Page 6 (if pageCount === 6): Client Care Guide, Maintenance Schedule & Follow-Up Log — Row 1: 6+6 tinted_callout & header_bar_card care checklists; Row 2: 12-col Maintenance / Follow-Up fillable_table with prefilled intervals in col 0; Row 3: Technician Notes ruled_notes + Client Sign-Off signature_row.
- Make EVERY field label, inspection item, waiver clause, equipment item, table header, and Etsy/Gumroad SEO tag 100% authentic to the requested industry!`;

const MODEL_FALLBACK_CHAIN = [
  'gemini-4-hydrogen',
  'gemini-3.1-flash-lite',
] as const;

function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function extractGeminiErrorInfo(err: unknown): {
  code?: number;
  statusText?: string;
  message: string;
} {
  const rawMessage =
    err instanceof Error
      ? err.message
      : typeof err === 'string'
        ? err
        : 'Unexpected server error while contacting Gemini.';

  // @google/genai often serializes JSON error payloads into err.message
  const jsonStart = rawMessage.indexOf('{');
  if (jsonStart !== -1) {
    try {
      const parsed = JSON.parse(rawMessage.slice(jsonStart)) as {
        error?: { code?: number; status?: string; message?: string };
      };
      if (parsed?.error) {
        return {
          code:
            typeof parsed.error.code === 'number'
              ? parsed.error.code
              : undefined,
          statusText:
            typeof parsed.error.status === 'string'
              ? parsed.error.status
              : undefined,
          message:
            typeof parsed.error.message === 'string' &&
            parsed.error.message.trim()
              ? parsed.error.message.trim()
              : rawMessage,
        };
      }
    } catch {
      // Not valid JSON; fall through to raw message inspection
    }
  }

  return { message: rawMessage };
}

function isTransientGeminiError(err: unknown): boolean {
  const info = extractGeminiErrorInfo(err);
  const hay = `${info.code ?? ''} ${info.statusText ?? ''} ${info.message}`.toLowerCase();
  return (
    info.code === 503 ||
    info.code === 500 ||
    info.code === 502 ||
    info.code === 504 ||
    info.code === 429 ||
    hay.includes('unavailable') ||
    hay.includes('high demand') ||
    hay.includes('overloaded') ||
    hay.includes('resource_exhausted') ||
    hay.includes('internal') ||
    hay.includes('econnreset') ||
    hay.includes('etimedout') ||
    hay.includes('fetch failed')
  );
}

export function formatFriendlyGeminiError(err: unknown): {
  status: number;
  error: string;
} {
  const info = extractGeminiErrorInfo(err);
  const hay = `${info.code ?? ''} ${info.statusText ?? ''} ${info.message}`.toLowerCase();

  if (
    info.code === 403 ||
    hay.includes('permission_denied') ||
    hay.includes('api_key_invalid')
  ) {
    return {
      status: 403,
      error:
        'Gemini API permission denied. Please verify GEMINI_API_KEY in Settings > Secrets.',
    };
  }
  if (info.code === 429 || hay.includes('resource_exhausted')) {
    return {
      status: 429,
      error:
        'Gemini API rate limit reached. Please wait a moment and try again.',
    };
  }
  if (
    info.code === 503 ||
    hay.includes('unavailable') ||
    hay.includes('high demand') ||
    hay.includes('overloaded')
  ) {
    return {
      status: 503,
      error:
        'The AI model is temporarily experiencing high demand. We automatically retried with a backup model, but traffic is currently spiking—please wait a few seconds and try again.',
    };
  }
  return {
    status: 500,
    error: `Generation failed: ${info.message}`,
  };
}

export async function generateJsonWithRetry(
  ai: GoogleGenAI,
  params: { contents: string; systemInstruction: string },
): Promise<string> {
  let lastError: unknown;

  for (let mIdx = 0; mIdx < MODEL_FALLBACK_CHAIN.length; mIdx += 1) {
    const model = MODEL_FALLBACK_CHAIN[mIdx];
    const maxAttempts = 2;

    for (let attempt = 1; attempt <= maxAttempts; attempt += 1) {
      try {
        const response = await ai.models.generateContent({
          model,
          contents: params.contents,
          config: {
            systemInstruction: params.systemInstruction,
            responseMimeType: 'application/json',
          },
        });
        const text = (response.text ?? '').trim();
        if (text) return text;
        throw new Error('Empty response returned from Gemini.');
      } catch (err) {
        lastError = err;
        if (!isTransientGeminiError(err)) {
          throw err;
        }
        const isLastAttemptOverall =
          mIdx === MODEL_FALLBACK_CHAIN.length - 1 && attempt === maxAttempts;
        if (!isLastAttemptOverall) {
          const baseDelay = attempt === 1 ? 800 : 1500;
          const jitter = Math.floor(Math.random() * 350);
          await sleep(baseDelay + jitter);
        }
      }
    }
  }

  throw lastError ?? new Error('AI generation failed after retries.');
}

export async function generatePackHandler(
  req: Request,
  res: Response,
): Promise<void> {
  const parsedReq = GeneratePackRequestSchema.safeParse(req.body);
  if (!parsedReq.success) {
    res.status(400).json({
      error:
        parsedReq.error.issues[0]?.message ?? 'Invalid generator parameters.',
    });
    return;
  }

  const ai = createGeminiClient();
  if (!ai) {
    res.status(503).json({
      error:
        'Gemini API key is not configured on the server. Please set GEMINI_API_KEY in Settings > Secrets.',
    });
    return;
  }

  const { industry, companyName, aesthetic, pageCount } = parsedReq.data;

  try {
    const prompt = `Generate a complete ${pageCount}-page operational FormPack AND Marketplace Listing Kit for:
- Industry / Niche: ${industry}
- Company Name: ${companyName}
- Aesthetic Style: ${aesthetic}
- Number of Pages: ${pageCount}

Requirements:
1. Generate EXACTLY ${pageCount} richly structured, 8.5x11 operational pages tailored specifically to "${industry}" (following the Page 1..${pageCount} operational blueprints).
2. Use realistic industry terminology, genuine inspection items, authentic liability waiver clauses, and practical itemized estimate columns.
3. Generate the complete marketplaceKit with an Etsy/Gumroad SEO title (<= 140 chars), exactly 13 unique lowercase tags (each <= 20 chars), a conversion-ready listing description, and a branded buyerDeliverySheet referencing the exact ${pageCount} pages generated.`;

    const rawText = await generateJsonWithRetry(ai, {
      contents: prompt,
      systemInstruction: SYSTEM_INSTRUCTION,
    });

    const cleanedJson = rawText
      .replace(/^```json\s*/i, '')
      .replace(/^```\s*/i, '')
      .replace(/\s*```$/i, '')
      .trim();

    let parsedJson: unknown;
    try {
      parsedJson = JSON.parse(cleanedJson);
    } catch {
      res.status(502).json({
        error:
          'Generated output could not be parsed as JSON. Please try generating again.',
      });
      return;
    }

    const normalized = normalizeGeneratedPackPayload(parsedJson, {
      industry,
      companyName,
      aesthetic,
      pageCount,
    });

    const validated = GeneratedFormPackPayloadSchema.safeParse(normalized);
    if (!validated.success) {
      res.status(502).json({
        error:
          'Generated form pack did not pass strict FormPack schema validation. Please try again.',
        issues: validated.error.issues.slice(0, 5).map((issue) => ({
          path: issue.path.join('.'),
          message: issue.message,
        })),
      });
      return;
    }

    res.json(validated.data);
  } catch (err: unknown) {
    const friendly = formatFriendlyGeminiError(err);
    res.status(friendly.status).json({ error: friendly.error });
  }
}
