import type {
  BrandTheme,
  BrandThemePalette,
  CornerAccent,
  FormBlock,
  FormBlockType,
  FormPage,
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
  palette: BrandThemePalette;
}

export const FORM_PACK_PRESETS: FormPackThemePreset[] = [
  {
    id: 'truecraft-navy-amber',
    name: 'TrueCraft Navy & Amber',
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
  {
    id: 'pulsewave-charcoal-gold',
    name: 'PulseWave Charcoal & Gold',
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
  {
    id: 'pulsewave-blue-white',
    name: 'PulseWave Blue & White',
    mode: 'light',
    headingFont: 'Plus Jakarta Sans',
    bodyFont: 'DM Sans',
    inputStyle: 'underline',
    cornerAccent: 'bottom_bar',
    palette: {
      pageBg: '#FFFFFF',
      cardBg: '#F8FBFD',
      cardHeaderBg: '#122938',
      cardHeaderText: '#FFFFFF',
      border: '#C4D7E3',
      primaryText: '#122938',
      mutedText: '#5B7080',
      accent: '#2B8CBE',
      inputFill: '#F2F7FA',
    },
  },
  {
    id: 'quiet-luxury-cream-espresso',
    name: 'Quiet Luxury Cream & Espresso',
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
      accent: '#8B735B',
      inputFill: '#FBF9F6',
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
  return `${prefix}_${Math.random().toString(36).slice(2, 8)}`;
}

export function createDefaultFormBlock(type: FormBlockType): FormBlock {
  const id = Math.random().toString(36).slice(2, 6);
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

export function createBlankFormPage(
  pageNumber: number,
  packTheme: BrandTheme,
): FormPage {
  return {
    id: uid(`page${pageNumber}`),
    title: `Untitled Operational Form ${pageNumber}`,
    subtitle: 'Custom Branded Form Page',
    size: 'letter',
    headerStyle:
      packTheme.mode === 'dark' ? 'dark_emblem_hero' : 'logo_split_header',
    footerStyle:
      packTheme.cornerAccent === 'diagonal_ribbons'
        ? 'diagonal_wave'
        : 'motif_divider',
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
