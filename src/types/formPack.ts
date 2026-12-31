import { z } from 'zod';

/* -------------------------------------------------------------------------- */
/*  Brand Theme & Typography Types                                            */
/* -------------------------------------------------------------------------- */

export type ThemeMode = 'light' | 'dark';

export const PACK_HEADING_FONTS = [
  'Montserrat',
  'Plus Jakarta Sans',
  'Poppins',
  'Space Grotesk',
  'IBM Plex Sans',
  'Cormorant Garamond',
  'Playfair Display',
  'Merriweather',
  'Libre Baskerville',
  'Lora',
] as const;

export type PackHeadingFont = (typeof PACK_HEADING_FONTS)[number];

export const PACK_BODY_FONTS = [
  'Inter',
  'DM Sans',
  'Lato',
  'Work Sans',
  'Source Sans 3',
  'Nunito',
  'IBM Plex Sans',
  'IBM Plex Mono',
] as const;

export type PackBodyFont = (typeof PACK_BODY_FONTS)[number];

export type InputStyle = 'underline' | 'shaded_box' | 'bordered_cell' | 'accent_left';

export type CornerAccent =
  | 'none'
  | 'diagonal_ribbons'
  | 'bottom_bar'
  | 'top_strip'
  | 'left_spine'
  | 'page_frame'
  | 'corner_brackets';

export type FontScale = 'compact' | 'standard' | 'large';
export type HeadingCase = 'uppercase' | 'title';
export type LabelStyle = 'bold' | 'uppercase_muted' | 'clean';
export type BorderWeight = 'none' | 'hairline' | 'standard' | 'bold';
export type CardElevation = 'flat' | 'subtle' | 'left_accent';
export type TableGridStyle = 'full' | 'horizontal' | 'minimal';

export function getThemeFontScaleFactor(theme: Pick<BrandTheme, 'fontScale'>): number {
  if (theme.fontScale === 'compact') return 0.92;
  if (theme.fontScale === 'large') return 1.1;
  return 1;
}

export function getThemeBorderWidthPt(theme: Pick<BrandTheme, 'borderWeight'>): number {
  switch (theme.borderWeight) {
    case 'none':
      return 0;
    case 'hairline':
      return 0.45;
    case 'bold':
      return 1.5;
    case 'standard':
    default:
      return 0.75;
  }
}

export interface BrandThemePalette {
  pageBg: string;
  cardBg: string;
  cardHeaderBg: string;
  cardHeaderText: string;
  border: string;
  primaryText: string;
  mutedText: string;
  accent: string;
  inputFill: string;
}

export interface BrandTheme {
  companyName: string;
  tagline: string;
  contactLine: string;
  logoDataUrl?: string;
  heroPhotoDataUrl?: string;
  mode: ThemeMode;
  palette: BrandThemePalette;
  headingFont: PackHeadingFont;
  bodyFont: PackBodyFont;
  inputStyle: InputStyle;
  cornerAccent: CornerAccent;
  /** Section card corner radius in px (0-24). Defaults to 5. */
  blockRadius?: number;
  /** Input field corner radius in px (0-24). Defaults to 3 (shaded) / 2 (bordered). */
  inputRadius?: number;
  /** Global typography scale multiplier. Defaults to 'standard' (1.0). */
  fontScale?: FontScale;
  /** Card header text casing. Defaults to 'uppercase'. */
  headingCase?: HeadingCase;
  /** Field label visual style. Defaults to 'bold'. */
  labelStyle?: LabelStyle;
  /** Card & divider border thickness. Defaults to 'standard'. */
  borderWeight?: BorderWeight;
  /** Card surface elevation / left accent stripe. Defaults to 'flat'. */
  cardElevation?: CardElevation;
  /** Alternating zebra row tint on data tables. Defaults to false. */
  tableStriped?: boolean;
  /** Data table grid line style. Defaults to 'full'. */
  tableGridStyle?: TableGridStyle;
  /** Print-friendly / ink-saver mode override (white page, crisp dark text). */
  inkSaver?: boolean;
}

