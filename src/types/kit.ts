import { z } from 'zod';

/* -------------------------------------------------------------------------- */
/*  Primitive & Union Types                                                   */
/* -------------------------------------------------------------------------- */

export type HeadingFont = 'Cormorant Garamond' | 'Playfair Display';
export type BodyFont = 'DM Sans' | 'Lato';

export type DocType = 'intake' | 'consent' | 'cards' | 'menu' | 'delivery_sheet';
export type DocumentSize = 'letter' | 'card_4x6' | 'card_5x7';

export type FieldInputType = 'text' | 'date' | 'phone' | 'email';
export type SignatureFieldType = 'client_signature' | 'date' | 'guardian_signature';

export interface DocumentDimensions {
  label: string;
  widthIn: number;
  heightIn: number;
  widthPt: number;
  heightPt: number;
}

export const DOCUMENT_DIMENSIONS: Record<DocumentSize, DocumentDimensions> = {
  letter: {
    label: 'US Letter (8.5 × 11 in)',
    widthIn: 8.5,
    heightIn: 11,
    widthPt: 612,
    heightPt: 792,
  },
  card_4x6: {
    label: 'Studio Card (4 × 6 in)',
    widthIn: 4,
    heightIn: 6,
    widthPt: 288,
    heightPt: 432,
  },
  card_5x7: {
    label: 'Editorial Card (5 × 7 in)',
    widthIn: 5,
    heightIn: 7,
    widthPt: 360,
    heightPt: 504,
  },
};

export const DOC_TYPE_LABELS: Record<DocType, string> = {
  intake: 'Client Intake Suite',
  consent: 'Consent & Waiver',
  cards: 'Care & Rebook Cards',
  menu: 'Service Menu',
  delivery_sheet: 'Delivery Sheet',
};

/* -------------------------------------------------------------------------- */
/*  Brand Configuration                                                       */
/* -------------------------------------------------------------------------- */

export interface BrandPalette {
  background: string;
  cardBg: string;
  text: string;
  muted: string;
  accent: string;
}

export interface BrandConfig {
  studioName: string;
  tagline: string;
  palette: BrandPalette;
  headingFont: HeadingFont;
  bodyFont: BodyFont;
}

/* -------------------------------------------------------------------------- */
/*  Page Block Discriminated Union                                            */
/* -------------------------------------------------------------------------- */

export interface HeaderBlock {
  type: 'header';
  eyebrow: string;
  title: string;
  subtitle: string;
}

export interface FieldColumn {
  label: string;
  fieldName: string;
  type: FieldInputType;
}

export interface FieldRowBlock {
  type: 'field_row';
  columns: FieldColumn[];
}

export interface YesNoChecklistItem {
  id: string;
  question: string;
}

export interface YesNoChecklistBlock {
  type: 'yes_no_checklist';
  sectionTitle: string;
  items: YesNoChecklistItem[];
}

export interface ClauseListBlock {
  type: 'clause_list';
  sectionTitle: string;
  clauses: string[];
}

export interface CheckboxChoiceBlock {
  type: 'checkbox_choice';
  prompt: string;
  options: string[];
}

export interface SignatureBlock {
  type: 'signature_block';
  fields: SignatureFieldType[];
}

export interface InfoCardBlock {
  type: 'info_card';
  headline: string;
  bullets: string[];
  showQrPlaceholder?: boolean;
}

export interface MenuItem {
  name: string;
  price: string;
  note?: string;
}

export interface MenuSectionBlock {
  type: 'menu_section';
  category: string;
  items: MenuItem[];
}

export interface LinkButton {
  label: string;
  url: string;
}

export interface ButtonLinksBlock {
  type: 'button_links';
  buttons: LinkButton[];
}

export type PageBlock =
  | HeaderBlock
  | FieldRowBlock
  | YesNoChecklistBlock
  | ClauseListBlock
  | CheckboxChoiceBlock
  | SignatureBlock
  | InfoCardBlock
  | MenuSectionBlock
  | ButtonLinksBlock;

export type PageBlockType = PageBlock['type'];

/* -------------------------------------------------------------------------- */
/*  Document & Root BrandKit Schema                                           */
/* -------------------------------------------------------------------------- */

export interface KitPage {
  id: string;
  pageLabel?: string;
  blocks: PageBlock[];
}

export interface KitDocument {
  id: string;
  title: string;
  docType: DocType;
  size: DocumentSize;
  pages: KitPage[];
}

export interface BrandKit {
  brand: BrandConfig;
  documents: KitDocument[];
}

/* -------------------------------------------------------------------------- */
/*  Runtime Zod Validation Schemas                                            */
/* -------------------------------------------------------------------------- */

