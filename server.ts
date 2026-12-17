import 'dotenv/config';
import express from 'express';
import { rateLimit } from 'express-rate-limit';
import helmet from 'helmet';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { GoogleGenAI } from '@google/genai';
import { z } from 'zod';
import { GeneratedKitPayloadSchema } from './src/types/kit.ts';
import {
  formatFriendlyGeminiError,
  generateJsonWithRetry,
  generatePackHandler,
  toGeminiJsonSchema,
} from './src/server/generatePackHandler.ts';

const KIT_JSON_SCHEMA = toGeminiJsonSchema(GeneratedKitPayloadSchema);

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const GenerateKitRequestSchema = z.object({
  niche: z.string().trim().min(2, 'Please enter a niche or business type').max(120),
  aestheticStyle: z.string().trim().min(2, 'Please enter an aesthetic style').max(80),
  studioName: z.string().trim().min(2, 'Please enter a target studio name').max(80),
});

function createGeminiClient(): GoogleGenAI | null {
  const apiKey = process.env.GEMINI_API_KEY?.trim();
  if (!apiKey || apiKey === 'MY_GEMINI_API_KEY') {
    return null;
  }
  return new GoogleGenAI({ apiKey });
}

function normalizeHex(value: unknown, fallback: string): string {
  if (typeof value !== 'string') return fallback;
  const trimmed = value.trim();
  const withHash = trimmed.startsWith('#') ? trimmed : `#${trimmed}`;
  return /^#[0-9A-Fa-f]{6}$/.test(withHash) ? withHash.toUpperCase() : fallback;
}

function clampString(value: unknown, maxLen: number, fallback: string): string {
  if (typeof value !== 'string' || !value.trim()) return fallback;
  const cleaned = value.trim();
  if (cleaned.length <= maxLen) return cleaned;
  return cleaned.slice(0, maxLen).trimEnd();
}

function normalizeFieldName(value: unknown, fallback: string): string {
  if (typeof value !== 'string' || !value.trim()) return fallback;
  const clean = value.trim().replace(/[^a-zA-Z0-9_.-]+/g, '_').replace(/^_+|_+$/g, '');
  return clean || fallback;
}

function normalizeSafeUrl(value: unknown, fallback: string): string {
  if (typeof value !== 'string') return fallback;
  const trimmed = value.trim();
  return /^https?:\/\/.+/.test(trimmed) ? trimmed : fallback;
}

/**
 * Light structural sanitizer before strict Zod validation so minor model quirks
 * (like a 21-char Etsy tag or space in an AcroForm fieldName) normalize cleanly
 * while still letting Zod reject genuinely malformed structures.
 */