export const MAX_CORNER_RADIUS = 24;
export const DEFAULT_BLOCK_RADIUS = 5;
export const DEFAULT_INPUT_RADIUS = 3;

export interface PageThemeOverrides {
  mode?: ThemeMode;
  inputStyle?: InputStyle;
  cornerAccent?: CornerAccent;
  palette?: Partial<BrandThemePalette>;
}

/* -------------------------------------------------------------------------- */
/*  Page Chrome Styles                                                        */
/* -------------------------------------------------------------------------- */

export const PAGE_HEADER_STYLES = [
  'logo_split_header',
  'photo_hero_split',
  'dark_emblem_hero',
  'compact_banner',
  'ribbon_title_bar',
  'minimal_line',
  'centered_classic',
  'accent_block',
  'executive_letterhead',
  'split_card_header',
  'editorial_masthead',
] as const;

export type PageHeaderStyle = (typeof PAGE_HEADER_STYLES)[number];

export const PAGE_FOOTER_STYLES = [
  'motif_divider',
  'diagonal_wave',
  'simple_line',
  'centered_minimal',
  'page_number_only',
  'contact_strip',
  'accent_bar_footer',
  'signature_confidential',
  'brand_band_minimal',
  'none',
] as const;

export type PageFooterStyle = (typeof PAGE_FOOTER_STYLES)[number];

export const PAGE_HEADER_STYLE_OPTIONS: ReadonlyArray<{
  value: PageHeaderStyle;
  label: string;
  hint: string;
}> = [
  { value: 'logo_split_header', label: 'Logo Split', hint: 'Logo & brand left, title right' },
  {
    value: 'executive_letterhead',
    label: 'Letterhead',
    hint: 'Top bar, brand left, contact right',
  },
  {
    value: 'split_card_header',
    label: 'Split Badge',
    hint: 'Brand left, framed title badge right',
  },
  { value: 'editorial_masthead', label: 'Editorial', hint: 'Double-ruled centered masthead' },
  { value: 'photo_hero_split', label: 'Photo Hero', hint: 'Dark banner with hero photo' },
  { value: 'dark_emblem_hero', label: 'Dark Emblem', hint: 'Centered emblem on dark band' },
  { value: 'compact_banner', label: 'Compact Banner', hint: 'Slim filled banner' },
  { value: 'ribbon_title_bar', label: 'Ribbon Title', hint: 'Slanted ribbon with title' },
  { value: 'minimal_line', label: 'Minimal Line', hint: 'Text only with accent rule' },
  { value: 'centered_classic', label: 'Centered Classic', hint: 'Centered logo & double rule' },
  { value: 'accent_block', label: 'Accent Block', hint: 'Color block with logo, title beside' },
];

export const PAGE_FOOTER_STYLE_OPTIONS: ReadonlyArray<{
  value: PageFooterStyle;
  label: string;
  hint: string;
}> = [
  { value: 'motif_divider', label: 'Motif Divider', hint: 'Rule with accent diamond' },
  { value: 'diagonal_wave', label: 'Diagonal Wave', hint: 'Angled accent ribbons' },
  { value: 'accent_bar_footer', label: 'Accent Bar', hint: 'Bold accent bar & page pill' },
  { value: 'brand_band_minimal', label: 'Tinted Band', hint: 'Soft tinted brand footer' },
  { value: 'signature_confidential', label: 'Confidential', hint: 'Confidential notice & contact' },
  { value: 'simple_line', label: 'Simple Line', hint: 'Thin rule, brand & page number' },
  { value: 'centered_minimal', label: 'Centered', hint: 'Rule with centered brand & page' },
  { value: 'page_number_only', label: 'Page Only', hint: 'Just the page number' },
  { value: 'contact_strip', label: 'Contact Strip', hint: 'Filled strip with contact line' },
  { value: 'none', label: 'None', hint: 'No footer' },
];