const HexColorSchema = z
  .string()
  .regex(/^#[0-9A-Fa-f]{6}$/, 'Expected 6-digit hexadecimal color (e.g. #F8F5F0)');

export const BrandPaletteSchema = z.object({
  background: HexColorSchema,
  cardBg: HexColorSchema,
  text: HexColorSchema,
  muted: HexColorSchema,
  accent: HexColorSchema,
});

export const BrandConfigSchema = z.object({
  studioName: z.string().min(1),
  tagline: z.string().min(1),
  palette: BrandPaletteSchema,
  headingFont: z.enum(['Cormorant Garamond', 'Playfair Display']),
  bodyFont: z.enum(['DM Sans', 'Lato']),
});

export const HeaderBlockSchema = z.object({
  type: z.literal('header'),
  eyebrow: z.string().min(1),
  title: z.string().min(1),
  subtitle: z.string().min(1),
});

export const FieldRowBlockSchema = z.object({
  type: z.literal('field_row'),
  columns: z
    .array(
      z.object({
        label: z.string().min(1),
        fieldName: z
          .string()
          .min(1)
          .regex(/^[a-zA-Z0-9_.-]+$/, 'AcroForm fieldName must be alphanumeric with _ . -'),
        type: z.enum(['text', 'date', 'phone', 'email']),
      }),
    )
    .min(1),
});

export const YesNoChecklistBlockSchema = z.object({
  type: z.literal('yes_no_checklist'),
  sectionTitle: z.string().min(1),
  items: z
    .array(
      z.object({
        id: z.string().min(1),
        question: z.string().min(1),
      }),
    )
    .min(1),
});

export const ClauseListBlockSchema = z.object({
  type: z.literal('clause_list'),
  sectionTitle: z.string().min(1),
  clauses: z.array(z.string().min(1)).min(1),
});

export const CheckboxChoiceBlockSchema = z.object({
  type: z.literal('checkbox_choice'),
  prompt: z.string().min(1),
  options: z.array(z.string().min(1)).min(1),
});

export const SignatureBlockSchema = z.object({
  type: z.literal('signature_block'),
  fields: z.array(z.enum(['client_signature', 'date', 'guardian_signature'])).min(1),
});

export const InfoCardBlockSchema = z.object({
  type: z.literal('info_card'),
  headline: z.string().min(1),
  bullets: z.array(z.string().min(1)).min(1),
  showQrPlaceholder: z.boolean().optional(),
});

export const MenuSectionBlockSchema = z.object({
  type: z.literal('menu_section'),
  category: z.string().min(1),
  items: z
    .array(
      z.object({
        name: z.string().min(1),
        price: z.string().min(1),
        note: z.string().min(1).optional(),
      }),
    )
    .min(1),
});

export const ButtonLinksBlockSchema = z.object({
  type: z.literal('button_links'),
  buttons: z
    .array(
      z.object({
        label: z.string().min(1),
        url: z.string().regex(/^https?:\/\/.+/, 'Button URL must begin with http:// or https://'),
      }),
    )
    .min(1),
});

export const PageBlockSchema = z.discriminatedUnion('type', [
  HeaderBlockSchema,
  FieldRowBlockSchema,
  YesNoChecklistBlockSchema,
  ClauseListBlockSchema,
  CheckboxChoiceBlockSchema,
  SignatureBlockSchema,
  InfoCardBlockSchema,
  MenuSectionBlockSchema,
  ButtonLinksBlockSchema,
]);

export const KitPageSchema = z.object({
  id: z.string().min(1),
  pageLabel: z.string().min(1).optional(),
  blocks: z.array(PageBlockSchema).min(1),
});

export const KitDocumentSchema = z.object({
  id: z.string().min(1),
  title: z.string().min(1),
  docType: z.enum(['intake', 'consent', 'cards', 'menu', 'delivery_sheet']),
  size: z.enum(['letter', 'card_4x6', 'card_5x7']),
  pages: z.array(KitPageSchema).min(1),
});

export const BrandKitSchema = z.object({
  brand: BrandConfigSchema,
  documents: z.array(KitDocumentSchema).min(1),
});

/* -------------------------------------------------------------------------- */
/*  Etsy Listing SEO Pack & AI Generation Payload                             */
/* -------------------------------------------------------------------------- */

export interface EtsySeoPack {
  niche: string;
  aestheticStyle: string;
  title: string;
  tags: string[];
  description: string;
  legalDisclaimer: string;
}

export interface GeneratedKitPayload {
  kit: BrandKit;
  seoPack: EtsySeoPack;
}

export const EtsySeoPackSchema = z.object({
  niche: z.string().min(1),
  aestheticStyle: z.string().min(1),
  title: z.string().min(1).max(140, 'Etsy title must be 140 characters or fewer'),
  tags: z
    .array(z.string().min(1).max(20, 'Each Etsy tag must be 20 characters or fewer'))
    .length(13, 'Etsy SEO pack requires exactly 13 tags'),
  description: z.string().min(1),
  legalDisclaimer: z.string().min(1),
});

export const GeneratedKitPayloadSchema = z.object({
  kit: BrandKitSchema,
  seoPack: EtsySeoPackSchema,
});

