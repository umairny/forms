import type {
  BrandTheme,
  BrandThemePalette,
  CornerAccent,
  FormBlock,
  FormBlockType,
  FormPage,
  GridRow,
  InputStyle,
  PackBodyFont,
  PackHeadingFont,
  SectionCard,
  ThemeMode,
} from '../types/formPack';

export interface FormPackThemePreset {
  id: string;
  name: string;
  mode: ThemeMode;
  headingFont: PackHeadingFont;
  bodyFont: PackBodyFont;
  inputStyle: InputStyle;
  cornerAccent: CornerAccent;
  blockRadius?: number;
  inputRadius?: number;
  palette: BrandThemePalette;
}

export const FORM_PACK_PRESETS: FormPackThemePreset[] = [
  /* --- LIGHT PRESETS (8) --- */
  {
    id: 'executive-navy-amber',
    name: 'Executive Navy & Amber',
    mode: 'light',
    headingFont: 'Montserrat',
    bodyFont: 'Inter',
    inputStyle: 'bordered_cell',
    cornerAccent: 'diagonal_ribbons',
    blockRadius: 6,
    inputRadius: 4,
    palette: {
      pageBg: '#FFFFFF',
      cardBg: '#F7F9FC',
      cardHeaderBg: '#103254',
      cardHeaderText: '#FFFFFF',
      border: '#CBD5E1',
      primaryText: '#103254',
      mutedText: '#4B5B6B',
      accent: '#D98A12',
      inputFill: '#F8FAFC',
    },
  },
  {
    id: 'nordic-slate-teal',
    name: 'Nordic Slate & Teal',
    mode: 'light',
    headingFont: 'Plus Jakarta Sans',
    bodyFont: 'Inter',
    inputStyle: 'shaded_box',
    cornerAccent: 'none',
    blockRadius: 8,
    inputRadius: 6,
    palette: {
      pageBg: '#FFFFFF',
      cardBg: '#F8FAFC',
      cardHeaderBg: '#0F172A',
      cardHeaderText: '#FFFFFF',
      border: '#CBD5E1',
      primaryText: '#0F172A',
      mutedText: '#475569',
      accent: '#0D9488',
      inputFill: '#F1F5F9',
    },
  },
  {
    id: 'quiet-luxury-cream-espresso',
    name: 'Quiet Luxury Espresso',
    mode: 'light',
    headingFont: 'Cormorant Garamond',
    bodyFont: 'DM Sans',
    inputStyle: 'underline',
    cornerAccent: 'none',
    blockRadius: 6,
    inputRadius: 0,
    palette: {
      pageBg: '#F8F5F0',
      cardBg: '#EFEAE2',
      cardHeaderBg: '#2B2420',
      cardHeaderText: '#F8F5F0',
      border: '#D6CEC4',
      primaryText: '#2B2420',
      mutedText: '#625852',
      accent: '#8B735B',
      inputFill: '#FBF9F6',
    },
  },
  {
    id: 'botanical-sage-ivory',
    name: 'Botanical Sage & Ivory',
    mode: 'light',
    headingFont: 'Cormorant Garamond',
    bodyFont: 'DM Sans',
    inputStyle: 'underline',
    cornerAccent: 'none',
    blockRadius: 10,
    inputRadius: 0,
    palette: {
      pageBg: '#FAF9F5',
      cardBg: '#F2F4EE',
      cardHeaderBg: '#2F4338',
      cardHeaderText: '#FAF9F5',
      border: '#CFD8CE',
      primaryText: '#23332A',
      mutedText: '#516257',
      accent: '#5B7A62',
      inputFill: '#F7F8F4',
    },
  },
  {
    id: 'terracotta-warm-sand',
    name: 'Terracotta & Warm Sand',
    mode: 'light',
    headingFont: 'Playfair Display',
    bodyFont: 'Lato',
    inputStyle: 'shaded_box',
    cornerAccent: 'bottom_bar',
    blockRadius: 8,
    inputRadius: 6,
    palette: {
      pageBg: '#FDFBF7',
      cardBg: '#F6F0E6',
      cardHeaderBg: '#8A3E2B',
      cardHeaderText: '#FFFFFF',
      border: '#DFD2C0',
      primaryText: '#3A261E',
      mutedText: '#6C5549',
      accent: '#C96A4B',
      inputFill: '#FBF7F0',
    },
  },
  {
    id: 'swiss-editorial-mono',
    name: 'Swiss Editorial Mono',
    mode: 'light',
    headingFont: 'Montserrat',
    bodyFont: 'Inter',
    inputStyle: 'bordered_cell',
    cornerAccent: 'none',
    blockRadius: 0,
    inputRadius: 0,
    palette: {
      pageBg: '#FFFFFF',
      cardBg: '#FAFAFA',
      cardHeaderBg: '#111111',
      cardHeaderText: '#FFFFFF',
      border: '#D4D4D4',
      primaryText: '#111111',
      mutedText: '#525252',
      accent: '#DC2626',
      inputFill: '#FFFFFF',
    },
  },
  {
    id: 'emerald-champagne',
    name: 'Emerald & Champagne',
    mode: 'light',
    headingFont: 'Playfair Display',
    bodyFont: 'DM Sans',
    inputStyle: 'bordered_cell',
    cornerAccent: 'none',
    blockRadius: 6,
    inputRadius: 4,
    palette: {
      pageBg: '#FCFBF8',
      cardBg: '#F3F6F3',
      cardHeaderBg: '#133A2E',
      cardHeaderText: '#F5E6C8',
      border: '#C9D6CE',
      primaryText: '#133A2E',
      mutedText: '#495E55',
      accent: '#B58E43',
      inputFill: '#FFFFFF',
    },
  },
  {
    id: 'burgundy-parchment',
    name: 'Burgundy & Parchment',
    mode: 'light',
    headingFont: 'Playfair Display',
    bodyFont: 'Lato',
    inputStyle: 'bordered_cell',
    cornerAccent: 'bottom_bar',
    blockRadius: 4,
    inputRadius: 2,
    palette: {
      pageBg: '#FBF9F4',
      cardBg: '#F5F0E6',
      cardHeaderBg: '#5C1B29',
      cardHeaderText: '#FBF9F4',
      border: '#D9CBB8',
      primaryText: '#2F151A',
      mutedText: '#694D52',
      accent: '#9E3348',
      inputFill: '#FFFFFF',
    },
  },

  /* --- DARK PRESETS (6) --- */
  {
    id: 'charcoal-burnished-gold',
    name: 'Charcoal & Burnished Gold',
    mode: 'dark',
    headingFont: 'Plus Jakarta Sans',
    bodyFont: 'DM Sans',
    inputStyle: 'shaded_box',
    cornerAccent: 'bottom_bar',
    blockRadius: 6,
    inputRadius: 4,
    palette: {
      pageBg: '#0F161B',
      cardBg: '#162129',
      cardHeaderBg: '#C8A461',
      cardHeaderText: '#0F161B',
      border: '#2B3A45',
      primaryText: '#F4EFE8',
      mutedText: '#A3B2BD',
      accent: '#C8A461',
      inputFill: '#1B2832',
    },
  },
  {
    id: 'midnight-indigo-cyan',
    name: 'Midnight Indigo & Cyan',
    mode: 'dark',
    headingFont: 'Plus Jakarta Sans',
    bodyFont: 'Inter',
    inputStyle: 'shaded_box',
    cornerAccent: 'bottom_bar',
    blockRadius: 8,
    inputRadius: 6,
    palette: {
      pageBg: '#0B1020',
      cardBg: '#131B31',
      cardHeaderBg: '#1E293B',
      cardHeaderText: '#F1F5F9',
      border: '#2A3655',
      primaryText: '#F1F5F9',
      mutedText: '#94A3B8',
      accent: '#38BDF8',
      inputFill: '#18233E',
    },
  },
  {
    id: 'obsidian-rose-gold',
    name: 'Obsidian & Rose Gold',
    mode: 'dark',
    headingFont: 'Cormorant Garamond',
    bodyFont: 'DM Sans',
    inputStyle: 'underline',
    cornerAccent: 'none',
    blockRadius: 6,
    inputRadius: 0,
    palette: {
      pageBg: '#141112',
      cardBg: '#1E191B',
      cardHeaderBg: '#D4A394',
      cardHeaderText: '#141112',
      border: '#382F32',
      primaryText: '#F7EFEA',
      mutedText: '#B8A8A2',
      accent: '#D4A394',
      inputFill: '#262022',
    },
  },
  {
    id: 'forest-pine-brass',
    name: 'Forest Pine & Brass',
    mode: 'dark',
    headingFont: 'Playfair Display',
    bodyFont: 'DM Sans',
    inputStyle: 'shaded_box',
    cornerAccent: 'none',
    blockRadius: 8,
    inputRadius: 4,
    palette: {
      pageBg: '#0D1714',
      cardBg: '#13221D',
      cardHeaderBg: '#1D332B',
      cardHeaderText: '#F2E7D3',
      border: '#274239',
      primaryText: '#EEF3F0',
      mutedText: '#9EB5AC',
      accent: '#D4AF6A',
      inputFill: '#192C25',
    },
  },
  {
    id: 'graphite-electric-amber',
    name: 'Graphite & Electric Amber',
    mode: 'dark',
    headingFont: 'Montserrat',
    bodyFont: 'Inter',
    inputStyle: 'bordered_cell',
    cornerAccent: 'diagonal_ribbons',
    blockRadius: 4,
    inputRadius: 2,
    palette: {
      pageBg: '#121316',
      cardBg: '#1A1C21',
      cardHeaderBg: '#252830',
      cardHeaderText: '#F8FAFC',
      border: '#323640',
      primaryText: '#F3F4F6',
      mutedText: '#9CA3AF',
      accent: '#F59E0B',
      inputFill: '#202329',
    },
  },
  {
    id: 'plum-noir-champagne',
    name: 'Plum Noir & Champagne',
    mode: 'dark',
    headingFont: 'Cormorant Garamond',
    bodyFont: 'Lato',
    inputStyle: 'underline',
    cornerAccent: 'bottom_bar',
    blockRadius: 8,
    inputRadius: 0,
    palette: {
      pageBg: '#161019',
      cardBg: '#201826',
      cardHeaderBg: '#32253B',
      cardHeaderText: '#F7EFE6',
      border: '#41324C',
      primaryText: '#F5EEF8',
      mutedText: '#B7A7C2',
      accent: '#E2C290',
      inputFill: '#281E30',
    },
  },
];