export type FormPageSize = 'letter' | 'a4';
export type PageOrientation = 'portrait' | 'landscape';
export type PageMarginPreset = 'narrow' | 'normal' | 'wide';
export type PageDensityScale = 'compact' | 'standard' | 'large';
export type PageVerticalLayout = 'top' | 'stretch' | 'distribute' | 'center';
export type WatermarkVariant = 'diagonal' | 'stamp_top_right' | 'stamp_bottom_right' | 'tiled';
export type WatermarkSize = 'sm' | 'md' | 'lg';

export interface PageWatermarkStyle {
  variant?: WatermarkVariant;
  color?: string;
  opacity?: number;
  size?: WatermarkSize;
  framed?: boolean;
}

export const PAGE_MARGIN_X_PT: Record<PageMarginPreset, number> = {
  narrow: 20,
  normal: 32,
  wide: 44,
};

export const PAGE_DENSITY_SCALE: Record<PageDensityScale, number> = {
  compact: 0.9,
  standard: 1.0,
  large: 1.08,
};

export function getPageMarginXPt(page: Pick<FormPage, 'marginPreset'>): number {
  return PAGE_MARGIN_X_PT[page.marginPreset ?? 'normal'];
}

export function getPageDensityScale(page: Pick<FormPage, 'densityScale'>): number {
  return PAGE_DENSITY_SCALE[page.densityScale ?? 'standard'];
}

export const LETTER_PAGE_POINTS = {
  widthIn: 8.5,
  heightIn: 11,
  widthPt: 612,
  heightPt: 792,
} as const;

export const A4_PAGE_POINTS = {
  widthMm: 210,
  heightMm: 297,
  widthPt: 595,
  heightPt: 842,
} as const;

export function getPageDimensionsPt(page: Pick<FormPage, 'size' | 'orientation'>): {
  widthPt: number;
  heightPt: number;
  label: string;
} {
  const base = page.size === 'a4' ? A4_PAGE_POINTS : LETTER_PAGE_POINTS;
  const isLandscape = page.orientation === 'landscape';
  return {
    widthPt: isLandscape ? base.heightPt : base.widthPt,
    heightPt: isLandscape ? base.widthPt : base.heightPt,
    label: `${page.size === 'a4' ? 'A4' : 'US Letter'}${isLandscape ? ' Landscape' : ''}`,
  };
}

/* -------------------------------------------------------------------------- */
/*  Section Cards & 8 Form Block Discriminated Union                          */
/* -------------------------------------------------------------------------- */

export type SectionCardVariant = 'header_bar_card' | 'tinted_callout' | 'frameless' | 'strip_bar';

export type FieldGridColumnCount = 1 | 2 | 4;
export type FieldGridInputType = 'text' | 'date' | 'number' | 'currency' | 'phone' | 'email';

export interface FieldGridItem {
  name: string;
  label: string;
  type: FieldGridInputType;
  inlineLabel?: boolean;
  required?: boolean;
  placeholder?: string;
}

export interface FieldGridBlock {
  type: 'field_grid';
  columns: FieldGridColumnCount;
  fields: FieldGridItem[];
}

export type CheckboxGroupLayout = 'inline' | 'grid_2' | 'grid_4' | 'vertical';

export interface CheckboxOptionItem {
  label: string;
  hasFillLine?: boolean;
}

export interface CheckboxGroupBlock {
  type: 'checkbox_group';
  prompt?: string;
  layout: CheckboxGroupLayout;
  options: CheckboxOptionItem[];
}

export interface MatrixChecklistBlock {
  type: 'matrix_checklist';
  columns: string[];
  items: string[];
}

export interface FillableTableColumn {
  header: string;
  widthPct: number;
  align?: 'left' | 'center' | 'right';
  prefilledValues?: string[];
}

