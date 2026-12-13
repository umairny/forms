import type {
  BodyFont,
  BrandPalette,
  HeadingFont,
  PageBlock,
  PageBlockType,
} from '../types/kit';

export interface ThemePreset {
  id: string;
  name: string;
  palette: BrandPalette;
}

export const THEME_PRESETS: ThemePreset[] = [
  {
    id: 'quiet-luxury-neutral',
    name: 'Quiet Luxury Neutral',
    palette: {
      background: '#F8F5F0',
      cardBg: '#EFEAE2',
      text: '#2B2420',
      muted: '#7A6F68',
      accent: '#2B2420',
    },
  },
  {
    id: 'soft-blush-minimal',
    name: 'Soft Blush Minimal',
    palette: {
      background: '#FCF7F6',
      cardBg: '#F3E6E3',
      text: '#342423',
      muted: '#8A716E',
      accent: '#342423',
    },
  },
  {
    id: 'editorial-noir',
    name: 'Editorial Noir',
    palette: {
      background: '#161514',
      cardBg: '#23201E',
      text: '#F3EEE8',
      muted: '#A69C93',
      accent: '#F3EEE8',
    },
  },
  {
    id: 'sage-botanical',
    name: 'Sage Botanical',
    palette: {
      background: '#F4F6F2',
      cardBg: '#E6ECE3',
      text: '#222C24',
      muted: '#667468',
      accent: '#222C24',
    },
  },
];

export interface FontPairOption {
  id: string;
  label: string;
  headingFont: HeadingFont;
  bodyFont: BodyFont;
}

export const FONT_PAIR_OPTIONS: FontPairOption[] = [
  {
    id: 'cormorant-dm-sans',
    label: 'Cormorant Garamond + DM Sans',
    headingFont: 'Cormorant Garamond',
    bodyFont: 'DM Sans',
  },
  {
    id: 'playfair-lato',
    label: 'Playfair Display + Lato',
    headingFont: 'Playfair Display',
    bodyFont: 'Lato',
  },
  {
    id: 'cormorant-lato',
    label: 'Cormorant Garamond + Lato',
    headingFont: 'Cormorant Garamond',
    bodyFont: 'Lato',
  },
  {
    id: 'playfair-dm-sans',
    label: 'Playfair Display + DM Sans',
    headingFont: 'Playfair Display',
    bodyFont: 'DM Sans',
  },
];

export interface AddBlockOption {
  type: PageBlockType;
  label: string;
  shortDesc: string;
}

export const ADD_BLOCK_OPTIONS: AddBlockOption[] = [
  { type: 'header', label: 'Header', shortDesc: 'Eyebrow, display title & subtitle' },
  { type: 'field_row', label: 'Text Input Row', shortDesc: '2-column fillable AcroForm fields' },
  { type: 'yes_no_checklist', label: 'Yes/No Checklist', shortDesc: 'Health or safety yes/no grid' },
  { type: 'clause_list', label: 'Legal Clause', shortDesc: 'Numbered waiver & policy terms' },
  { type: 'checkbox_choice', label: 'Checkbox Choice', shortDesc: 'Selectable style or option boxes' },
  { type: 'signature_block', label: 'Signature Block', shortDesc: 'Client & date signature lines' },
  { type: 'info_card', label: 'Care Card', shortDesc: 'Tinted card with bullets & QR toggle' },
  { type: 'menu_section', label: 'Menu Category', shortDesc: 'Service names, notes & pricing' },
  { type: 'button_links', label: 'Delivery Link Buttons', shortDesc: 'Clickable template URL buttons' },
];

export function createDefaultBlock(type: PageBlockType, studioName: string): PageBlock {
  const uid = Math.random().toString(36).slice(2, 7);

  switch (type) {
    case 'header':
      return {
        type: 'header',
        eyebrow: `${studioName} · Studio Form`,
        title: 'Untitled Section Header',
        subtitle: 'Add a concise client instruction or editorial introduction here.',
      };
    case 'field_row':
      return {
        type: 'field_row',
        columns: [
          { label: 'Client Field', fieldName: `field_${uid}_a`, type: 'text' },
          { label: 'Date / Secondary Field', fieldName: `field_${uid}_b`, type: 'date' },
        ],
      };
    case 'yes_no_checklist':
      return {
        type: 'yes_no_checklist',
        sectionTitle: 'Client Screening Questions',
        items: [
          { id: `q_${uid}_1`, question: 'Do you have any sensitivities or allergies we should note?' },
          { id: `q_${uid}_2`, question: 'Have you received a similar studio treatment within the past 6 weeks?' },
        ],
      };
    case 'clause_list':
      return {
        type: 'clause_list',
        sectionTitle: 'Studio Policy & Disclosure',
        clauses: [
          'Client Responsibility: I confirm all disclosed information is complete and accurate prior to today’s treatment.',
          'Appointment Etiquette: Cancellations or rescheduling require at least 24 hours advance notice.',
        ],
      };
    case 'checkbox_choice':
      return {
        type: 'checkbox_choice',
        prompt: 'Select Your Preferred Option',
        options: ['Natural Classic Finish', 'Soft Textured Blend', 'Custom Editorial Style'],
      };
    case 'signature_block':
      return {
        type: 'signature_block',
        fields: ['client_signature', 'date'],
      };
    case 'info_card':
      return {
        type: 'info_card',
        headline: 'Studio Care Ritual',
        bullets: [
          'Keep the treated area dry and away from direct steam for the first 24 hours.',
          'Cleanse gently each evening with an oil-free studio cleanser.',
        ],
        showQrPlaceholder: false,
      };
    case 'menu_section':
      return {
        type: 'menu_section',
        category: 'Signature Treatments',
        items: [
          {
            name: 'Bespoke Studio Session',
            price: '$145',
            note: '60 min · Tailored consultation and finishing ritual.',
          },
          {
            name: 'Maintenance Refresh',
            price: '$85',
            note: '45 min · Recommended every 2–3 weeks.',
          },
        ],
      };
    case 'button_links':
      return {
        type: 'button_links',
        buttons: [
          {
            label: 'Open Editable Template Link',
            url: 'https://studiokit.example.com/template',
          },
        ],
      };
  }
}