function normalizeGeneratedPayload(
  raw: unknown,
  req: { niche: string; aestheticStyle: string; studioName: string },
): unknown {
  if (!raw || typeof raw !== 'object') return raw;
  const obj = raw as Record<string, unknown>;
  const kitRaw = (obj.kit && typeof obj.kit === 'object'
    ? obj.kit
    : null) as Record<string, unknown> | null;
  const seoRaw = (obj.seoPack && typeof obj.seoPack === 'object'
    ? obj.seoPack
    : null) as Record<string, unknown> | null;

  if (!kitRaw || !seoRaw) return raw;

  const brandRaw = (kitRaw.brand && typeof kitRaw.brand === 'object'
    ? kitRaw.brand
    : {}) as Record<string, unknown>;
  const palRaw = (brandRaw.palette && typeof brandRaw.palette === 'object'
    ? brandRaw.palette
    : {}) as Record<string, unknown>;

  const headingFont =
    brandRaw.headingFont === 'Playfair Display'
      ? 'Playfair Display'
      : 'Cormorant Garamond';
  const bodyFont = brandRaw.bodyFont === 'Lato' ? 'Lato' : 'DM Sans';

  const normalizedBrand = {
    studioName:
      typeof brandRaw.studioName === 'string' && brandRaw.studioName.trim()
        ? brandRaw.studioName.trim()
        : req.studioName,
    tagline:
      typeof brandRaw.tagline === 'string' && brandRaw.tagline.trim()
        ? brandRaw.tagline.trim()
        : `${req.aestheticStyle} ${req.niche}`,
    palette: {
      background: normalizeHex(palRaw.background, '#F8F5F0'),
      cardBg: normalizeHex(palRaw.cardBg, '#EFEAE2'),
      text: normalizeHex(palRaw.text, '#2B2420'),
      muted: normalizeHex(palRaw.muted, '#7A6F68'),
      accent: normalizeHex(palRaw.accent ?? palRaw.text, '#2B2420'),
    },
    headingFont,
    bodyFont,
  };

  const docsRaw = Array.isArray(kitRaw.documents) ? kitRaw.documents : [];
  const normalizedDocs = docsRaw.map((docItem, dIdx) => {
    if (!docItem || typeof docItem !== 'object') return docItem;
    const d = docItem as Record<string, unknown>;
    const pagesRaw = Array.isArray(d.pages) ? d.pages : [];
    const normalizedPages = pagesRaw.map((pageItem, pIdx) => {
      if (!pageItem || typeof pageItem !== 'object') return pageItem;
      const p = pageItem as Record<string, unknown>;
      const blocksRaw = Array.isArray(p.blocks) ? p.blocks : [];
      const normalizedBlocks = blocksRaw.map((blockItem, bIdx) => {
        if (!blockItem || typeof blockItem !== 'object') return blockItem;
        const b = blockItem as Record<string, unknown>;

        if (b.type === 'field_row' && Array.isArray(b.columns)) {
          return {
            ...b,
            columns: b.columns.slice(0, 3).map((col, cIdx) => {
              if (!col || typeof col !== 'object') return col;
              const c = col as Record<string, unknown>;
              const validType =
                c.type === 'date' || c.type === 'phone' || c.type === 'email'
                  ? c.type
                  : 'text';
              return {
                label:
                  typeof c.label === 'string' && c.label.trim()
                    ? c.label.trim()
                    : `Field ${cIdx + 1}`,
                fieldName: normalizeFieldName(
                  c.fieldName,
                  `doc${dIdx + 1}_p${pIdx + 1}_b${bIdx + 1}_c${cIdx + 1}`,
                ),
                type: validType,
              };
            }),
          };
        }

        if (b.type === 'yes_no_checklist' && Array.isArray(b.items)) {
          return {
            ...b,
            items: b.items.map((item, iIdx) => {
              if (!item || typeof item !== 'object') return item;
              const it = item as Record<string, unknown>;
              return {
                id: normalizeFieldName(it.id, `q_${pIdx + 1}_${bIdx + 1}_${iIdx + 1}`),
                question:
                  typeof it.question === 'string' && it.question.trim()
                    ? it.question.trim()
                    : 'Please confirm if this applies to you.',
              };
            }),
          };
        }

        if (b.type === 'button_links' && Array.isArray(b.buttons)) {
          return {
            ...b,
            buttons: b.buttons.map((btn, btnIdx) => {
              if (!btn || typeof btn !== 'object') return btn;
              const bt = btn as Record<string, unknown>;
              return {
                label:
                  typeof bt.label === 'string' && bt.label.trim()
                    ? bt.label.trim()
                    : `Open Template ${btnIdx + 1}`,
                url: normalizeSafeUrl(
                  bt.url,
                  `https://studiokit.example.com/templates/doc-${btnIdx + 1}`,
                ),
              };
            }),
          };
        }

        if (b.type === 'menu_section' && Array.isArray(b.items)) {
          return {
            ...b,
            items: b.items.map((item) => {
              if (!item || typeof item !== 'object') return item;
              const it = item as Record<string, unknown>;
              const noteStr =
                typeof it.note === 'string' && it.note.trim() ? it.note.trim() : undefined;
              return {
                name: typeof it.name === 'string' ? it.name.trim() : 'Signature Service',
                price: typeof it.price === 'string' ? it.price.trim() : '$95',
                ...(noteStr ? { note: noteStr } : {}),
              };
            }),
          };
        }

        return b;
      });

      return {
        ...p,
        id:
          typeof p.id === 'string' && p.id.trim()
            ? p.id.trim()
            : `doc-${dIdx + 1}-p-${pIdx + 1}`,
        blocks: normalizedBlocks,
      };
    });

    return {
      ...d,
      id:
        typeof d.id === 'string' && d.id.trim()
          ? d.id.trim()
          : `doc-${dIdx + 1}`,
      pages: normalizedPages,
    };
  });

  // Normalize Etsy SEO Pack strictly to Etsy character limits (140 title, 13 tags <= 20 chars)
  const rawTags = Array.isArray(seoRaw.tags) ? seoRaw.tags : [];
  const cleanedTags: string[] = [];
  const seenTags = new Set<string>();

  for (const tag of rawTags) {
    if (typeof tag !== 'string') continue;
    const t = clampString(tag.replace(/,/g, ''), 20, '').toLowerCase();
    if (t && !seenTags.has(t)) {
      seenTags.add(t);
      cleanedTags.push(t);
    }
    if (cleanedTags.length === 13) break;
  }

  const fallbackTagPool = [
    'client intake form',
    'consent waiver pdf',
    'fillable pdf form',
    'studio care cards',
    'service price menu',
    'aftercare template',
    'photo release form',
    'business form kit',
    'editable pdf kit',
    'client chart notes',
    'salon branding kit',
    'printable waiver',
    'small biz bundle',
  ];
  for (const fb of fallbackTagPool) {
    if (cleanedTags.length >= 13) break;
    if (!seenTags.has(fb)) {
      seenTags.add(fb);
      cleanedTags.push(fb);
    }
  }

  const normalizedSeo = {
    niche: req.niche,
    aestheticStyle: req.aestheticStyle,
    title: clampString(
      seoRaw.title,
      140,
      `${req.niche} Client Intake & Consent Forms Bundle | Fillable PDF Waiver, Care Cards & Service Menu | ${req.aestheticStyle}`,
    ),
    tags: cleanedTags.slice(0, 13),
    description:
      typeof seoRaw.description === 'string' && seoRaw.description.trim()
        ? seoRaw.description.trim()
        : `Complete ${req.niche} client intake, consent waiver, care cards, and service menu bundle styled in ${req.aestheticStyle}.`,
    legalDisclaimer:
      typeof seoRaw.legalDisclaimer === 'string' && seoRaw.legalDisclaimer.trim()
        ? seoRaw.legalDisclaimer.trim()
        : 'Digital download only. Templates are provided for informational use and do not constitute legal or medical advice.',
  };

  return {
    kit: {
      brand: normalizedBrand,
      documents: normalizedDocs,
    },
    seoPack: normalizedSeo,
  };
}