export interface FillableTableBlock {
  type: 'fillable_table';
  columns: FillableTableColumn[];
  rowCount: number;
}

export interface TotalsStackRow {
  label: string;
  fieldName: string;
  highlight?: boolean;
}

export interface TotalsStackBlock {
  type: 'totals_stack';
  rows: TotalsStackRow[];
}

export interface RuledNotesBlock {
  type: 'ruled_notes';
  lineCount: number;
  fieldName: string;
  mode: 'lined' | 'open_box';
}

export interface NumberedClauseItem {
  number: string;
  title: string;
  body: string;
  includeCheckbox?: boolean;
}

export interface NumberedClausesBlock {
  type: 'numbered_clauses';
  introText?: string;
  badgeStyle: 'circle' | 'plain_number';
  items: NumberedClauseItem[];
}

export interface SignatureSigner {
  label: string;
  includeDate: boolean;
}

export interface SignatureRowBlock {
  type: 'signature_row';
  signers: SignatureSigner[];
}

export type FormBlock =
  | FieldGridBlock
  | CheckboxGroupBlock
  | MatrixChecklistBlock
  | FillableTableBlock
  | TotalsStackBlock
  | RuledNotesBlock
  | NumberedClausesBlock
  | SignatureRowBlock;

export type FormBlockType = FormBlock['type'];

export interface SectionCardStyle {
  accentColor?: string;
  headerBg?: string;
  showBorder?: boolean;
  paddingPt?: number;
}

export interface SectionCard {
  id: string;
  title?: string;
  variant: SectionCardVariant;
  blocks: FormBlock[];
  style?: SectionCardStyle;
}

export type ColSpan = 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10 | 11 | 12;

export type RowVerticalAlign = 'stretch' | 'top';

export interface GridColumn {
  colSpan: ColSpan;
  cards: SectionCard[];
}

export interface GridRow {
  id: string;
  columns: GridColumn[];
  /** Vertical alignment of cards across columns in this row (defaults to 'stretch'). */
  align?: RowVerticalAlign;
  /** Custom horizontal gap between columns in points (defaults to DOCUMENT_LAYOUT.colGapPt). */
  gapPt?: number;
  /** Hint to keep all cards in this row together without splitting across pages. */
  keepTogether?: boolean;
  /** Force a page break immediately before this row in HTML/PDF export. */
  pageBreakBefore?: boolean;
}

export interface FormPage {
  id: string;
  title: string;
  subtitle?: string;
  size: FormPageSize;
  orientation?: PageOrientation;
  marginPreset?: PageMarginPreset;
  densityScale?: PageDensityScale;
  verticalLayout?: PageVerticalLayout;
  rowGapPt?: number;
  watermark?: string;
  watermarkStyle?: PageWatermarkStyle;
  headerStyle: PageHeaderStyle;
  footerStyle: PageFooterStyle;
  showHeroPhoto: boolean;
  themeOverrides?: PageThemeOverrides;
  rows: GridRow[];
}

export interface FormPack {
  id: string;
  name: string;
  industry: string;
  description: string;
  theme: BrandTheme;
  pages: FormPage[];
}

/** Resolves effective BrandTheme for a specific FormPage, merging optional per-page overrides and ink-saver mode. */
export function resolvePageTheme(packTheme: BrandTheme, page: FormPage): BrandTheme {
  const merged: BrandTheme = !page.themeOverrides
    ? packTheme
    : {
        ...packTheme,
        mode: page.themeOverrides.mode ?? packTheme.mode,
        inputStyle: page.themeOverrides.inputStyle ?? packTheme.inputStyle,
        cornerAccent: page.themeOverrides.cornerAccent ?? packTheme.cornerAccent,
        palette: {
          ...packTheme.palette,
          ...(page.themeOverrides.palette ?? {}),
        },
      };
  if (!merged.inkSaver) return merged;
  return {
    ...merged,
    mode: 'light',
    palette: {
      ...merged.palette,
      pageBg: '#FFFFFF',
      cardBg: '#FFFFFF',
      cardHeaderBg: '#F1F5F9',
      cardHeaderText: '#0F172A',
      border: '#94A3B8',
      primaryText: '#0F172A',
      mutedText: '#475569',
      inputFill: '#FFFFFF',
    },
  };
}

