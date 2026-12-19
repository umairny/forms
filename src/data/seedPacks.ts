import type { BrandTheme, FormPack } from '../types/formPack';

const BASE_THEME: BrandTheme = {
  companyName: 'Your Business Name',
  tagline: 'Your Tagline or Specialty',
  contactLine: '(555) 000-0000  ·  hello@yourbusiness.com  ·  yourbusiness.com',
  mode: 'light',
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
  headingFont: 'Plus Jakarta Sans',
  bodyFont: 'Inter',
  inputStyle: 'shaded_box',
  cornerAccent: 'none',
  blockRadius: 8,
  inputRadius: 6,
};

export interface StarterPreset extends FormPack {
  shortLabel: string;
}

export const STARTER_PRESETS: StarterPreset[] = [
  /* 1. BLANK FORM */
  {
    id: 'preset-blank',
    name: 'Blank Form',
    shortLabel: 'Blank',
    industry: 'General',
    description: 'Clean single-page form with one starter section — build anything from scratch.',
    theme: { ...BASE_THEME, palette: { ...BASE_THEME.palette } },
    pages: [
      {
        id: 'blank-p1',
        title: 'Untitled Form',
        subtitle: 'Form Subtitle or Reference',
        size: 'letter',
        headerStyle: 'logo_split_header',
        footerStyle: 'motif_divider',
        showHeroPhoto: false,
        rows: [
          {
            id: 'blank-r1',
            columns: [
              {
                colSpan: 12,
                cards: [
                  {
                    id: 'blank-c1',
                    title: 'Section 1',
                    variant: 'header_bar_card',
                    blocks: [
                      {
                        type: 'field_grid',
                        columns: 2,
                        fields: [
                          { name: 'full_name', label: 'Full Name', type: 'text' },
                          { name: 'date', label: 'Date', type: 'date' },
                          { name: 'email', label: 'Email', type: 'email' },
                          { name: 'phone', label: 'Phone', type: 'phone' },
                        ],
                      },
                    ],
                  },
                ],
              },
            ],
          },
        ],
      },
    ],
  },

  /* 2. CLIENT INTAKE */
  {
    id: 'preset-intake',
    name: 'Client Intake',
    shortLabel: 'Intake',
    industry: 'Client Onboarding',
    description: 'Contact details, service options checklist, notes area, and client signature.',
    theme: {
      ...BASE_THEME,
      palette: {
        pageBg: '#FAF9F5',
        cardBg: '#F2F4EE',
        cardHeaderBg: '#2F4338',
        cardHeaderText: '#FAF9F5',
        border: '#CFD8CE',
        primaryText: '#23332A',
        mutedText: '#5F7165',
        accent: '#6E8B74',
        inputFill: '#F7F8F4',
      },
      headingFont: 'Cormorant Garamond',
      bodyFont: 'DM Sans',
      inputStyle: 'underline',
      blockRadius: 8,
      inputRadius: 0,
    },
    pages: [
      {
        id: 'intake-p1',
        title: 'Client Intake Form',
        subtitle: 'New Client Information & Preferences',
        size: 'letter',
        headerStyle: 'logo_split_header',
        footerStyle: 'motif_divider',
        showHeroPhoto: false,
        rows: [
          {
            id: 'intake-r1',
            columns: [
              {
                colSpan: 7,
                cards: [
                  {
                    id: 'intake-c1',
                    title: 'Client Details',
                    variant: 'header_bar_card',
                    blocks: [
                      {
                        type: 'field_grid',
                        columns: 2,
                        fields: [
                          { name: 'client_name', label: 'Full Name', type: 'text' },
                          { name: 'intake_date', label: 'Date', type: 'date' },
                          { name: 'client_phone', label: 'Phone', type: 'phone' },
                          { name: 'client_email', label: 'Email', type: 'email' },
                        ],
                      },
                    ],
                  },
                ],
              },
              {
                colSpan: 5,
                cards: [
                  {
                    id: 'intake-c2',
                    title: 'Services Requested',
                    variant: 'header_bar_card',
                    blocks: [
                      {
                        type: 'checkbox_group',
                        layout: 'vertical',
                        options: [
                          { label: 'Initial Consultation' },
                          { label: 'Standard Service' },
                          { label: 'Follow-Up Visit' },
                          { label: 'Other', hasFillLine: true },
                        ],
                      },
                    ],
                  },
                ],
              },
            ],
          },
          {
            id: 'intake-r2',
            columns: [
              {
                colSpan: 12,
                cards: [
                  {
                    id: 'intake-c3',
                    title: 'Goals & Additional Notes',
                    variant: 'header_bar_card',
                    blocks: [
                      {
                        type: 'ruled_notes',
                        fieldName: 'client_notes',
                        lineCount: 5,
                        mode: 'lined',
                      },
                    ],
                  },
                ],
              },
            ],
          },
          {
            id: 'intake-r3',
            columns: [
              {
                colSpan: 12,
                cards: [
                  {
                    id: 'intake-c4',
                    title: 'Confirmation',
                    variant: 'tinted_callout',
                    blocks: [
                      {
                        type: 'signature_row',
                        signers: [{ label: 'Client Signature', includeDate: true }],
                      },
                    ],
                  },
                ],
              },
            ],
          },
        ],
      },
    ],
  },

  /* 3. QUOTE / INVOICE */
  {
    id: 'preset-invoice',
    name: 'Quote & Invoice',
    shortLabel: 'Invoice',
    industry: 'Billing & Estimates',
    description:
      'Client billing details, itemized line-items table, notes, totals stack, and approval.',
    theme: { ...BASE_THEME, palette: { ...BASE_THEME.palette } },
    pages: [
      {
        id: 'inv-p1',
        title: 'Quote / Invoice',
        subtitle: 'Itemized Services & Payment Summary',
        size: 'letter',
        headerStyle: 'logo_split_header',
        footerStyle: 'motif_divider',
        showHeroPhoto: false,
        rows: [
          {
            id: 'inv-r1',
            columns: [
              {
                colSpan: 12,
                cards: [
                  {
                    id: 'inv-c1',
                    title: 'Billing Details',
                    variant: 'header_bar_card',
                    blocks: [
                      {
                        type: 'field_grid',
                        columns: 4,
                        fields: [
                          { name: 'bill_to', label: 'Bill To', type: 'text' },
                          { name: 'invoice_no', label: 'Invoice #', type: 'text' },
                          { name: 'issue_date', label: 'Issue Date', type: 'date' },
                          { name: 'due_date', label: 'Due Date', type: 'date' },
                        ],
                      },
                    ],
                  },
                ],
              },
            ],
          },
          {
            id: 'inv-r2',
            columns: [
              {
                colSpan: 12,
                cards: [
                  {
                    id: 'inv-c2',
                    title: 'Line Items',
                    variant: 'header_bar_card',
                    blocks: [
                      {
                        type: 'fillable_table',
                        rowCount: 6,
                        columns: [
                          { header: 'Description', widthPct: 50, align: 'left' },
                          { header: 'Qty', widthPct: 14, align: 'center' },
                          { header: 'Rate', widthPct: 18, align: 'right' },
                          { header: 'Amount', widthPct: 18, align: 'right' },
                        ],
                      },
                    ],
                  },
                ],
              },
            ],
          },
          {
            id: 'inv-r3',
            columns: [
              {
                colSpan: 7,
                cards: [
                  {
                    id: 'inv-c3',
                    title: 'Payment Notes & Terms',
                    variant: 'header_bar_card',
                    blocks: [
                      {
                        type: 'ruled_notes',
                        fieldName: 'payment_notes',
                        lineCount: 4,
                        mode: 'lined',
                      },
                    ],
                  },
                ],
              },
              {
                colSpan: 5,
                cards: [
                  {
                    id: 'inv-c4',
                    title: 'Summary',
                    variant: 'header_bar_card',
                    blocks: [
                      {
                        type: 'totals_stack',
                        rows: [
                          { label: 'Subtotal', fieldName: 'subtotal' },
                          { label: 'Tax', fieldName: 'tax' },
                          { label: 'Total Due', fieldName: 'total_due', highlight: true },
                        ],
                      },
                    ],
                  },
                ],
              },
            ],
          },
          {
            id: 'inv-r4',
            columns: [
              {
                colSpan: 12,
                cards: [
                  {
                    id: 'inv-c5',
                    variant: 'frameless',
                    blocks: [
                      {
                        type: 'signature_row',
                        signers: [
                          { label: 'Client Approval', includeDate: true },
                          { label: 'Authorized By', includeDate: true },
                        ],
                      },
                    ],
                  },
                ],
              },
            ],
          },
        ],
      },
    ],
  },

  /* 4. CONSENT / WAIVER */
  {
    id: 'preset-waiver',
    name: 'Consent & Waiver',
    shortLabel: 'Waiver',
    industry: 'Agreements & Legal',
    description:
      'Participant details, numbered agreement clauses with checkboxes, and dual signatures.',
    theme: {
      ...BASE_THEME,
      palette: {
        pageBg: '#FDFBF7',
        cardBg: '#F6F0E6',
        cardHeaderBg: '#9A4A35',
        cardHeaderText: '#FFFFFF',
        border: '#DFD2C0',
        primaryText: '#3A261E',
        mutedText: '#7D6458',
        accent: '#C96A4B',
        inputFill: '#FBF7F0',
      },
      headingFont: 'Playfair Display',
      bodyFont: 'Lato',
      cornerAccent: 'bottom_bar',
      blockRadius: 6,
      inputRadius: 4,
    },
    pages: [
      {
        id: 'waiver-p1',
        title: 'Consent & Liability Waiver',
        subtitle: 'Service Agreement & Participant Acknowledgment',
        size: 'letter',
        headerStyle: 'compact_banner',
        footerStyle: 'motif_divider',
        showHeroPhoto: false,
        rows: [
          {
            id: 'waiver-r1',
            columns: [
              {
                colSpan: 12,
                cards: [
                  {
                    id: 'waiver-c1',
                    title: 'Participant Information',
                    variant: 'header_bar_card',
                    blocks: [
                      {
                        type: 'field_grid',
                        columns: 4,
                        fields: [
                          { name: 'participant_name', label: 'Full Name', type: 'text' },
                          { name: 'participant_phone', label: 'Phone', type: 'phone' },
                          { name: 'participant_email', label: 'Email', type: 'email' },
                          { name: 'waiver_date', label: 'Date', type: 'date' },
                        ],
                      },
                    ],
                  },
                ],
              },
            ],
          },
          {
            id: 'waiver-r2',
            columns: [
              {
                colSpan: 12,
                cards: [
                  {
                    id: 'waiver-c2',
                    title: 'Terms & Acknowledgments',
                    variant: 'header_bar_card',
                    blocks: [
                      {
                        type: 'numbered_clauses',
                        badgeStyle: 'circle',
                        introText: 'Please review and check each clause below before signing.',
                        items: [
                          {
                            number: '1',
                            title: 'Scope of Service',
                            body: 'I confirm that the service details, timeline, and pricing have been explained clearly and all my questions were answered.',
                            includeCheckbox: true,
                          },
                          {
                            number: '2',
                            title: 'Cancellation & Rescheduling',
                            body: 'I understand that at least 24 hours notice is required to reschedule or cancel without a cancellation fee.',
                            includeCheckbox: true,
                          },
                          {
                            number: '3',
                            title: 'Release & Acknowledgment',
                            body: 'I voluntarily consent to proceed and agree to follow all provided instructions and safety guidelines.',
                            includeCheckbox: true,
                          },
                        ],
                      },
                    ],
                  },
                ],
              },
            ],
          },
          {
            id: 'waiver-r3',
            columns: [
              {
                colSpan: 12,
                cards: [
                  {
                    id: 'waiver-c3',
                    title: 'Signatures',
                    variant: 'tinted_callout',
                    blocks: [
                      {
                        type: 'signature_row',
                        signers: [
                          { label: 'Participant Signature', includeDate: true },
                          { label: 'Representative Signature', includeDate: true },
                        ],
                      },
                    ],
                  },
                ],
              },
            ],
          },
        ],
      },
    ],
  },

  /* 5. CHECKLIST / INSPECTION */
  {
    id: 'preset-checklist',
    name: 'Checklist & Inspection',
    shortLabel: 'Checklist',
    industry: 'Operations & QA',
    description: 'Job metadata, Pass / Fail / N/A matrix checklist, findings notes, and sign-off.',
    theme: {
      ...BASE_THEME,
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
      headingFont: 'Montserrat',
      bodyFont: 'Inter',
      inputStyle: 'bordered_cell',
      blockRadius: 0,
      inputRadius: 0,
    },
    pages: [
      {
        id: 'chk-p1',
        title: 'Inspection Checklist',
        subtitle: 'Quality Control & Completion Sign-Off',
        size: 'letter',
        headerStyle: 'logo_split_header',
        footerStyle: 'motif_divider',
        showHeroPhoto: false,
        rows: [
          {
            id: 'chk-r1',
            columns: [
              {
                colSpan: 12,
                cards: [
                  {
                    id: 'chk-c1',
                    title: 'Reference Information',
                    variant: 'header_bar_card',
                    blocks: [
                      {
                        type: 'field_grid',
                        columns: 4,
                        fields: [
                          { name: 'ref_id', label: 'Job / Order #', type: 'text' },
                          { name: 'location', label: 'Location', type: 'text' },
                          { name: 'inspector', label: 'Inspector', type: 'text' },
                          { name: 'inspect_date', label: 'Date', type: 'date' },
                        ],
                      },
                    ],
                  },
                ],
              },
            ],
          },
          {
            id: 'chk-r2',
            columns: [
              {
                colSpan: 12,
                cards: [
                  {
                    id: 'chk-c2',
                    title: 'Verification Items',
                    variant: 'header_bar_card',
                    blocks: [
                      {
                        type: 'matrix_checklist',
                        columns: ['Pass', 'Fail', 'N/A'],
                        items: [
                          'Work area prepared and safety requirements verified',
                          'Primary deliverables completed to specification',
                          'Equipment, materials, and finish inspected',
                          'Client walkthrough completed and items documented',
                        ],
                      },
                    ],
                  },
                ],
              },
            ],
          },
          {
            id: 'chk-r3',
            columns: [
              {
                colSpan: 12,
                cards: [
                  {
                    id: 'chk-c3',
                    title: 'Findings & Follow-Up Notes',
                    variant: 'header_bar_card',
                    blocks: [
                      {
                        type: 'ruled_notes',
                        fieldName: 'inspection_notes',
                        lineCount: 4,
                        mode: 'lined',
                      },
                    ],
                  },
                ],
              },
            ],
          },
          {
            id: 'chk-r4',
            columns: [
              {
                colSpan: 12,
                cards: [
                  {
                    id: 'chk-c4',
                    variant: 'frameless',
                    blocks: [
                      {
                        type: 'signature_row',
                        signers: [
                          { label: 'Inspector Signature', includeDate: true },
                          { label: 'Client Sign-Off', includeDate: true },
                        ],
                      },
                    ],
                  },
                ],
              },
            ],
          },
        ],
      },
    ],
  },
];

/** Default initial workspace starts with a single clean Blank Form. */
export const SEED_FORM_PACKS: FormPack[] = [STARTER_PRESETS[0]!];