export const FORM_BLOCK_CATALOG: Array<{
  type: FormBlockType;
  label: string;
  desc: string;
}> = [
  { type: 'field_grid', label: 'Field Grid', desc: '1, 2, or 4-col fillable fields' },
  { type: 'checkbox_group', label: 'Checkbox Group', desc: 'Inline, grid, or vertical options' },
  { type: 'matrix_checklist', label: 'Matrix Checklist', desc: 'Pass / N/A inspection rows' },
  { type: 'fillable_table', label: 'Fillable Table', desc: 'Multi-column itemized ledger' },
  { type: 'totals_stack', label: 'Totals Stack', desc: 'Subtotal, tax & total summary' },
  { type: 'ruled_notes', label: 'Ruled Notes', desc: 'Lined or open notes box' },
  { type: 'numbered_clauses', label: 'Numbered Clauses', desc: 'Contract & waiver terms' },
  { type: 'signature_row', label: 'Signature Row', desc: 'Signer & date execution lines' },
];

export function uid(prefix: string): string {
  const token =
    typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function'
      ? crypto.randomUUID().slice(0, 8)
      : Math.random().toString(36).slice(2, 10);
  return `${prefix}_${token}`;
}

export function createDefaultFormBlock(type: FormBlockType): FormBlock {
  const id = uid('f').slice(2, 6);
  switch (type) {
    case 'field_grid':
      return {
        type: 'field_grid',
        columns: 2,
        fields: [
          { name: `field_${id}_1`, label: 'Field Label 1', type: 'text' },
          { name: `field_${id}_2`, label: 'Field Label 2', type: 'date' },
        ],
      };
    case 'checkbox_group':
      return {
        type: 'checkbox_group',
        prompt: 'Select Applicable Options:',
        layout: 'grid_2',
        options: [
          { label: 'Option One' },
          { label: 'Option Two' },
          { label: 'Option Three' },
          { label: 'Other', hasFillLine: true },
        ],
      };
    case 'matrix_checklist':
      return {
        type: 'matrix_checklist',
        columns: ['Pass', 'N/A'],
        items: [
          'Inspect primary equipment and verify operation',
          'Confirm site cleanliness and safety compliance',
          'Deliver documentation and final walkthrough review',
        ],
      };
    case 'fillable_table':
      return {
        type: 'fillable_table',
        rowCount: 5,
        columns: [
          { header: 'Item / Description', widthPct: 55, align: 'left' },
          { header: 'Qty', widthPct: 15, align: 'center' },
          { header: 'Amount', widthPct: 30, align: 'right' },
        ],
      };
    case 'totals_stack':
      return {
        type: 'totals_stack',
        rows: [
          { label: 'Subtotal', fieldName: `sub_${id}` },
          { label: 'Tax / Fees', fieldName: `tax_${id}` },
          { label: 'Total Due', fieldName: `total_${id}`, highlight: true },
        ],
      };
    case 'ruled_notes':
      return {
        type: 'ruled_notes',
        fieldName: `notes_${id}`,
        lineCount: 4,
        mode: 'lined',
      };
    case 'numbered_clauses':
      return {
        type: 'numbered_clauses',
        badgeStyle: 'circle',
        items: [
          {
            number: '1',
            title: 'Service Terms & Authorization',
            body: 'Client authorizes the service scope and schedule detailed on this form and acknowledges all applicable studio or contractor policies.',
            includeCheckbox: true,
          },
        ],
      };
    case 'signature_row':
      return {
        type: 'signature_row',
        signers: [
          { label: 'Client Signature', includeDate: true },
          { label: 'Authorized Representative', includeDate: true },
        ],
      };
  }
}