/* -------------------------------------------------------------------------- */
/*  Runtime Zod Validation Schemas                                            */
/* -------------------------------------------------------------------------- */

const HexColorSchema = z
  .string()
  .regex(/^#[0-9A-Fa-f]{6}$/, 'Expected 6-digit hex color (e.g. #103254)');

const FieldNameSchema = z
  .string()
  .min(1)
  .regex(/^[a-zA-Z0-9_.-]+$/, 'Field name must use alphanumeric, _, ., or -');

export const BrandThemePaletteSchema = z.object({
  pageBg: HexColorSchema,
  cardBg: HexColorSchema,
  cardHeaderBg: HexColorSchema,
  cardHeaderText: HexColorSchema,
  border: HexColorSchema,
  primaryText: HexColorSchema,
  mutedText: HexColorSchema,
  accent: HexColorSchema,
  inputFill: HexColorSchema,
});

export const BrandThemeSchema = z.object({
  companyName: z.string().min(1),
  tagline: z.string().min(1),
  contactLine: z.string().min(1),
  logoDataUrl: z.string().optional(),
  heroPhotoDataUrl: z.string().optional(),
  mode: z.enum(['light', 'dark']),
  palette: BrandThemePaletteSchema,
  headingFont: z.enum(PACK_HEADING_FONTS),
  bodyFont: z.enum(PACK_BODY_FONTS),
  inputStyle: z.enum(['underline', 'shaded_box', 'bordered_cell', 'accent_left']),
  cornerAccent: z.enum([
    'none',
    'diagonal_ribbons',
    'bottom_bar',
    'top_strip',
    'left_spine',
    'page_frame',
    'corner_brackets',
  ]),
  blockRadius: z.number().min(0).max(24).optional(),
  inputRadius: z.number().min(0).max(24).optional(),
  fontScale: z.enum(['compact', 'standard', 'large']).optional(),
  headingCase: z.enum(['uppercase', 'title']).optional(),
  labelStyle: z.enum(['bold', 'uppercase_muted', 'clean']).optional(),
  borderWeight: z.enum(['none', 'hairline', 'standard', 'bold']).optional(),
  cardElevation: z.enum(['flat', 'subtle', 'left_accent']).optional(),
  tableStriped: z.boolean().optional(),
  tableGridStyle: z.enum(['full', 'horizontal', 'minimal']).optional(),
  inkSaver: z.boolean().optional(),
});

export const PageThemeOverridesSchema = z.object({
  mode: z.enum(['light', 'dark']).optional(),
  inputStyle: z.enum(['underline', 'shaded_box', 'bordered_cell', 'accent_left']).optional(),
  cornerAccent: z
    .enum([
      'none',
      'diagonal_ribbons',
      'bottom_bar',
      'top_strip',
      'left_spine',
      'page_frame',
      'corner_brackets',
    ])
    .optional(),
  palette: BrandThemePaletteSchema.partial().optional(),
});

export const FieldGridBlockSchema = z.object({
  type: z.literal('field_grid'),
  columns: z.union([z.literal(1), z.literal(2), z.literal(4)]),
  fields: z
    .array(
      z.object({
        name: FieldNameSchema,
        label: z.string().min(1),
        type: z.enum(['text', 'date', 'number', 'currency', 'phone', 'email']),
        inlineLabel: z.boolean().optional(),
        required: z.boolean().optional(),
        placeholder: z.string().max(120).optional(),
      }),
    )
    .min(1),
});

export const CheckboxGroupBlockSchema = z.object({
  type: z.literal('checkbox_group'),
  prompt: z.string().min(1).optional(),
  layout: z.enum(['inline', 'grid_2', 'grid_4', 'vertical']),
  options: z
    .array(
      z.object({
        label: z.string().min(1),
        hasFillLine: z.boolean().optional(),
      }),
    )
    .min(1),
});

export const MatrixChecklistBlockSchema = z.object({
  type: z.literal('matrix_checklist'),
  columns: z.array(z.string().min(1)).min(1),
  items: z.array(z.string().min(1)).min(1),
});

export const FillableTableBlockSchema = z.object({
  type: z.literal('fillable_table'),
  columns: z
    .array(
      z.object({
        header: z.string().min(1),
        widthPct: z.number().positive().max(100),
        align: z.enum(['left', 'center', 'right']).optional(),
        prefilledValues: z.array(z.string()).optional(),
      }),
    )
    .min(1),
  rowCount: z.number().int().min(1).max(30),
});

export const TotalsStackBlockSchema = z.object({
  type: z.literal('totals_stack'),
  rows: z
    .array(
      z.object({
        label: z.string().min(1),
        fieldName: FieldNameSchema,
        highlight: z.boolean().optional(),
      }),
    )
    .min(1),
});

export const RuledNotesBlockSchema = z.object({
  type: z.literal('ruled_notes'),
  lineCount: z.number().int().min(1).max(20),
  fieldName: FieldNameSchema,
  mode: z.enum(['lined', 'open_box']),
});

export const NumberedClausesBlockSchema = z.object({
  type: z.literal('numbered_clauses'),
  introText: z.string().min(1).optional(),
  badgeStyle: z.enum(['circle', 'plain_number']),
  items: z
    .array(
      z.object({
        number: z.string().min(1),
        title: z.string().min(1),
        body: z.string().min(1),
        includeCheckbox: z.boolean().optional(),
      }),
    )
    .min(1),
});

export const SignatureRowBlockSchema = z.object({
  type: z.literal('signature_row'),
  signers: z
    .array(
      z.object({
        label: z.string().min(1),
        includeDate: z.boolean(),
      }),
    )
    .min(1),
});

export const FormBlockSchema = z.discriminatedUnion('type', [
  FieldGridBlockSchema,
  CheckboxGroupBlockSchema,
  MatrixChecklistBlockSchema,
  FillableTableBlockSchema,
  TotalsStackBlockSchema,
  RuledNotesBlockSchema,
  NumberedClausesBlockSchema,
  SignatureRowBlockSchema,
]);

export const SectionCardStyleSchema = z.object({
  accentColor: z
    .string()
    .regex(/^#[0-9a-fA-F]{6}$/)
    .optional(),
  headerBg: z
    .string()
    .regex(/^#[0-9a-fA-F]{6}$/)
    .optional(),
  showBorder: z.boolean().optional(),
  paddingPt: z.number().min(0).max(24).optional(),
});

export const SectionCardSchema = z.object({
  id: z.string().min(1),
  title: z.string().min(1).optional(),
  variant: z.enum(['header_bar_card', 'tinted_callout', 'frameless', 'strip_bar']),
  blocks: z.array(FormBlockSchema).min(1),
  style: SectionCardStyleSchema.optional(),
});

const ColSpanSchema = z.union([
  z.literal(1),
  z.literal(2),
  z.literal(3),
  z.literal(4),
  z.literal(5),
  z.literal(6),
  z.literal(7),
  z.literal(8),
  z.literal(9),
  z.literal(10),
  z.literal(11),
  z.literal(12),
]);

export const GridColumnSchema = z.object({
  colSpan: ColSpanSchema,
  cards: z.array(SectionCardSchema).min(1),
});

export const GridRowSchema = z.object({
  id: z.string().min(1),
  columns: z.array(GridColumnSchema).min(1),
  align: z.enum(['stretch', 'top']).optional(),
  gapPt: z.number().min(0).max(32).optional(),
  keepTogether: z.boolean().optional(),
  pageBreakBefore: z.boolean().optional(),
});

export const PageWatermarkStyleSchema = z.object({
  variant: z.enum(['diagonal', 'stamp_top_right', 'stamp_bottom_right', 'tiled']).optional(),
  color: z
    .string()
    .regex(/^#[0-9a-fA-F]{6}$/)
    .optional(),
  opacity: z.number().min(0.03).max(0.6).optional(),
  size: z.enum(['sm', 'md', 'lg']).optional(),
  framed: z.boolean().optional(),
});

export const FormPageSchema = z.object({
  id: z.string().min(1),
  title: z.string().min(1),
  subtitle: z.string().min(1).optional(),
  size: z.enum(['letter', 'a4']),
  orientation: z.enum(['portrait', 'landscape']).optional(),
  marginPreset: z.enum(['narrow', 'normal', 'wide']).optional(),
  densityScale: z.enum(['compact', 'standard', 'large']).optional(),
  verticalLayout: z.enum(['top', 'stretch', 'distribute', 'center']).optional(),
  rowGapPt: z.number().min(2).max(36).optional(),
  watermark: z.string().max(40).optional(),
  watermarkStyle: PageWatermarkStyleSchema.optional(),
  headerStyle: z.enum(PAGE_HEADER_STYLES),
  footerStyle: z.enum(PAGE_FOOTER_STYLES),
  showHeroPhoto: z.boolean(),
  themeOverrides: PageThemeOverridesSchema.optional(),
  rows: z.array(GridRowSchema).min(1),
});

export const FormPackSchema = z.object({
  id: z.string().min(1),
  name: z.string().min(1),
  industry: z.string().min(1),
  description: z.string().min(1),
  theme: BrandThemeSchema,
  pages: z.array(FormPageSchema).min(1),
});

/* -------------------------------------------------------------------------- */
/*  AI Pack Generator & Marketplace Listing Kit Schemas                       */
/* -------------------------------------------------------------------------- */

export type PackAestheticName =
  | 'Corporate Navy & Amber'
  | 'Dark Luxury Gold'
  | 'Modern Slate & Teal'
  | 'Warm Minimal Neutral'
  | 'Botanical Sage & Charcoal'
  | 'Executive Crimson & Slate';

export interface BuyerDeliverySheet {
  headline: string;
  welcomeNote: string;
  includedFiles: string[];
  quickStartSteps: string[];
  licenseSummary: string;
  supportNote: string;
}

export interface MarketplaceListingKit {
  industry: string;
  companyName: string;
  aesthetic: string;
  seoTitle: string;
  tags: string[];
  description: string;
  buyerDeliverySheet: BuyerDeliverySheet;
}

export interface GeneratedFormPackPayload {
  pack: FormPack;
  marketplaceKit: MarketplaceListingKit;
}

export const BuyerDeliverySheetSchema = z.object({
  headline: z.string().min(1),
  welcomeNote: z.string().min(1),
  includedFiles: z.array(z.string().min(1)).min(1),
  quickStartSteps: z.array(z.string().min(1)).min(1),
  licenseSummary: z.string().min(1),
  supportNote: z.string().min(1),
});

export const MarketplaceListingKitSchema = z.object({
  industry: z.string().min(1),
  companyName: z.string().min(1),
  aesthetic: z.string().min(1),
  seoTitle: z.string().min(5).max(140),
  tags: z.array(z.string().min(1).max(20)).length(13),
  description: z.string().min(20),
  buyerDeliverySheet: BuyerDeliverySheetSchema,
});

export const GeneratedFormPackPayloadSchema = z.object({
  pack: FormPackSchema,
  marketplaceKit: MarketplaceListingKitSchema,
});
