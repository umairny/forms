import type { FormPack } from '../types/formPack';

/* -------------------------------------------------------------------------- */
/*  PACK 1: Medspa & Aesthetics Pack (Lumiere Style)                          */
/* -------------------------------------------------------------------------- */

export const lumiereMedspaPack: FormPack = {
  id: 'pack-lumiere-medspa',
  name: 'Medspa & Aesthetics Pack',
  industry: 'Medspa & Clinical Aesthetics',
  description:
    '3-page clinical beauty pack with Client Consultation & Medical Intake, Informed Consent & Liability Waiver, and Treatment Invoice & Aftercare Plan.',
  theme: {
    companyName: 'Atelier Lumière Medspa',
    tagline: 'Clinical Aesthetics · Regenerative Skincare & Injectable Artistry',
    contactLine: '(310) 555-0192  ·  care@atelierlumiere.com  ·  Beverly Hills, CA',
    mode: 'light',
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
    cornerAccent: 'none',
    blockRadius: 8,
    inputRadius: 4,
  },
  pages: [
    {
      id: 'lm-p1-intake',
      title: 'Client Consultation & Medical Intake',
      subtitle: 'Confidential Health History & Skin Assessment',
      size: 'letter',
      headerStyle: 'logo_split_header',
      footerStyle: 'brand_contact',
      showHeroPhoto: false,
      rows: [
        {
          id: 'lm-p1-r1',
          columns: [
            {
              colSpan: 7,
              cards: [
                {
                  id: 'lm-p1-client',
                  title: 'Client Information',
                  variant: 'header_bar_card',
                  blocks: [
                    {
                      type: 'field_grid',
                      columns: 2,
                      fields: [
                        { name: 'client_full_name', label: 'Full Legal Name', type: 'text' },
                        { name: 'client_dob', label: 'Date of Birth', type: 'date' },
                        { name: 'client_phone', label: 'Mobile Phone', type: 'phone' },
                        { name: 'client_email', label: 'Email Address', type: 'email' },
                        { name: 'emergency_contact', label: 'Emergency Contact', type: 'text' },
                        { name: 'emergency_phone', label: 'Emergency Phone', type: 'phone' },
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
                  id: 'lm-p1-goals',
                  title: 'Treatment Interests',
                  variant: 'header_bar_card',
                  blocks: [
                    {
                      type: 'checkbox_group',
                      layout: 'vertical',
                      options: [
                        { label: 'Neuromodulators / Wrinkle Relaxers' },
                        { label: 'Dermal Fillers & Contouring' },
                        { label: 'HydraFacial / Clinical Peel' },
                        { label: 'Microneedling / Laser Resurfacing' },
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
          id: 'lm-p1-r2',
          columns: [
            {
              colSpan: 12,
              cards: [
                {
                  id: 'lm-p1-medical',
                  title: 'Medical History & Contraindications',
                  variant: 'header_bar_card',
                  blocks: [
                    {
                      type: 'matrix_checklist',
                      columns: ['Yes', 'No'],
                      items: [
                        'Currently pregnant, nursing, or trying to conceive',
                        'History of severe allergies, anaphylaxis, or lidocaine sensitivity',
                        'Active skin infection, cold sores, or recent isotretinoin (Accutane) use',
                        'Autoimmune disorder, blood-thinning medication, or keloid scarring',
                      ],
                    },
                    {
                      type: 'ruled_notes',
                      fieldName: 'current_medications',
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
          id: 'lm-p1-r3',
          columns: [
            {
              colSpan: 12,
              cards: [
                {
                  id: 'lm-p1-sign',
                  title: 'Client Attestation',
                  variant: 'tinted_callout',
                  blocks: [
                    {
                      type: 'signature_row',
                      signers: [
                        { label: 'Client Signature', includeDate: true },
                        { label: 'Practitioner Review', includeDate: true },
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
    {
      id: 'lm-p2-consent',
      title: 'Treatment Consent & Liability Waiver',
      subtitle: 'Informed Consent, Risks & Photography Release',
      size: 'letter',
      headerStyle: 'compact_banner',
      footerStyle: 'brand_contact',
      showHeroPhoto: false,
      rows: [
        {
          id: 'lm-p2-r1',
          columns: [
            {
              colSpan: 12,
              cards: [
                {
                  id: 'lm-p2-proc',
                  title: 'Scheduled Procedure Details',
                  variant: 'header_bar_card',
                  blocks: [
                    {
                      type: 'field_grid',
                      columns: 4,
                      fields: [
                        { name: 'consent_client', label: 'Client Name', type: 'text' },
                        { name: 'consent_provider', label: 'Provider', type: 'text' },
                        { name: 'consent_procedure', label: 'Treatment Area', type: 'text' },
                        { name: 'consent_date', label: 'Visit Date', type: 'date' },
                      ],
                    },
                  ],
                },
              ],
            },
          ],
        },
        {
          id: 'lm-p2-r2',
          columns: [
            {
              colSpan: 12,
              cards: [
                {
                  id: 'lm-p2-clauses',
                  title: 'Informed Consent & Acknowledgment',
                  variant: 'header_bar_card',
                  blocks: [
                    {
                      type: 'numbered_clauses',
                      badgeStyle: 'circle',
                      introText:
                        'Please read and initial each clause to confirm you understand the procedure and aftercare.',
                      items: [
                        {
                          number: '1',
                          title: 'Nature of Treatment & Expected Results',
                          body: 'I understand cosmetic treatments are elective and individual results vary. No guarantees have been made regarding exact outcomes.',
                          includeCheckbox: true,
                        },
                        {
                          number: '2',
                          title: 'Potential Side Effects & Risks',
                          body: 'Temporary redness, swelling, bruising, or tenderness may occur. I agree to contact the clinic promptly if unexpected symptoms arise.',
                          includeCheckbox: true,
                        },
                        {
                          number: '3',
                          title: 'Aftercare & Clinical Photography',
                          body: 'I agree to follow all written post-treatment instructions and consent to confidential before/after clinical chart photos.',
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
          id: 'lm-p2-r3',
          columns: [
            {
              colSpan: 12,
              cards: [
                {
                  id: 'lm-p2-sign',
                  title: 'Consent Signatures',
                  variant: 'tinted_callout',
                  blocks: [
                    {
                      type: 'signature_row',
                      signers: [
                        { label: 'Client Signature', includeDate: true },
                        { label: 'Clinician Signature', includeDate: true },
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
    {
      id: 'lm-p3-invoice',
      title: 'Treatment Invoice & Aftercare Plan',
      subtitle: 'Itemized Summary & Home Care Protocol',
      size: 'letter',
      headerStyle: 'logo_split_header',
      footerStyle: 'brand_contact',
      showHeroPhoto: false,
      rows: [
        {
          id: 'lm-p3-r1',
          columns: [
            {
              colSpan: 12,
              cards: [
                {
                  id: 'lm-p3-table',
                  title: 'Treatments & Skincare Products',
                  variant: 'header_bar_card',
                  blocks: [
                    {
                      type: 'fillable_table',
                      rowCount: 6,
                      columns: [
                        { header: 'Service / Product', widthPct: 48, align: 'left' },
                        { header: 'Units / Qty', widthPct: 16, align: 'center' },
                        { header: 'Unit Rate', widthPct: 18, align: 'right' },
                        { header: 'Line Total', widthPct: 18, align: 'right' },
                      ],
                    },
                  ],
                },
              ],
            },
          ],
        },
        {
          id: 'lm-p3-r2',
          columns: [
            {
              colSpan: 7,
              cards: [
                {
                  id: 'lm-p3-aftercare',
                  title: 'Post-Treatment Care Notes',
                  variant: 'header_bar_card',
                  blocks: [
                    {
                      type: 'ruled_notes',
                      fieldName: 'aftercare_notes',
                      lineCount: 5,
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
                  id: 'lm-p3-totals',
                  title: 'Payment Summary',
                  variant: 'header_bar_card',
                  blocks: [
                    {
                      type: 'totals_stack',
                      rows: [
                        { label: 'Subtotal', fieldName: 'inv_subtotal' },
                        { label: 'Membership / Credit', fieldName: 'inv_discount' },
                        { label: 'Tax', fieldName: 'inv_tax' },
                        { label: 'Total Paid', fieldName: 'inv_total', highlight: true },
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
};

/* -------------------------------------------------------------------------- */
/*  PACK 2: Studio Photography Pack (Apex Style)                              */
/* -------------------------------------------------------------------------- */

export const apexPhotographyPack: FormPack = {
  id: 'pack-apex-photography',
  name: 'Studio Photography Pack',
  industry: 'Photography & Creative Studio',
  description:
    '3-page editorial photography pack with Session Booking Questionnaire, Photography Contract & Model Release, and Final Invoice & Print Order Form.',
  theme: {
    companyName: 'Solstice Editorial Studio',
    tagline: 'Editorial Portraits · Weddings & Brand Campaign Photography',
    contactLine: '(512) 555-0184  ·  hello@solsticestudio.co  ·  Austin, TX',
    mode: 'light',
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
    inputStyle: 'shaded_box',
    cornerAccent: 'bottom_bar',
    blockRadius: 8,
    inputRadius: 6,
  },
  pages: [
    {
      id: 'ap-p1-booking',
      title: 'Session Booking & Creative Brief',
      subtitle: 'Logistics, Package Selection & Must-Have Shot List',
      size: 'letter',
      headerStyle: 'logo_split_header',
      footerStyle: 'brand_contact',
      showHeroPhoto: false,
      rows: [
        {
          id: 'ap-p1-r1',
          columns: [
            {
              colSpan: 7,
              cards: [
                {
                  id: 'ap-p1-client',
                  title: 'Client & Shoot Details',
                  variant: 'header_bar_card',
                  blocks: [
                    {
                      type: 'field_grid',
                      columns: 2,
                      fields: [
                        { name: 'photo_client_name', label: 'Client Name(s)', type: 'text' },
                        { name: 'photo_session_date', label: 'Session Date', type: 'date' },
                        { name: 'photo_email', label: 'Email Address', type: 'email' },
                        { name: 'photo_phone', label: 'Phone Number', type: 'phone' },
                        { name: 'photo_location', label: 'Venue / Location', type: 'text' },
                        { name: 'photo_call_time', label: 'Start & End Time', type: 'text' },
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
                  id: 'ap-p1-package',
                  title: 'Selected Collection',
                  variant: 'header_bar_card',
                  blocks: [
                    {
                      type: 'checkbox_group',
                      layout: 'vertical',
                      options: [
                        { label: 'Half-Day Brand Session (3 hrs)' },
                        { label: 'Full-Day Editorial / Wedding (8 hrs)' },
                        { label: 'Portrait Mini Session (60 min)' },
                        { label: 'Second Photographer Add-on' },
                        { label: 'Express 48-Hour Gallery Delivery' },
                      ],
                    },
                  ],
                },
              ],
            },
          ],
        },
        {
          id: 'ap-p1-r2',
          columns: [
            {
              colSpan: 12,
              cards: [
                {
                  id: 'ap-p1-shots',
                  title: 'Creative Direction & Priority Shot List',
                  variant: 'header_bar_card',
                  blocks: [
                    {
                      type: 'ruled_notes',
                      fieldName: 'shot_list_notes',
                      lineCount: 6,
                      mode: 'lined',
                    },
                  ],
                },
              ],
            },
          ],
        },
        {
          id: 'ap-p1-r3',
          columns: [
            {
              colSpan: 12,
              cards: [
                {
                  id: 'ap-p1-sign',
                  title: 'Booking Confirmation',
                  variant: 'tinted_callout',
                  blocks: [
                    {
                      type: 'signature_row',
                      signers: [
                        { label: 'Client Signature', includeDate: true },
                        { label: 'Photographer Signature', includeDate: true },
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
    {
      id: 'ap-p2-contract',
      title: 'Photography Agreement & Model Release',
      subtitle: 'Copyright, Retainer Policy & Image Usage Rights',
      size: 'letter',
      headerStyle: 'compact_banner',
      footerStyle: 'brand_contact',
      showHeroPhoto: false,
      rows: [
        {
          id: 'ap-p2-r1',
          columns: [
            {
              colSpan: 12,
              cards: [
                {
                  id: 'ap-p2-terms',
                  title: 'Terms & Conditions',
                  variant: 'header_bar_card',
                  blocks: [
                    {
                      type: 'numbered_clauses',
                      badgeStyle: 'circle',
                      items: [
                        {
                          number: '1',
                          title: 'Retainer & Rescheduling',
                          body: 'A 30% non-refundable retainer reserves your date. One reschedule is permitted with at least 7 days written notice, subject to studio availability.',
                          includeCheckbox: true,
                        },
                        {
                          number: '2',
                          title: 'Delivery & Editing Style',
                          body: 'Final edited high-resolution JPEGs are delivered via private online gallery within 14 business days. RAW unedited files are not included.',
                          includeCheckbox: true,
                        },
                        {
                          number: '3',
                          title: 'Copyright & Portfolio Release',
                          body: 'Studio retains copyright and grants Client personal/commercial print rights as specified. Client grants permission for studio portfolio and social display.',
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
          id: 'ap-p2-r2',
          columns: [
            {
              colSpan: 12,
              cards: [
                {
                  id: 'ap-p2-sign',
                  title: 'Agreement Execution',
                  variant: 'tinted_callout',
                  blocks: [
                    {
                      type: 'signature_row',
                      signers: [
                        { label: 'Client Signature', includeDate: true },
                        { label: 'Studio Representative', includeDate: true },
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
    {
      id: 'ap-p3-invoice',
      title: 'Final Invoice & Print Order Form',
      subtitle: 'Collection Balance, Fine Art Prints & Heirloom Albums',
      size: 'letter',
      headerStyle: 'logo_split_header',
      footerStyle: 'brand_contact',
      showHeroPhoto: false,
      rows: [
        {
          id: 'ap-p3-r1',
          columns: [
            {
              colSpan: 12,
              cards: [
                {
                  id: 'ap-p3-items',
                  title: 'Session & Print Line Items',
                  variant: 'header_bar_card',
                  blocks: [
                    {
                      type: 'fillable_table',
                      rowCount: 6,
                      columns: [
                        { header: 'Collection / Print Item', widthPct: 50, align: 'left' },
                        { header: 'Qty', widthPct: 14, align: 'center' },
                        { header: 'Unit Price', widthPct: 18, align: 'right' },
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
          id: 'ap-p3-r2',
          columns: [
            {
              colSpan: 7,
              cards: [
                {
                  id: 'ap-p3-notes',
                  title: 'Shipping & Framing Notes',
                  variant: 'header_bar_card',
                  blocks: [
                    {
                      type: 'ruled_notes',
                      fieldName: 'print_shipping_notes',
                      lineCount: 5,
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
                  id: 'ap-p3-totals',
                  title: 'Balance Due',
                  variant: 'header_bar_card',
                  blocks: [
                    {
                      type: 'totals_stack',
                      rows: [
                        { label: 'Subtotal', fieldName: 'photo_subtotal' },
                        { label: 'Less Retainer Paid', fieldName: 'photo_retainer' },
                        { label: 'Sales Tax', fieldName: 'photo_tax' },
                        { label: 'Balance Due', fieldName: 'photo_total', highlight: true },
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
};

/* -------------------------------------------------------------------------- */
/*  PACK 3: Consulting & Agency Pack (Northstar Style)                        */
/* -------------------------------------------------------------------------- */

export const northstarAgencyPack: FormPack = {
  id: 'pack-northstar-agency',
  name: 'Consulting & Agency Pack',
  industry: 'Consulting & Digital Agency',
  description:
    '3-page modern B2B pack with Client Discovery Brief, Statement of Work & Milestones, and Project Proposal Estimate.',
  theme: {
    companyName: 'Northstar Advisory & Digital',
    tagline: 'Product Strategy · UX Architecture & Growth Engineering',
    contactLine: '(415) 555-0163  ·  hello@northstaradvisory.io  ·  San Francisco, CA',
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
  },
  pages: [
    {
      id: 'ns-p1-brief',
      title: 'Client Discovery & Project Brief',
      subtitle: 'Stakeholders, Objectives & Engagement Scope',
      size: 'letter',
      headerStyle: 'logo_split_header',
      footerStyle: 'brand_contact',
      showHeroPhoto: false,
      rows: [
        {
          id: 'ns-p1-r1',
          columns: [
            {
              colSpan: 7,
              cards: [
                {
                  id: 'ns-p1-stakeholder',
                  title: 'Client & Project Metadata',
                  variant: 'header_bar_card',
                  blocks: [
                    {
                      type: 'field_grid',
                      columns: 2,
                      fields: [
                        { name: 'org_name', label: 'Company / Organization', type: 'text' },
                        { name: 'project_code', label: 'Project Code', type: 'text' },
                        { name: 'primary_contact', label: 'Primary Stakeholder', type: 'text' },
                        { name: 'contact_email', label: 'Work Email', type: 'email' },
                        { name: 'target_launch', label: 'Target Launch Date', type: 'date' },
                        { name: 'budget_band', label: 'Approved Budget Range', type: 'text' },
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
                  id: 'ns-p1-tracks',
                  title: 'Engagement Tracks',
                  variant: 'header_bar_card',
                  blocks: [
                    {
                      type: 'checkbox_group',
                      layout: 'vertical',
                      options: [
                        { label: 'Discovery & Technical Audit' },
                        { label: 'Brand & UI/UX Design System' },
                        { label: 'Full-Stack Web Implementation' },
                        { label: 'Analytics & Conversion Optimization' },
                        { label: 'Ongoing Monthly Retainer' },
                      ],
                    },
                  ],
                },
              ],
            },
          ],
        },
        {
          id: 'ns-p1-r2',
          columns: [
            {
              colSpan: 12,
              cards: [
                {
                  id: 'ns-p1-goals',
                  title: 'Success Metrics, Risks & Constraints',
                  variant: 'header_bar_card',
                  blocks: [
                    {
                      type: 'ruled_notes',
                      fieldName: 'discovery_notes',
                      lineCount: 6,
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
    {
      id: 'ns-p2-sow',
      title: 'Statement of Work & Milestones',
      subtitle: 'Deliverable Schedule, IP Ownership & Sign-Off',
      size: 'letter',
      headerStyle: 'compact_banner',
      footerStyle: 'brand_contact',
      showHeroPhoto: false,
      rows: [
        {
          id: 'ns-p2-r1',
          columns: [
            {
              colSpan: 12,
              cards: [
                {
                  id: 'ns-p2-milestones',
                  title: 'Phase & Deliverable Schedule',
                  variant: 'header_bar_card',
                  blocks: [
                    {
                      type: 'fillable_table',
                      rowCount: 5,
                      columns: [
                        { header: 'Phase / Milestone', widthPct: 26, align: 'left' },
                        { header: 'Key Deliverable', widthPct: 40, align: 'left' },
                        { header: 'Target Date', widthPct: 16, align: 'center' },
                        { header: 'Fee', widthPct: 18, align: 'right' },
                      ],
                    },
                  ],
                },
              ],
            },
          ],
        },
        {
          id: 'ns-p2-r2',
          columns: [
            {
              colSpan: 12,
              cards: [
                {
                  id: 'ns-p2-clauses',
                  title: 'Engagement Terms',
                  variant: 'header_bar_card',
                  blocks: [
                    {
                      type: 'numbered_clauses',
                      badgeStyle: 'plain_number',
                      items: [
                        {
                          number: '1',
                          title: 'Intellectual Property Transfer',
                          body: 'Upon full payment of milestone invoices, all custom work product and deliverables transfer exclusively to Client.',
                          includeCheckbox: true,
                        },
                        {
                          number: '2',
                          title: 'Change Requests & Review Windows',
                          body: 'Client agrees to provide feedback within 3 business days per milestone. Out-of-scope additions are estimated separately before work begins.',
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
          id: 'ns-p2-r3',
          columns: [
            {
              colSpan: 12,
              cards: [
                {
                  id: 'ns-p2-sign',
                  title: 'Authorized Signatures',
                  variant: 'tinted_callout',
                  blocks: [
                    {
                      type: 'signature_row',
                      signers: [
                        { label: 'Client Authorized Signer', includeDate: true },
                        { label: 'Agency Managing Partner', includeDate: true },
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
    {
      id: 'ns-p3-estimate',
      title: 'Project Proposal & Fee Estimate',
      subtitle: 'Investment Breakdown & Payment Terms',
      size: 'letter',
      headerStyle: 'logo_split_header',
      footerStyle: 'brand_contact',
      showHeroPhoto: false,
      rows: [
        {
          id: 'ns-p3-r1',
          columns: [
            {
              colSpan: 12,
              cards: [
                {
                  id: 'ns-p3-table',
                  title: 'Estimated Services',
                  variant: 'header_bar_card',
                  blocks: [
                    {
                      type: 'fillable_table',
                      rowCount: 6,
                      columns: [
                        { header: 'Workstream / Role', widthPct: 48, align: 'left' },
                        { header: 'Est. Hours', widthPct: 16, align: 'center' },
                        { header: 'Hourly Rate', widthPct: 18, align: 'right' },
                        { header: 'Subtotal', widthPct: 18, align: 'right' },
                      ],
                    },
                  ],
                },
              ],
            },
          ],
        },
        {
          id: 'ns-p3-r2',
          columns: [
            {
              colSpan: 7,
              cards: [
                {
                  id: 'ns-p3-notes',
                  title: 'Billing & Payment Schedule',
                  variant: 'header_bar_card',
                  blocks: [
                    {
                      type: 'ruled_notes',
                      fieldName: 'billing_schedule_notes',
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
                  id: 'ns-p3-totals',
                  title: 'Investment Summary',
                  variant: 'header_bar_card',
                  blocks: [
                    {
                      type: 'totals_stack',
                      rows: [
                        { label: 'Services Subtotal', fieldName: 'est_subtotal' },
                        { label: 'Partner Discount', fieldName: 'est_discount' },
                        { label: 'Estimated Total', fieldName: 'est_total', highlight: true },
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
};
