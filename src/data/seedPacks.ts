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

  /* 6. SERVICE WORK ORDER */
  {
    id: 'preset-work-order',
    name: 'Service Work Order',
    shortLabel: 'Work Order',
    industry: 'Field Services',
    description:
      'Job dispatch info, priority checkboxes, parts & labor table, notes, and sign-off.',
    theme: {
      ...BASE_THEME,
      palette: {
        pageBg: '#FFFFFF',
        cardBg: '#F8FAFC',
        cardHeaderBg: '#1E293B',
        cardHeaderText: '#FFFFFF',
        border: '#CBD5E1',
        primaryText: '#0F172A',
        mutedText: '#475569',
        accent: '#D97706',
        inputFill: '#F1F5F9',
      },
      headingFont: 'Montserrat',
      bodyFont: 'Inter',
      inputStyle: 'shaded_box',
      cornerAccent: 'bottom_bar',
      blockRadius: 6,
      inputRadius: 4,
    },
    pages: [
      {
        id: 'wo-p1',
        title: 'Service Work Order',
        subtitle: 'Field Dispatch, Parts & Technician Sign-Off',
        size: 'letter',
        headerStyle: 'logo_split_header',
        footerStyle: 'motif_divider',
        showHeroPhoto: false,
        rows: [
          {
            id: 'wo-r1',
            columns: [
              {
                colSpan: 7,
                cards: [
                  {
                    id: 'wo-c1',
                    title: 'Job & Client Information',
                    variant: 'header_bar_card',
                    blocks: [
                      {
                        type: 'field_grid',
                        columns: 2,
                        fields: [
                          { name: 'wo_number', label: 'Work Order #', type: 'text' },
                          { name: 'wo_date', label: 'Service Date', type: 'date' },
                          { name: 'wo_client', label: 'Client Name', type: 'text' },
                          { name: 'wo_phone', label: 'Phone', type: 'phone' },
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
                    id: 'wo-c2',
                    title: 'Priority & Status',
                    variant: 'header_bar_card',
                    blocks: [
                      {
                        type: 'checkbox_group',
                        layout: 'grid_2',
                        options: [
                          { label: 'Standard' },
                          { label: 'Urgent' },
                          { label: 'Warranty' },
                          { label: 'Follow-Up' },
                        ],
                      },
                    ],
                  },
                ],
              },
            ],
          },
          {
            id: 'wo-r2',
            columns: [
              {
                colSpan: 12,
                cards: [
                  {
                    id: 'wo-c3',
                    title: 'Parts, Materials & Labor',
                    variant: 'header_bar_card',
                    blocks: [
                      {
                        type: 'fillable_table',
                        rowCount: 5,
                        columns: [
                          { header: 'Description / Part #', widthPct: 54, align: 'left' },
                          { header: 'Qty', widthPct: 12, align: 'center' },
                          { header: 'Rate', widthPct: 16, align: 'right' },
                          { header: 'Total', widthPct: 18, align: 'right' },
                        ],
                      },
                    ],
                  },
                ],
              },
            ],
          },
          {
            id: 'wo-r3',
            columns: [
              {
                colSpan: 12,
                cards: [
                  {
                    id: 'wo-c4',
                    title: 'Work Performed & Technician Notes',
                    variant: 'header_bar_card',
                    blocks: [
                      {
                        type: 'ruled_notes',
                        fieldName: 'wo_notes',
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
            id: 'wo-r4',
            columns: [
              {
                colSpan: 12,
                cards: [
                  {
                    id: 'wo-c5',
                    variant: 'frameless',
                    blocks: [
                      {
                        type: 'signature_row',
                        signers: [
                          { label: 'Technician Signature', includeDate: true },
                          { label: 'Customer Approval', includeDate: true },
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

  /* 7. EVENT BOOKING (DARK MODE) */
  {
    id: 'preset-event-booking',
    name: 'Event Booking',
    shortLabel: 'Event',
    industry: 'Events & Hospitality',
    description:
      'Dark-mode event request with venue details, package options, timeline, and approval.',
    theme: {
      ...BASE_THEME,
      mode: 'dark',
      palette: {
        pageBg: '#0E1217',
        cardBg: '#161C24',
        cardHeaderBg: '#232C38',
        cardHeaderText: '#F8FAFC',
        border: '#2F3B4B',
        primaryText: '#F1F5F9',
        mutedText: '#94A3B8',
        accent: '#D4A853',
        inputFill: '#1B232E',
      },
      headingFont: 'Playfair Display',
      bodyFont: 'Inter',
      inputStyle: 'shaded_box',
      cornerAccent: 'none',
      blockRadius: 8,
      inputRadius: 5,
    },
    pages: [
      {
        id: 'evt-p1',
        title: 'Event Booking Request',
        subtitle: 'Schedule, Package Selection & Reservation Confirmation',
        size: 'letter',
        headerStyle: 'dark_emblem_hero',
        footerStyle: 'motif_divider',
        showHeroPhoto: false,
        rows: [
          {
            id: 'evt-r1',
            columns: [
              {
                colSpan: 7,
                cards: [
                  {
                    id: 'evt-c1',
                    title: 'Event & Host Details',
                    variant: 'header_bar_card',
                    blocks: [
                      {
                        type: 'field_grid',
                        columns: 2,
                        fields: [
                          { name: 'evt_host', label: 'Host / Client Name', type: 'text' },
                          { name: 'evt_date', label: 'Event Date', type: 'date' },
                          { name: 'evt_venue', label: 'Venue / Location', type: 'text' },
                          { name: 'evt_guests', label: 'Est. Guest Count', type: 'number' },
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
                    id: 'evt-c2',
                    title: 'Package & Add-Ons',
                    variant: 'header_bar_card',
                    blocks: [
                      {
                        type: 'checkbox_group',
                        layout: 'vertical',
                        options: [
                          { label: 'Full-Service Package' },
                          { label: 'Lighting & Sound' },
                          { label: 'Extended Hours' },
                          { label: 'Custom Request', hasFillLine: true },
                        ],
                      },
                    ],
                  },
                ],
              },
            ],
          },
          {
            id: 'evt-r2',
            columns: [
              {
                colSpan: 12,
                cards: [
                  {
                    id: 'evt-c3',
                    title: 'Event Schedule & Key Moments',
                    variant: 'header_bar_card',
                    blocks: [
                      {
                        type: 'fillable_table',
                        rowCount: 4,
                        columns: [
                          { header: 'Time', widthPct: 18, align: 'center' },
                          { header: 'Activity / Milestone', widthPct: 48, align: 'left' },
                          { header: 'Lead / Notes', widthPct: 34, align: 'left' },
                        ],
                      },
                    ],
                  },
                ],
              },
            ],
          },
          {
            id: 'evt-r3',
            columns: [
              {
                colSpan: 12,
                cards: [
                  {
                    id: 'evt-c4',
                    title: 'Special Requests & Setup Notes',
                    variant: 'header_bar_card',
                    blocks: [
                      {
                        type: 'ruled_notes',
                        fieldName: 'evt_notes',
                        lineCount: 3,
                        mode: 'lined',
                      },
                    ],
                  },
                ],
              },
            ],
          },
          {
            id: 'evt-r4',
            columns: [
              {
                colSpan: 12,
                cards: [
                  {
                    id: 'evt-c5',
                    variant: 'tinted_callout',
                    title: 'Reservation Approval',
                    blocks: [
                      {
                        type: 'signature_row',
                        signers: [
                          { label: 'Client Signature', includeDate: true },
                          { label: 'Coordinator Signature', includeDate: true },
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

  /* 8. CLIENT FEEDBACK & SURVEY */
  {
    id: 'preset-feedback',
    name: 'Client Feedback',
    shortLabel: 'Feedback',
    industry: 'Customer Experience',
    description: 'Post-service evaluation with rating matrix, recommendation check, and comments.',
    theme: {
      ...BASE_THEME,
      palette: {
        pageBg: '#FFFFFF',
        cardBg: '#F8FAFC',
        cardHeaderBg: '#312E81',
        cardHeaderText: '#FFFFFF',
        border: '#CBD5E1',
        primaryText: '#1E1B4B',
        mutedText: '#475569',
        accent: '#6366F1',
        inputFill: '#F1F5F9',
      },
      headingFont: 'Plus Jakarta Sans',
      bodyFont: 'DM Sans',
      inputStyle: 'bordered_cell',
      cornerAccent: 'none',
      blockRadius: 10,
      inputRadius: 6,
    },
    pages: [
      {
        id: 'fb-p1',
        title: 'Client Feedback Survey',
        subtitle: 'Help Us Improve Your Experience',
        size: 'letter',
        headerStyle: 'compact_banner',
        footerStyle: 'motif_divider',
        showHeroPhoto: false,
        rows: [
          {
            id: 'fb-r1',
            columns: [
              {
                colSpan: 12,
                cards: [
                  {
                    id: 'fb-c1',
                    title: 'Visit Information',
                    variant: 'header_bar_card',
                    blocks: [
                      {
                        type: 'field_grid',
                        columns: 4,
                        fields: [
                          { name: 'fb_name', label: 'Name (Optional)', type: 'text' },
                          { name: 'fb_date', label: 'Service Date', type: 'date' },
                          { name: 'fb_service', label: 'Service Received', type: 'text' },
                          { name: 'fb_rep', label: 'Team Member', type: 'text' },
                        ],
                      },
                    ],
                  },
                ],
              },
            ],
          },
          {
            id: 'fb-r2',
            columns: [
              {
                colSpan: 12,
                cards: [
                  {
                    id: 'fb-c2',
                    title: 'Service Quality Rating',
                    variant: 'header_bar_card',
                    blocks: [
                      {
                        type: 'matrix_checklist',
                        columns: ['Poor', 'Fair', 'Good', 'Great'],
                        items: [
                          'Communication & scheduling clarity',
                          'Punctuality & professionalism',
                          'Overall quality of work delivered',
                          'Value for investment',
                          'Ease of billing & follow-up',
                        ],
                      },
                    ],
                  },
                ],
              },
            ],
          },
          {
            id: 'fb-r3',
            columns: [
              {
                colSpan: 12,
                cards: [
                  {
                    id: 'fb-c3',
                    title: 'Recommendation & Follow-Up',
                    variant: 'tinted_callout',
                    blocks: [
                      {
                        type: 'checkbox_group',
                        prompt: 'Would you recommend us to a friend or colleague?',
                        layout: 'inline',
                        options: [
                          { label: 'Definitely Yes' },
                          { label: 'Probably Yes' },
                          { label: 'Not Sure' },
                          { label: 'No' },
                        ],
                      },
                    ],
                  },
                ],
              },
            ],
          },
          {
            id: 'fb-r4',
            columns: [
              {
                colSpan: 12,
                cards: [
                  {
                    id: 'fb-c4',
                    title: 'Comments & Suggestions',
                    variant: 'header_bar_card',
                    blocks: [
                      {
                        type: 'ruled_notes',
                        fieldName: 'fb_comments',
                        lineCount: 5,
                        mode: 'lined',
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

  /* 9. EXPENSE REPORT */
  {
    id: 'preset-expense',
    name: 'Expense Report',
    shortLabel: 'Expense',
    industry: 'Finance & Operations',
    description:
      'Reimbursement form with itemized expenses table, summary totals, and manager approval.',
    theme: {
      ...BASE_THEME,
      palette: {
        pageBg: '#FDFBF7',
        cardBg: '#F6F2EA',
        cardHeaderBg: '#292524',
        cardHeaderText: '#FAFAF9',
        border: '#D6D0C4',
        primaryText: '#1C1917',
        mutedText: '#57534E',
        accent: '#B45309',
        inputFill: '#FFFFFF',
      },
      headingFont: 'Montserrat',
      bodyFont: 'Lato',
      inputStyle: 'bordered_cell',
      cornerAccent: 'none',
      blockRadius: 6,
      inputRadius: 4,
    },
    pages: [
      {
        id: 'exp-p1',
        title: 'Expense Reimbursement',
        subtitle: 'Employee & Project Expense Summary',
        size: 'letter',
        headerStyle: 'ribbon_title_bar',
        footerStyle: 'motif_divider',
        showHeroPhoto: false,
        rows: [
          {
            id: 'exp-r1',
            columns: [
              {
                colSpan: 12,
                cards: [
                  {
                    id: 'exp-c1',
                    title: 'Submitter & Period',
                    variant: 'header_bar_card',
                    blocks: [
                      {
                        type: 'field_grid',
                        columns: 4,
                        fields: [
                          { name: 'exp_employee', label: 'Employee Name', type: 'text' },
                          { name: 'exp_dept', label: 'Department / Project', type: 'text' },
                          { name: 'exp_period', label: 'Report Period', type: 'text' },
                          { name: 'exp_submitted', label: 'Date Submitted', type: 'date' },
                        ],
                      },
                    ],
                  },
                ],
              },
            ],
          },
          {
            id: 'exp-r2',
            columns: [
              {
                colSpan: 12,
                cards: [
                  {
                    id: 'exp-c2',
                    title: 'Itemized Expenses',
                    variant: 'header_bar_card',
                    blocks: [
                      {
                        type: 'fillable_table',
                        rowCount: 6,
                        columns: [
                          { header: 'Date', widthPct: 16, align: 'center' },
                          { header: 'Category', widthPct: 22, align: 'left' },
                          { header: 'Vendor & Business Purpose', widthPct: 44, align: 'left' },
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
            id: 'exp-r3',
            columns: [
              {
                colSpan: 7,
                cards: [
                  {
                    id: 'exp-c3',
                    title: 'Receipt Notes',
                    variant: 'tinted_callout',
                    blocks: [
                      {
                        type: 'ruled_notes',
                        fieldName: 'exp_notes',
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
                    id: 'exp-c4',
                    title: 'Reimbursement Summary',
                    variant: 'header_bar_card',
                    blocks: [
                      {
                        type: 'totals_stack',
                        rows: [
                          { label: 'Total Expenses', fieldName: 'exp_total' },
                          { label: 'Less: Advances', fieldName: 'exp_advances' },
                          { label: 'Net Reimbursement', fieldName: 'exp_net', highlight: true },
                        ],
                      },
                    ],
                  },
                ],
              },
            ],
          },
          {
            id: 'exp-r4',
            columns: [
              {
                colSpan: 12,
                cards: [
                  {
                    id: 'exp-c5',
                    variant: 'frameless',
                    blocks: [
                      {
                        type: 'signature_row',
                        signers: [
                          { label: 'Employee Signature', includeDate: true },
                          { label: 'Manager Approval', includeDate: true },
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

  /* 10. CREATIVE BRIEF (DARK MODE) */
  {
    id: 'preset-creative-brief',
    name: 'Creative Brief',
    shortLabel: 'Brief',
    industry: 'Design & Agencies',
    description:
      'Dark-mode project kickoff with deliverables, milestone schedule, direction notes, and sign-off.',
    theme: {
      ...BASE_THEME,
      mode: 'dark',
      palette: {
        pageBg: '#0B1120',
        cardBg: '#111827',
        cardHeaderBg: '#1E293B',
        cardHeaderText: '#F8FAFC',
        border: '#334155',
        primaryText: '#F1F5F9',
        mutedText: '#94A3B8',
        accent: '#38BDF8',
        inputFill: '#172033',
      },
      headingFont: 'Plus Jakarta Sans',
      bodyFont: 'Inter',
      inputStyle: 'shaded_box',
      cornerAccent: 'bottom_bar',
      blockRadius: 8,
      inputRadius: 6,
    },
    pages: [
      {
        id: 'brf-p1',
        title: 'Creative Project Brief',
        subtitle: 'Scope, Deliverables & Creative Direction',
        size: 'letter',
        headerStyle: 'logo_split_header',
        footerStyle: 'motif_divider',
        showHeroPhoto: false,
        rows: [
          {
            id: 'brf-r1',
            columns: [
              {
                colSpan: 7,
                cards: [
                  {
                    id: 'brf-c1',
                    title: 'Project Overview',
                    variant: 'header_bar_card',
                    blocks: [
                      {
                        type: 'field_grid',
                        columns: 2,
                        fields: [
                          { name: 'brf_project', label: 'Project Name', type: 'text' },
                          { name: 'brf_launch', label: 'Target Launch', type: 'date' },
                          { name: 'brf_client', label: 'Client / Brand', type: 'text' },
                          { name: 'brf_contact', label: 'Primary Contact', type: 'email' },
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
                    id: 'brf-c2',
                    title: 'Key Deliverables',
                    variant: 'header_bar_card',
                    blocks: [
                      {
                        type: 'checkbox_group',
                        layout: 'vertical',
                        options: [
                          { label: 'Brand Identity' },
                          { label: 'Web / UI Design' },
                          { label: 'Campaign Assets' },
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
            id: 'brf-r2',
            columns: [
              {
                colSpan: 12,
                cards: [
                  {
                    id: 'brf-c3',
                    title: 'Milestones & Review Dates',
                    variant: 'header_bar_card',
                    blocks: [
                      {
                        type: 'fillable_table',
                        rowCount: 4,
                        columns: [
                          { header: 'Phase / Milestone', widthPct: 48, align: 'left' },
                          { header: 'Owner', widthPct: 26, align: 'left' },
                          { header: 'Target Date', widthPct: 26, align: 'center' },
                        ],
                      },
                    ],
                  },
                ],
              },
            ],
          },
          {
            id: 'brf-r3',
            columns: [
              {
                colSpan: 12,
                cards: [
                  {
                    id: 'brf-c4',
                    title: 'Audience, Tone & Visual References',
                    variant: 'header_bar_card',
                    blocks: [
                      {
                        type: 'ruled_notes',
                        fieldName: 'brf_direction',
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
            id: 'brf-r4',
            columns: [
              {
                colSpan: 12,
                cards: [
                  {
                    id: 'brf-c5',
                    variant: 'frameless',
                    blocks: [
                      {
                        type: 'signature_row',
                        signers: [
                          { label: 'Client Sign-Off', includeDate: true },
                          { label: 'Creative Lead', includeDate: true },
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