const SYSTEM_INSTRUCTION = `You are a Principal Brand Designer and Studio Operations Copywriter for StudioKit Builder.
Return ONLY valid JSON (no markdown fences, no commentary) matching this exact TypeScript schema:

{
  "kit": {
    "brand": {
      "studioName": "string",
      "tagline": "string",
      "palette": {
        "background": "#RRGGBB",
        "cardBg": "#RRGGBB",
        "text": "#RRGGBB",
        "muted": "#RRGGBB",
        "accent": "#RRGGBB"
      },
      "headingFont": "Cormorant Garamond" | "Playfair Display",
      "bodyFont": "DM Sans" | "Lato"
    },
    "documents": [
      {
        "id": "string",
        "title": "string",
        "docType": "intake" | "consent" | "cards" | "menu" | "delivery_sheet",
        "size": "letter" | "card_4x6" | "card_5x7",
        "pages": [
          {
            "id": "string",
            "pageLabel": "string",
            "blocks": [ ...PageBlock ]
          }
        ]
      }
    ]
  },
  "seoPack": {
    "niche": "string",
    "aestheticStyle": "string",
    "title": "string (max 140 characters, Etsy SEO optimized)",
    "tags": ["exactly 13 unique tags, EACH <= 20 characters, lowercase"],
    "description": "string (richly formatted Etsy product description with clear sections and bullet points)",
    "legalDisclaimer": "string (digital license terms + editable template legal disclaimer)"
  }
}

Allowed PageBlock variants (strict discriminated union on "type"):
1. { "type": "header", "eyebrow": "string", "title": "string", "subtitle": "string" }
2. { "type": "field_row", "columns": [{ "label": "string", "fieldName": "snake_case_id", "type": "text" | "date" | "phone" | "email" }] } (1-2 columns per row)
3. { "type": "yes_no_checklist", "sectionTitle": "string", "items": [{ "id": "snake_case_id", "question": "string" }] } (5-8 niche-accurate health/safety contraindication questions)
4. { "type": "clause_list", "sectionTitle": "string", "clauses": ["string", ...] } (4-6 realistic consent, risk, cancellation, and release clauses)
5. { "type": "checkbox_choice", "prompt": "string", "options": ["string", ...] } (3-5 niche-relevant selections)
6. { "type": "signature_block", "fields": ["client_signature", "date", "guardian_signature"] } (subset of those exact 3 literals)
7. { "type": "info_card", "headline": "string", "bullets": ["string", ...], "showQrPlaceholder": true | false }
8. { "type": "menu_section", "category": "string", "items": [{ "name": "string", "price": "$150", "note": "duration & concise description" }] }
9. { "type": "button_links", "buttons": [{ "label": "string", "url": "https://studiokit.example.com/..." }] }

Mandatory Document Structure (generate ALL 4 documents cleanly tailored to the requested Niche & Aesthetic Style):
- Document 1: docType "intake", size "letter", 4 pages:
  * Page 1: Client Intake & Health Screening Form (header, 3-4 field_rows, niche-specific yes_no_checklist with 6-8 items, checkbox_choice)
  * Page 2: Liability Consent & Waiver (header, clause_list with 5-6 niche clauses, short pre-service yes_no_checklist, signature_block with client_signature, date, guardian_signature)
  * Page 3: Photo & Social Media Release (header, clause_list, checkbox_choice for media privacy level, field_row for name/social handle, signature_block with client_signature and date)
  * Page 4: Practitioner / Specialist Treatment & Chart Notes (header, 4-5 field_rows for niche technical chart notes, checkbox_choice, info_card quality checklist)
- Document 2: docType "cards", size "card_4x6", 3 pages:
  * Page 1: Pre-Appointment Prep Card (header + info_card with 4-5 prep bullets)
  * Page 2: Aftercare Card (header + info_card with 5 niche-specific aftercare bullets)
  * Page 3: Review & Rebook QR Card (header + info_card with showQrPlaceholder: true)
- Document 3: docType "menu", size "letter", 2 pages:
  * Page 1: Service Menu & Price List Part 1 (header + 2 menu_section blocks with realistic niche services & pricing)
  * Page 2: Service Menu & Price List Part 2 (header + 2 menu_section blocks including Add-Ons + studio booking etiquette info_card)
- Document 4: docType "delivery_sheet", size "letter", 1 page:
  * Page 1: Etsy PDF Delivery Sheet (header, Quick-Start info_card, button_links with 4 https:// template access buttons, Commercial License info_card)

Palette Design Rules:
- Choose an authentic, high-contrast luxury palette matching the requested Aesthetic Style (WCAG AA readability between background/cardBg and text).
- For dark styles like "Editorial Noir" or "Bold Editorial" dark themes, ensure background is deep charcoal/obsidian, cardBg is subtly lifted dark slate, text is crisp ivory/cream, and muted is warm stone gray.
- For light styles like "Quiet Luxury Neutral" or "Modern Clinical", ensure background is refined warm alabaster or crisp porcelain, cardBg is subtly tinted surface, text is deep espresso/charcoal/slate, and muted is legible mid-tone.
- Set accent equal to primary text or a harmonious dark/high-contrast brand accent so white/background text on accent buttons stays crisp.`;