export function createDefaultSectionCard(title = 'New Section'): SectionCard {
  return {
    id: uid('card'),
    title,
    variant: 'header_bar_card',
    blocks: [createDefaultFormBlock('field_grid')],
  };
}

export type QuickSectionPresetId =
  | 'client_info'
  | 'two_col'
  | 'line_items'
  | 'checkbox_options'
  | 'inspection_matrix'
  | 'totals_summary'
  | 'ruled_notes'
  | 'terms_clauses'
  | 'signature_row';

export const QUICK_SECTION_PRESETS: Array<{
  id: QuickSectionPresetId;
  label: string;
  description: string;
}> = [
  { id: 'client_info', label: 'Client / Contact Info', description: '2-column input grid' },
  { id: 'two_col', label: '2-Column Row (6+6)', description: 'Side-by-side section cards' },
  { id: 'line_items', label: 'Line-Item Table', description: 'Description, Qty, Rate, Amount' },
  { id: 'checkbox_options', label: 'Checkbox Options', description: 'Multi-select checkboxes' },
  { id: 'inspection_matrix', label: 'Inspection Matrix', description: 'Pass / Fail / N/A table' },
  { id: 'totals_summary', label: 'Totals Summary', description: 'Subtotal, Tax, Grand Total' },
  { id: 'ruled_notes', label: 'Ruled Notes Box', description: 'Multi-line notes area' },
  { id: 'terms_clauses', label: 'Terms & Clauses', description: 'Numbered agreement terms' },
  { id: 'signature_row', label: 'Signature & Date', description: 'Frameless signer lines' },
];

export function createQuickSectionRow(presetId: QuickSectionPresetId): GridRow {
  const rowId = uid('row');
  switch (presetId) {
    case 'client_info':
      return {
        id: rowId,
        columns: [
          {
            colSpan: 12,
            cards: [
              {
                id: uid('card'),
                title: 'Client & Contact Information',
                variant: 'header_bar_card',
                blocks: [
                  {
                    type: 'field_grid',
                    columns: 2,
                    fields: [
                      { name: 'client_name', label: 'Client Full Name', type: 'text' },
                      { name: 'phone', label: 'Phone Number', type: 'text' },
                      { name: 'email', label: 'Email Address', type: 'text' },
                      { name: 'service_date', label: 'Date', type: 'date' },
                    ],
                  },
                ],
              },
            ],
          },
        ],
      };
    case 'two_col':
      return {
        id: rowId,
        columns: [
          { colSpan: 6, cards: [createDefaultSectionCard('Left Section')] },
          { colSpan: 6, cards: [createDefaultSectionCard('Right Section')] },
        ],
      };
    case 'line_items':
      return {
        id: rowId,
        columns: [
          {
            colSpan: 12,
            cards: [
              {
                id: uid('card'),
                title: 'Itemized Services & Pricing',
                variant: 'header_bar_card',
                blocks: [createDefaultFormBlock('fillable_table')],
              },
            ],
          },
        ],
      };
    case 'checkbox_options':
      return {
        id: rowId,
        columns: [
          {
            colSpan: 12,
            cards: [
              {
                id: uid('card'),
                title: 'Service Options',
                variant: 'header_bar_card',
                blocks: [createDefaultFormBlock('checkbox_group')],
              },
            ],
          },
        ],
      };
    case 'inspection_matrix':
      return {
        id: rowId,
        columns: [
          {
            colSpan: 12,
            cards: [
              {
                id: uid('card'),
                title: 'Inspection Checklist',
                variant: 'header_bar_card',
                blocks: [createDefaultFormBlock('matrix_checklist')],
              },
            ],
          },
        ],
      };
    case 'totals_summary':
      return {
        id: rowId,
        columns: [
          {
            colSpan: 7,
            cards: [
              {
                id: uid('card'),
                title: 'Notes & Payment Terms',
                variant: 'tinted_callout',
                blocks: [createDefaultFormBlock('ruled_notes')],
              },
            ],
          },
          {
            colSpan: 5,
            cards: [
              {
                id: uid('card'),
                title: 'Quote Summary',
                variant: 'header_bar_card',
                blocks: [createDefaultFormBlock('totals_stack')],
              },
            ],
          },
        ],
      };
    case 'ruled_notes':
      return {
        id: rowId,
        columns: [
          {
            colSpan: 12,
            cards: [
              {
                id: uid('card'),
                title: 'Notes & Special Instructions',
                variant: 'tinted_callout',
                blocks: [createDefaultFormBlock('ruled_notes')],
              },
            ],
          },
        ],
      };
    case 'terms_clauses':
      return {
        id: rowId,
        columns: [
          {
            colSpan: 12,
            cards: [
              {
                id: uid('card'),
                title: 'Terms & Conditions',
                variant: 'header_bar_card',
                blocks: [createDefaultFormBlock('numbered_clauses')],
              },
            ],
          },
        ],
      };
    case 'signature_row':
      return {
        id: rowId,
        columns: [
          {
            colSpan: 12,
            cards: [
              {
                id: uid('card'),
                variant: 'frameless',
                blocks: [createDefaultFormBlock('signature_row')],
              },
            ],
          },
        ],
      };
  }
}

export function createBlankFormPage(pageNumber: number, packTheme: BrandTheme): FormPage {
  return {
    id: uid(`page${pageNumber}`),
    title: `Untitled Operational Form ${pageNumber}`,
    subtitle: 'Custom Branded Form Page',
    size: 'letter',
    headerStyle: packTheme.mode === 'dark' ? 'dark_emblem_hero' : 'logo_split_header',
    footerStyle: packTheme.cornerAccent === 'diagonal_ribbons' ? 'diagonal_wave' : 'motif_divider',
    showHeroPhoto: false,
    rows: [
      {
        id: uid('row'),
        columns: [
          {
            colSpan: 12,
            cards: [createDefaultSectionCard('Client & Project Overview')],
          },
        ],
      },
      {
        id: uid('row'),
        columns: [
          {
            colSpan: 12,
            cards: [
              {
                id: uid('card'),
                title: 'Notes & Action Items',
                variant: 'tinted_callout',
                blocks: [createDefaultFormBlock('ruled_notes')],
              },
            ],
          },
        ],
      },
    ],
  };
}