async function startServer() {
  const app = express();
  const isProd = process.env.NODE_ENV === 'production';

  app.use(
    helmet({
      crossOriginEmbedderPolicy: false,
      contentSecurityPolicy: {
        directives: {
          defaultSrc: ["'self'"],
          scriptSrc: isProd
            ? ["'self'"]
            : ["'self'", "'unsafe-inline'", "'unsafe-eval'"],
          styleSrc: ["'self'", "'unsafe-inline'", 'https://fonts.googleapis.com'],
          fontSrc: ["'self'", 'https://fonts.gstatic.com', 'data:'],
          imgSrc: ["'self'", 'data:', 'blob:'],
          connectSrc: isProd ? ["'self'"] : ["'self'", 'ws:', 'wss:'],
          frameSrc: ["'self'", 'blob:'],
          objectSrc: ["'none'"],
          baseUri: ["'self'"],
        },
      },
    }),
  );
  app.use(express.json({ limit: '1mb' }));

  // Health check
  app.get('/api/health', (_req, res) => {
    res.json({ ok: true });
  });

  // FormForge Studio AI Form Pack Generator endpoint
  // Protect the Gemini quota: limit AI generation calls per client.
  const aiLimiter = rateLimit({
    windowMs: 60_000,
    limit: Number(process.env.AI_RATE_LIMIT_PER_MIN || 10),
    standardHeaders: true,
    legacyHeaders: false,
    message: { error: 'Too many requests. Please wait a minute and try again.' },
  });
  app.use('/api/generate-pack', aiLimiter);
  app.use('/api/generate-kit', aiLimiter);

  app.post('/api/generate-pack', generatePackHandler);

  // Legacy StudioKit AI Kit Generator endpoint
  app.post('/api/generate-kit', async (req, res) => {
    const parsedReq = GenerateKitRequestSchema.safeParse(req.body);
    if (!parsedReq.success) {
      res.status(400).json({
        error: parsedReq.error.issues[0]?.message ?? 'Invalid request parameters.',
      });
      return;
    }

    const ai = createGeminiClient();
    if (!ai) {
      res.status(503).json({
        error:
          'Gemini API key is not configured on the server. Please add GEMINI_API_KEY in Settings > Secrets.',
      });
      return;
    }

    const { niche, aestheticStyle, studioName } = parsedReq.data;

    try {
      const prompt = `Generate a complete luxury StudioKit BrandKit (all 4 documents, 10 pages total) and Etsy Listing SEO Pack for:
- Target Studio Name: ${studioName}
- Niche / Business Type: ${niche}
- Aesthetic Style: ${aestheticStyle}

Make every intake question, contraindication, waiver clause, prep tip, aftercare step, service menu item, realistic price, and Etsy SEO tag 100% authentic to "${niche}". Ensure the Etsy title is <= 140 characters and every one of the 13 Etsy tags is <= 20 characters.`;

      const rawText = await generateJsonWithRetry(ai, {
        contents: prompt,
        systemInstruction: SYSTEM_INSTRUCTION,
        responseJsonSchema: KIT_JSON_SCHEMA,
      });

      // Strip accidental markdown fences if any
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
          error: 'Generated output could not be parsed as JSON. Please try again.',
        });
        return;
      }

      const normalized = normalizeGeneratedPayload(parsedJson, {
        niche,
        aestheticStyle,
        studioName,
      });

      const validated = GeneratedKitPayloadSchema.safeParse(normalized);
      if (!validated.success) {
        res.status(502).json({
          error: 'Generated kit did not satisfy the BrandKit schema validation.',
          issues: validated.error.issues.slice(0, 5).map((i) => ({
            path: i.path.join('.'),
            message: i.message,
          })),
        });
        return;
      }

      res.json(validated.data);
    } catch (err: unknown) {
      const friendly = formatFriendlyGeminiError(err);
      res.status(friendly.status).json({ error: friendly.error });
    }
  });

  // Mount Vite dev middleware in development or static dist in production
  let viteServer: { close: () => Promise<void> } | null = null;
  if (!isProd) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: {
        middlewareMode: true,
        hmr: process.env.DISABLE_HMR !== 'true',
      },
      appType: 'spa',
    });
    viteServer = vite;
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      const indexHtml = path.join(distDir, 'index.html');
      if (fs.existsSync(indexHtml)) {
        res.sendFile(indexHtml);
      } else {
        res.status(404).send('Build output not found. Run npm run build first.');
      }
    });
  }

  const port = Number(process.env.PORT || 3000);
  // Bind to localhost by default; set HOST=0.0.0.0 to expose (e.g. in a container).
  const host = process.env.HOST || '127.0.0.1';
  const server = app.listen(port, host, () => {
    console.log(`StudioKit Builder server running on http://${host}:${port}`);
  });

  // Graceful shutdown on SIGINT / SIGTERM
  let shuttingDown = false;
  const shutdown = (signal: string) => {
    if (shuttingDown) return;
    shuttingDown = true;
    console.log(`\nReceived ${signal}; shutting down...`);
    server.close(async () => {
      if (viteServer) {
        try {
          await viteServer.close();
        } catch {
          // ignore
        }
      }
      process.exit(0);
    });
    setTimeout(() => process.exit(1), 5_000).unref();
  };
  process.on('SIGINT', () => shutdown('SIGINT'));
  process.on('SIGTERM', () => shutdown('SIGTERM'));
}

startServer();
