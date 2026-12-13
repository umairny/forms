import type { FormPack } from '../types/formPack';

/* -------------------------------------------------------------------------- */
/*  PACK 1: Contractor & Home Services Pack (TrueCraft Style)                 */
/* -------------------------------------------------------------------------- */

export const trueCraftContractorPack: FormPack = {
  id: 'pack-truecraft-contractor',
  name: 'Contractor & Home Services Pack',
  industry: 'Contracting & Home Services',
  description:
    'Complete 6-page operational form suite for residential & commercial contractors: Job Estimate, Work Order, Job Cost Tracker, Service Agreement, Final Walkthrough Sign-Off, and Invoice.',
  theme: {
    companyName: 'TrueCraft Contracting & Home Services',
    tagline: 'Licensed Residential & Commercial Remodeling · Bonded & Insured',
    contactLine: '(512) 555-0194  ·  estimates@truecraftservices.com  ·  License #TC-48291',
    mode: 'light',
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
    headingFont: 'Montserrat',
    bodyFont: 'Inter',
    inputStyle: 'bordered_cell',
    cornerAccent: 'diagonal_ribbons',
  },
  pages: [
    /* --- PAGE 1: JOB ESTIMATE AND QUOTE --- */
    {
      id: 'tc-p1-estimate',
      title: 'Job Estimate & Quote',
      subtitle: 'Detailed Material, Labor & Project Proposal',
      size: 'letter',
      headerStyle: 'logo_split_header',
      footerStyle: 'diagonal_wave',
      showHeroPhoto: false,
      rows: [
        {
          id: 'tc-p1-r1',
          columns: [
            {
              colSpan: 8,
              cards: [
                {
                  id: 'tc-p1-client',
                  title: 'Client & Job Site Information',
                  variant: 'header_bar_card',
                  blocks: [
                    {
                      type: 'field_grid',
                      columns: 2,
                      fields: [
                        { name: 'est_client_name', label: 'Client / Property Owner', type: 'text' },
                        { name: 'est_client_phone', label: 'Phone Number', type: 'phone' },
                        { name: 'est_client_email', label: 'Email Address', type: 'email' },
                        { name: 'est_site_address', label: 'Project Site Address', type: 'text' },
                      ],
                    },
                  ],
                },
              ],
            },
            {
              colSpan: 4,
              cards: [
                {
                  id: 'tc-p1-meta',
                  title: 'Estimate Details',
                  variant: 'header_bar_card',
                  blocks: [
                    {
                      type: 'field_grid',
                      columns: 1,
                      fields: [
                        { name: 'est_number', label: 'Estimate #', type: 'text', inlineLabel: true },
                        { name: 'est_date', label: 'Date Issued', type: 'date', inlineLabel: true },
                        { name: 'est_valid_until', label: 'Valid Until', type: 'date', inlineLabel: true },
                        { name: 'est_prepared_by', label: 'Estimator', type: 'text', inlineLabel: true },
                      ],
                    },
                  ],
                },
              ],
            },
          ],
        },
        {
          id: 'tc-p1-r2',
          columns: [
            {
              colSpan: 12,
              cards: [
                {
                  id: 'tc-p1-line-items',
                  title: 'Itemized Scope & Pricing Breakdown',
                  variant: 'header_bar_card',
                  blocks: [
                    {
                      type: 'fillable_table',
                      rowCount: 12,
                      columns: [
                        { header: 'Item / Work Description', widthPct: 48, align: 'left' },
                        { header: 'Qty', widthPct: 10, align: 'center' },
                        { header: 'Unit', widthPct: 10, align: 'center' },
                        { header: 'Unit Price', widthPct: 16, align: 'right' },
                        { header: 'Line Total', widthPct: 16, align: 'right' },
                      ],
                    },
                  ],
                },
              ],
            },
          ],
        },
        {
          id: 'tc-p1-r3',
          columns: [
            {
              colSpan: 7,
              cards: [
                {
                  id: 'tc-p1-scope',
                  title: 'Scope of Work, Exclusions & Schedule Notes',
                  variant: 'tinted_callout',
                  blocks: [
                    {
                      type: 'ruled_notes',
                      fieldName: 'est_scope_notes',
                      lineCount: 5,
                      mode: 'open_box',
                    },
                  ],
                },
              ],
            },
            {
              colSpan: 5,
              cards: [
                {
                  id: 'tc-p1-totals',
                  title: 'Estimate Summary',
                  variant: 'header_bar_card',
                  blocks: [
                    {
                      type: 'totals_stack',
                      rows: [
                        { label: 'Labor Subtotal', fieldName: 'est_labor_subtotal' },
                        { label: 'Materials & Permits', fieldName: 'est_materials_total' },
                        { label: 'Applicable Sales Tax', fieldName: 'est_sales_tax' },
                        { label: 'Estimated Total', fieldName: 'est_grand_total', highlight: true },
                      ],
                    },
                  ],
                },
              ],
            },
          ],
        },
        {
          id: 'tc-p1-r4',
          columns: [
            {
              colSpan: 12,
              cards: [
                {
                  id: 'tc-p1-signatures',
                  title: 'Proposal Authorization',
                  variant: 'frameless',
                  blocks: [
                    {
                      type: 'signature_row',
                      signers: [
                        { label: 'Client Acceptance Signature', includeDate: true },
                        { label: 'TrueCraft Authorized Estimator', includeDate: true },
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

    /* --- PAGE 2: WORK ORDER --- */
    {
      id: 'tc-p2-work-order',
      title: 'Field Work Order',
      subtitle: 'Dispatch Ticket, Task Checklist & Crew Time Log',
      size: 'letter',
      headerStyle: 'logo_split_header',
      footerStyle: 'diagonal_wave',
      showHeroPhoto: false,
      rows: [
        {
          id: 'tc-p2-r1',
          columns: [
            {
              colSpan: 12,
              cards: [
                {
                  id: 'tc-p2-priority-strip',
                  variant: 'strip_bar',
                  blocks: [
                    {
                      type: 'checkbox_group',
                      prompt: 'Dispatch Priority:',
                      layout: 'inline',
                      options: [
                        { label: 'Standard' },
                        { label: 'Urgent (48 hr)' },
                        { label: 'Emergency Same-Day' },
                        { label: 'Warranty / Punch List' },
                      ],
                    },
                    {
                      type: 'field_grid',
                      columns: 4,
                      fields: [
                        { name: 'wo_number', label: 'WO #', type: 'text', inlineLabel: true },
                        { name: 'wo_date', label: 'Scheduled', type: 'date', inlineLabel: true },
                        { name: 'wo_lead_tech', label: 'Lead Tech', type: 'text', inlineLabel: true },
                        { name: 'wo_arrival_window', label: 'Window', type: 'text', inlineLabel: true },
                      ],
                    },
                  ],
                },
              ],
            },
          ],
        },
        {
          id: 'tc-p2-r2',
          columns: [
            {
              colSpan: 7,
              cards: [
                {
                  id: 'tc-p2-client-site',
                  title: 'Client & Job Site Access',
                  variant: 'header_bar_card',
                  blocks: [
                    {
                      type: 'field_grid',
                      columns: 2,
                      fields: [
                        { name: 'wo_client_name', label: 'Client Name', type: 'text' },
                        { name: 'wo_client_phone', label: 'On-Site Contact Phone', type: 'phone' },
                        { name: 'wo_service_address', label: 'Service Street Address', type: 'text' },
                        { name: 'wo_gate_code', label: 'Gate / Lockbox / Access Notes', type: 'text' },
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
                  id: 'tc-p2-category',
                  title: 'Service Category',
                  variant: 'header_bar_card',
                  blocks: [
                    {
                      type: 'checkbox_group',
                      layout: 'grid_2',
                      options: [
                        { label: 'Carpentry / Trim' },
                        { label: 'Plumbing' },
                        { label: 'Electrical' },
                        { label: 'Drywall & Paint' },
                        { label: 'Tile / Flooring' },
                        { label: 'Exterior / Roof' },
                        { label: 'HVAC / Vent' },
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
          id: 'tc-p2-r3',
          columns: [
            {
              colSpan: 12,
              cards: [
                {
                  id: 'tc-p2-instructions',
                  title: 'Detailed Task Instructions & Field Specifications',
                  variant: 'header_bar_card',
                  blocks: [
                    {
                      type: 'ruled_notes',
                      fieldName: 'wo_task_instructions',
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
          id: 'tc-p2-r4',
          columns: [
            {
              colSpan: 7,
              cards: [
                {
                  id: 'tc-p2-tools',
                  title: 'Tools, Specialty Gear & Parts Needed',
                  variant: 'tinted_callout',
                  blocks: [
                    {
                      type: 'checkbox_group',
                      layout: 'grid_2',
                      options: [
                        { label: 'Extension Ladder / Scaffold', hasFillLine: true },
                        { label: 'Fasteners / Anchors', hasFillLine: true },
                        { label: 'Caulk / Adhesive / Sealant', hasFillLine: true },
                        { label: 'Paint / Primer Match', hasFillLine: true },
                        { label: 'Drop Cloths & Dust Barrier', hasFillLine: true },
                        { label: 'Special Order Part', hasFillLine: true },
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
                  id: 'tc-p2-timelog',
                  title: 'Crew Time Log',
                  variant: 'header_bar_card',
                  blocks: [
                    {
                      type: 'fillable_table',
                      rowCount: 4,
                      columns: [
                        { header: 'Technician', widthPct: 44, align: 'left' },
                        { header: 'In / Out', widthPct: 32, align: 'center' },
                        { header: 'Hours', widthPct: 24, align: 'right' },
                      ],
                    },
                  ],
                },
              ],
            },
          ],
        },
        {
          id: 'tc-p2-r5',
          columns: [
            {
              colSpan: 12,
              cards: [
                {
                  id: 'tc-p2-sign',
                  variant: 'frameless',
                  blocks: [
                    {
                      type: 'signature_row',
                      signers: [
                        { label: 'Lead Technician Verification', includeDate: true },
                        { label: 'Client Work Completed Sign-Off', includeDate: true },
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

    /* --- PAGE 3: JOB COST TRACKER --- */
    {
      id: 'tc-p3-cost-tracker',
      title: 'Job Cost & Material Tracker',
      subtitle: 'Internal Expense Ledger, Supplier Receipts & Budget Variance',
      size: 'letter',
      headerStyle: 'logo_split_header',
      footerStyle: 'diagonal_wave',
      showHeroPhoto: false,
      rows: [
        {
          id: 'tc-p3-r1',
          columns: [
            {
              colSpan: 12,
              cards: [
                {
                  id: 'tc-p3-job-bar',
                  variant: 'strip_bar',
                  blocks: [
                    {
                      type: 'field_grid',
                      columns: 4,
                      fields: [
                        { name: 'jct_job_number', label: 'Job #', type: 'text', inlineLabel: true },
                        { name: 'jct_client', label: 'Client', type: 'text', inlineLabel: true },
                        { name: 'jct_pm', label: 'Manager', type: 'text', inlineLabel: true },
                        { name: 'jct_budget', label: 'Budget', type: 'number', inlineLabel: true },
                      ],
                    },
                  ],
                },
              ],
            },
          ],
        },
        {
          id: 'tc-p3-r2',
          columns: [
            {
              colSpan: 12,
              cards: [
                {
                  id: 'tc-p3-table',
                  title: 'Material, Subcontractor & Equipment Expense Log',
                  variant: 'header_bar_card',
                  blocks: [
                    {
                      type: 'fillable_table',
                      rowCount: 12,
                      columns: [
                        { header: 'Date', widthPct: 12, align: 'center' },
                        { header: 'Vendor / Supplier', widthPct: 20, align: 'left' },
                        { header: 'Material or Expense Item', widthPct: 30, align: 'left' },
                        { header: 'Cost Code', widthPct: 12, align: 'center' },
                        { header: 'Est. Cost', widthPct: 13, align: 'right' },
                        { header: 'Actual Cost', widthPct: 13, align: 'right' },
                      ],
                    },
                  ],
                },
              ],
            },
          ],
        },
        {
          id: 'tc-p3-r3',
          columns: [
            {
              colSpan: 6,
              cards: [
                {
                  id: 'tc-p3-receipts',
                  title: 'Receipt Audit & Cost Notes',
                  variant: 'tinted_callout',
                  blocks: [
                    {
                      type: 'checkbox_group',
                      prompt: 'Receipts Attached & Reconciled:',
                      layout: 'inline',
                      options: [
                        { label: 'Yes — Complete' },
                        { label: 'No — Pending' },
                      ],
                    },
                    {
                      type: 'ruled_notes',
                      fieldName: 'jct_variance_notes',
                      lineCount: 4,
                      mode: 'lined',
                    },
                  ],
                },
              ],
            },
            {
              colSpan: 6,
              cards: [
                {
                  id: 'tc-p3-variance',
                  title: 'Budget vs. Actual Variance Summary',
                  variant: 'header_bar_card',
                  blocks: [
                    {
                      type: 'totals_stack',
                      rows: [
                        { label: 'Approved Job Budget', fieldName: 'jct_approved_budget' },
                        { label: 'Total Actual Materials', fieldName: 'jct_actual_materials' },
                        { label: 'Total Actual Labor & Subs', fieldName: 'jct_actual_labor' },
                        { label: 'Net Job Variance (+/-)', fieldName: 'jct_net_variance', highlight: true },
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

    /* --- PAGE 4: RESIDENTIAL & COMMERCIAL SERVICE AGREEMENT --- */
    {
      id: 'tc-p4-agreement',
      title: 'Residential & Commercial Service Agreement',
      subtitle: 'Master Terms, Scope Authorization & Liability Disclosures',
      size: 'letter',
      headerStyle: 'photo_hero_split',
      footerStyle: 'diagonal_wave',
      showHeroPhoto: true,
      rows: [
        {
          id: 'tc-p4-r1',
          columns: [
            {
              colSpan: 12,
              cards: [
                {
                  id: 'tc-p4-parties',
                  title: 'Agreement Parties & Project Identification',
                  variant: 'header_bar_card',
                  blocks: [
                    {
                      type: 'field_grid',
                      columns: 2,
                      fields: [
                        { name: 'agr_client_legal_name', label: 'Client / Property Owner Name', type: 'text' },
                        { name: 'agr_effective_date', label: 'Agreement Date', type: 'date' },
                        { name: 'agr_property_address', label: 'Service Property Address', type: 'text' },
                        { name: 'agr_contract_total', label: 'Approved Contract Sum & Deposit', type: 'text' },
                      ],
                    },
                  ],
                },
              ],
            },
          ],
        },
        {
          id: 'tc-p4-r2',
          columns: [
            {
              colSpan: 12,
              cards: [
                {
                  id: 'tc-p4-clauses',
                  variant: 'frameless',
                  blocks: [
                    {
                      type: 'numbered_clauses',
                      introText:
                        'THIS SERVICE AGREEMENT is entered into BETWEEN TrueCraft Contracting & Home Services ("Contractor") AND the undersigned Property Owner or Authorized Agent ("Client"). By initialing or checking each clause below, Client acknowledges and accepts:',
                      badgeStyle: 'circle',
                      items: [
                        {
                          number: '1',
                          title: 'Scope of Work & Written Change Orders',
                          body: 'Contractor shall perform the services detailed in the referenced Estimate in a workmanlike manner consistent with local building codes. Any unforeseen structural conditions or client-requested additions require a mutually signed written Change Order adjusting price and timeline prior to execution.',
                          includeCheckbox: true,
                        },
                        {
                          number: '2',
                          title: 'Payment Schedule & Deposit Terms',
                          body: 'A 40% mobilization deposit is due upon execution to secure scheduling and material procurement. Progress draws (if applicable) are payable within 5 business days of milestone completion, with final balance due immediately upon Final Walkthrough Sign-Off.',
                          includeCheckbox: true,
                        },
                        {
                          number: '3',
                          title: 'Site Access, Utilities & Permits',
                          body: 'Client agrees to provide safe, unobstructed access to the work zone, operational water and electrical power, and parking clearance for service vehicles. Unless expressly itemized, municipal permits and HOA architectural approvals are billed at actual pass-through cost.',
                          includeCheckbox: true,
                        },
                        {
                          number: '4',
                          title: 'Workmanship Warranty & Manufacturer Coverage',
                          body: 'Contractor warrants all labor and installation workmanship for twelve (12) months from substantial completion. Materials, fixtures, and appliances carry their respective manufacturer warranties. Normal wear, moisture intrusion, or third-party modifications are excluded.',
                          includeCheckbox: true,
                        },
                        {
                          number: '5',
                          title: 'Insurance, Liability & Dispute Resolution',
                          body: 'Contractor maintains active general liability and statutory workers’ compensation coverage. Neither party shall be liable for indirect or consequential delays caused by supply-chain shortages or severe weather. Disputes shall first be submitted to good-faith mediation.',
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
          id: 'tc-p4-r3',
          columns: [
            {
              colSpan: 12,
              cards: [
                {
                  id: 'tc-p4-signatures',
                  variant: 'tinted_callout',
                  blocks: [
                    {
                      type: 'signature_row',
                      signers: [
                        { label: 'Client / Authorized Property Owner', includeDate: true },
                        { label: 'TrueCraft Contracting Officer', includeDate: true },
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

    /* --- PAGE 5: PROJECT COMPLETION & FINAL WALKTHROUGH SIGN-OFF --- */
    {
      id: 'tc-p5-walkthrough',
      title: 'Project Completion & Final Walkthrough Sign-Off',
      subtitle: 'Quality Inspection Matrix, Punch List & Acceptance Release',
      size: 'letter',
      headerStyle: 'ribbon_title_bar',
      footerStyle: 'diagonal_wave',
      showHeroPhoto: false,
      rows: [
        {
          id: 'tc-p5-r1',
          columns: [
            {
              colSpan: 12,
              cards: [
                {
                  id: 'tc-p5-meta',
                  variant: 'strip_bar',
                  blocks: [
                    {
                      type: 'field_grid',
                      columns: 4,
                      fields: [
                        { name: 'wt_job_id', label: 'Project #', type: 'text', inlineLabel: true },
                        { name: 'wt_client_name', label: 'Client', type: 'text', inlineLabel: true },
                        { name: 'wt_date', label: 'Walkthrough', type: 'date', inlineLabel: true },
                        { name: 'wt_supervisor', label: 'Supervisor', type: 'text', inlineLabel: true },
                      ],
                    },
                  ],
                },
              ],
            },
          ],
        },
        {
          id: 'tc-p5-r2',
          columns: [
            {
              colSpan: 12,
              cards: [
                {
                  id: 'tc-p5-matrix',
                  title: 'Final Walkthrough Quality Inspection Matrix',
                  variant: 'header_bar_card',
                  blocks: [
                    {
                      type: 'matrix_checklist',
                      columns: ['Pass', 'N/A'],
                      items: [
                        'All contract scope items and approved Change Orders completed as specified',
                        'Painted surfaces, trim, caulking, and finish carpentry inspected free of defects',
                        'Plumbing fixtures, electrical outlets, lighting, and hardware tested operational',
                        'Adjacent floors, cabinetry, and furnishings undamaged and fully protected',
                        'Job site thoroughly swept, vacuumed, and construction debris hauled away',
                        'Product manuals, warranty certificates, and paint color codes delivered to Client',
                        'Municipal permits closed and final building inspection signed (if required)',
                        'All client keys, garage remotes, and lockbox codes returned and verified',
                      ],
                    },
                  ],
                },
              ],
            },
          ],
        },
        {
          id: 'tc-p5-r3',
          columns: [
            {
              colSpan: 12,
              cards: [
                {
                  id: 'tc-p5-punch',
                  title: 'Minor Punch List & Scheduled Touch-Up Items',
                  variant: 'header_bar_card',
                  blocks: [
                    {
                      type: 'fillable_table',
                      rowCount: 4,
                      columns: [
                        { header: '#', widthPct: 8, align: 'center' },
                        { header: 'Room / Zone', widthPct: 22, align: 'left' },
                        { header: 'Punch List Item Description', widthPct: 50, align: 'left' },
                        { header: 'Target Date', widthPct: 20, align: 'center' },
                      ],
                    },
                  ],
                },
              ],
            },
          ],
        },
        {
          id: 'tc-p5-r4',
          columns: [
            {
              colSpan: 12,
              cards: [
                {
                  id: 'tc-p5-acceptance',
                  title: 'Final Acceptance & Release of Work',
                  variant: 'tinted_callout',
                  blocks: [
                    {
                      type: 'numbered_clauses',
                      badgeStyle: 'plain_number',
                      items: [
                        {
                          number: '✓',
                          title: 'Substantial Completion Confirmation',
                          body: 'I have inspected the completed project with TrueCraft Contracting & Home Services. Aside from any punch list items explicitly logged above, all work is accepted as complete, satisfactory, and ready for final invoicing under the 12-month workmanship warranty.',
                          includeCheckbox: true,
                        },
                      ],
                    },
                    {
                      type: 'signature_row',
                      signers: [
                        { label: 'Client Final Acceptance Signature', includeDate: true },
                        { label: 'TrueCraft Project Supervisor', includeDate: true },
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

    /* --- PAGE 6: INVOICE --- */
    {
      id: 'tc-p6-invoice',
      title: 'Project Invoice',
      subtitle: 'Final Statement of Labor, Materials & Balance Due',
      size: 'letter',
      headerStyle: 'logo_split_header',
      footerStyle: 'diagonal_wave',
      showHeroPhoto: false,
      rows: [
        {
          id: 'tc-p6-r1',
          columns: [
            {
              colSpan: 7,
              cards: [
                {
                  id: 'tc-p6-bill-to',
                  title: 'Bill To',
                  variant: 'header_bar_card',
                  blocks: [
                    {
                      type: 'field_grid',
                      columns: 1,
                      fields: [
                        { name: 'inv_bill_name', label: 'Client / Company Name', type: 'text' },
                        { name: 'inv_bill_address', label: 'Billing Street Address', type: 'text' },
                        { name: 'inv_bill_city', label: 'City, State & ZIP', type: 'text' },
                        { name: 'inv_bill_email', label: 'Billing Email / Phone', type: 'email' },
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
                  id: 'tc-p6-inv-details',
                  title: 'Invoice Details',
                  variant: 'header_bar_card',
                  blocks: [
                    {
                      type: 'field_grid',
                      columns: 1,
                      fields: [
                        { name: 'inv_number', label: 'Invoice #', type: 'text', inlineLabel: true },
                        { name: 'inv_date', label: 'Invoice Date', type: 'date', inlineLabel: true },
                        { name: 'inv_due_date', label: 'Due Date', type: 'date', inlineLabel: true },
                        { name: 'inv_ref_est', label: 'Estimate Ref', type: 'text', inlineLabel: true },
                      ],
                    },
                  ],
                },
              ],
            },
          ],
        },
        {
          id: 'tc-p6-r2',
          columns: [
            {
              colSpan: 12,
              cards: [
                {
                  id: 'tc-p6-table',
                  title: 'Labor, Materials & Change Order Charges',
                  variant: 'header_bar_card',
                  blocks: [
                    {
                      type: 'fillable_table',
                      rowCount: 10,
                      columns: [
                        { header: 'Description of Labor / Materials', widthPct: 52, align: 'left' },
                        { header: 'Qty / Hrs', widthPct: 12, align: 'center' },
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
          id: 'tc-p6-r3',
          columns: [
            {
              colSpan: 7,
              cards: [
                {
                  id: 'tc-p6-payment',
                  title: 'Payment Method & Remittance Notes',
                  variant: 'tinted_callout',
                  blocks: [
                    {
                      type: 'checkbox_group',
                      prompt: 'Select Remittance Method:',
                      layout: 'grid_2',
                      options: [
                        { label: 'ACH / Bank Transfer' },
                        { label: 'Check Payable to TrueCraft' },
                        { label: 'Credit / Debit Card' },
                        { label: 'Zelle / Instant Pay', hasFillLine: true },
                      ],
                    },
                    {
                      type: 'ruled_notes',
                      fieldName: 'inv_remittance_notes',
                      lineCount: 3,
                      mode: 'open_box',
                    },
                  ],
                },
              ],
            },
            {
              colSpan: 5,
              cards: [
                {
                  id: 'tc-p6-balance',
                  title: 'Account Summary',
                  variant: 'header_bar_card',
                  blocks: [
                    {
                      type: 'totals_stack',
                      rows: [
                        { label: 'Subtotal', fieldName: 'inv_subtotal' },
                        { label: 'Sales Tax', fieldName: 'inv_tax' },
                        { label: 'Less Deposit Received', fieldName: 'inv_deposit_credit' },
                        { label: 'Balance Due', fieldName: 'inv_balance_due', highlight: true },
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
/*  PACK 2: DJ & Event Entertainment Pack (PulseWave Style)                   */
/* -------------------------------------------------------------------------- */

const PULSEWAVE_DARK_OVERRIDE = {
  mode: 'dark' as const,
  inputStyle: 'shaded_box' as const,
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
};

export const pulseWaveDjPack: FormPack = {
  id: 'pack-pulsewave-dj',
  name: 'DJ & Event Entertainment Pack',
  industry: 'DJ & Live Event Production',
  description:
    '5-page luxury event DJ pack featuring Photo Hero Split intake, Song Request & Playlist Worksheet, Full Dark Mode Cue Timeline, Blue-Accent DJ Service Contract, and Dark Mode Gear & Setup Checklist.',
  theme: {
    companyName: 'PulseWave Entertainment',
    tagline: 'Curated Open-Format DJs · Architectural Sound & Event Lighting',
    contactLine: '(310) 555-0148  ·  bookings@pulsewaveevents.com  ·  @pulsewave.dj',
    mode: 'light',
    palette: {
      pageBg: '#F9F8F6',
      cardBg: '#FFFFFF',
      cardHeaderBg: '#132029',
      cardHeaderText: '#F5EFE6',
      border: '#D5CFC5',
      primaryText: '#132029',
      mutedText: '#626D76',
      accent: '#C8A461',
      inputFill: '#F4F1EB',
    },
    headingFont: 'Plus Jakarta Sans',
    bodyFont: 'DM Sans',
    inputStyle: 'underline',
    cornerAccent: 'bottom_bar',
  },
  pages: [
    /* --- PAGE 1: DJ INTAKE FORM --- */
    {
      id: 'pw-p1-intake',
      title: 'DJ Event Intake & Vibe Questionnaire',
      subtitle: 'Event Logistics, Musical Direction & Production Preferences',
      size: 'letter',
      headerStyle: 'photo_hero_split',
      footerStyle: 'motif_divider',
      showHeroPhoto: true,
      rows: [
        {
          id: 'pw-p1-r1',
          columns: [
            {
              colSpan: 12,
              cards: [
                {
                  id: 'pw-p1-details',
                  title: 'Client & Event Details',
                  variant: 'header_bar_card',
                  blocks: [
                    {
                      type: 'field_grid',
                      columns: 2,
                      fields: [
                        { name: 'dj_client_names', label: 'Client / Couple Name(s)', type: 'text' },
                        { name: 'dj_event_date', label: 'Event Date', type: 'date' },
                        { name: 'dj_venue_name', label: 'Venue Name & City', type: 'text' },
                        { name: 'dj_guest_count', label: 'Estimated Guest Count', type: 'number' },
                        { name: 'dj_email', label: 'Primary Email', type: 'email' },
                        { name: 'dj_phone', label: 'Mobile Phone', type: 'phone' },
                        { name: 'dj_hours', label: 'Event Start & End Time', type: 'text' },
                        { name: 'dj_planner', label: 'Event Planner / Coordinator', type: 'text' },
                      ],
                    },
                  ],
                },
              ],
            },
          ],
        },
        {
          id: 'pw-p1-r2',
          columns: [
            {
              colSpan: 6,
              cards: [
                {
                  id: 'pw-p1-services',
                  title: 'Services & Production Needed',
                  variant: 'header_bar_card',
                  blocks: [
                    {
                      type: 'checkbox_group',
                      layout: 'vertical',
                      options: [
                        { label: 'Ceremony Sound & Wireless Lapel Mics' },
                        { label: 'Cocktail Hour Curated Background Set' },
                        { label: 'Reception Open-Format DJ + MC Hosting' },
                        { label: 'Architectural Wireless Uplighting' },
                        { label: 'Intelligent Dance Floor Lighting' },
                        { label: 'Custom FX (Cold Sparks / Cloud)', hasFillLine: true },
                      ],
                    },
                  ],
                },
              ],
            },
            {
              colSpan: 6,
              cards: [
                {
                  id: 'pw-p1-vibes',
                  title: 'Music Vibes & Core Genres',
                  variant: 'header_bar_card',
                  blocks: [
                    {
                      type: 'checkbox_group',
                      layout: 'grid_2',
                      options: [
                        { label: 'House / Nu-Disco' },
                        { label: 'R&B & Throwbacks' },
                        { label: '90s / 2000s Hip-Hop' },
                        { label: 'Motown & Classic Soul' },
                        { label: 'Indie / Alt Pop' },
                        { label: 'Latin / Reggaeton' },
                        { label: 'Lounge & Modern Jazz' },
                        { label: 'Top 40 Remixes' },
                        { label: 'Afrobeats / Amapiano' },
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
          id: 'pw-p1-r3',
          columns: [
            {
              colSpan: 12,
              cards: [
                {
                  id: 'pw-p1-energy',
                  title: 'Desired Crowd Energy Profile',
                  variant: 'tinted_callout',
                  blocks: [
                    {
                      type: 'checkbox_group',
                      layout: 'grid_4',
                      options: [
                        { label: 'Refined Lounge & Cocktail' },
                        { label: 'Warm & Nostalgic Sing-Alongs' },
                        { label: 'Packed High-Energy Dance Floor' },
                        { label: 'Late-Night Club & Festival Set' },
                      ],
                    },
                    {
                      type: 'ruled_notes',
                      fieldName: 'dj_vibe_notes',
                      lineCount: 3,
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

    /* --- PAGE 2: SONG REQUEST & PLAYLIST WORKSHEET --- */
    {
      id: 'pw-p2-playlist',
      title: 'Song Request & Playlist Worksheet',
      subtitle: 'Curated Must-Play Anthems, Do-Not-Play Boundaries & Formal Moments',
      size: 'letter',
      headerStyle: 'compact_banner',
      footerStyle: 'motif_divider',
      showHeroPhoto: false,
      rows: [
        {
          id: 'pw-p2-r1',
          columns: [
            {
              colSpan: 12,
              cards: [
                {
                  id: 'pw-p2-event-strip',
                  variant: 'strip_bar',
                  blocks: [
                    {
                      type: 'field_grid',
                      columns: 4,
                      fields: [
                        { name: 'pl_client', label: 'Client', type: 'text', inlineLabel: true },
                        { name: 'pl_date', label: 'Date', type: 'date', inlineLabel: true },
                        { name: 'pl_spotify', label: 'Playlist URL', type: 'text', inlineLabel: true },
                        { name: 'pl_explicit', label: 'Clean Only?', type: 'text', inlineLabel: true },
                      ],
                    },
                  ],
                },
              ],
            },
          ],
        },
        {
          id: 'pw-p2-r2',
          columns: [
            {
              colSpan: 6,
              cards: [
                {
                  id: 'pw-p2-must-play',
                  title: 'Must-Play Songs',
                  variant: 'header_bar_card',
                  blocks: [
                    {
                      type: 'fillable_table',
                      rowCount: 10,
                      columns: [
                        { header: 'Song Title', widthPct: 56, align: 'left' },
                        { header: 'Artist / Version', widthPct: 44, align: 'left' },
                      ],
                    },
                  ],
                },
              ],
            },
            {
              colSpan: 6,
              cards: [
                {
                  id: 'pw-p2-do-not-play',
                  title: 'Do-Not-Play List',
                  variant: 'header_bar_card',
                  blocks: [
                    {
                      type: 'fillable_table',
                      rowCount: 10,
                      columns: [
                        { header: 'Song / Artist / Genre', widthPct: 60, align: 'left' },
                        { header: 'Strict / Note', widthPct: 40, align: 'left' },
                      ],
                    },
                  ],
                },
              ],
            },
          ],
        },
        {
          id: 'pw-p2-r3',
          columns: [
            {
              colSpan: 12,
              cards: [
                {
                  id: 'pw-p2-special-dances',
                  title: 'Special Dances & Key Formal Track Cues',
                  variant: 'tinted_callout',
                  blocks: [
                    {
                      type: 'field_grid',
                      columns: 2,
                      fields: [
                        { name: 'sd_processional', label: 'Processional / Walk-In Song', type: 'text' },
                        { name: 'sd_grand_entrance', label: 'Grand Entrance Track', type: 'text' },
                        { name: 'sd_first_dance', label: 'First Dance (Title & Artist)', type: 'text' },
                        { name: 'sd_parent_1', label: 'Parent Dance #1', type: 'text' },
                        { name: 'sd_parent_2', label: 'Parent Dance #2', type: 'text' },
                        { name: 'sd_last_dance', label: 'Cake Cutting / Last Dance Track', type: 'text' },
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

    /* --- PAGE 3: EVENT & RECEPTION CUE TIMELINE (FULL DARK MODE) --- */
    {
      id: 'pw-p3-timeline',
      title: 'Event & Reception Cue Timeline',
      subtitle: 'Master Run-of-Show Audio Cues, Announcements & Lighting Transitions',
      size: 'letter',
      headerStyle: 'dark_emblem_hero',
      footerStyle: 'motif_divider',
      showHeroPhoto: true,
      themeOverrides: PULSEWAVE_DARK_OVERRIDE,
      rows: [
        {
          id: 'pw-p3-r1',
          columns: [
            {
              colSpan: 12,
              cards: [
                {
                  id: 'pw-p3-showcall',
                  variant: 'strip_bar',
                  blocks: [
                    {
                      type: 'field_grid',
                      columns: 4,
                      fields: [
                        { name: 'tl_load_in', label: 'Load-In', type: 'text', inlineLabel: true },
                        { name: 'tl_soundcheck', label: 'Soundcheck', type: 'text', inlineLabel: true },
                        { name: 'tl_lead_dj', label: 'Lead DJ / MC', type: 'text', inlineLabel: true },
                        { name: 'tl_coordinator', label: 'Venue Lead', type: 'text', inlineLabel: true },
                      ],
                    },
                  ],
                },
              ],
            },
          ],
        },
        {
          id: 'pw-p3-r2',
          columns: [
            {
              colSpan: 12,
              cards: [
                {
                  id: 'pw-p3-cue-table',
                  title: 'Run-of-Show Milestone & Audio Cue Sheet',
                  variant: 'header_bar_card',
                  blocks: [
                    {
                      type: 'fillable_table',
                      rowCount: 12,
                      columns: [
                        { header: 'Time', widthPct: 14, align: 'center' },
                        {
                          header: 'Event Milestone',
                          widthPct: 26,
                          align: 'left',
                          prefilledValues: [
                            'Load-In & Soundcheck',
                            'Doors Open / Guest Arrival',
                            'Cocktail Hour Set',
                            'Grand Entrance',
                            'Welcome Speech & Toasts',
                            'Dinner Service Ambiance',
                            'First Dance',
                            'Parent Dances',
                            'Cake Cutting / Bouquet',
                            'Open Dancing Peak Set',
                            'Late-Night Encore',
                            'Last Song & Load-Out',
                          ],
                        },
                        { header: 'Cue Track / Audio Feed', widthPct: 34, align: 'left' },
                        { header: 'MC / Lighting Cue', widthPct: 26, align: 'left' },
                      ],
                    },
                  ],
                },
              ],
            },
          ],
        },
        {
          id: 'pw-p3-r3',
          columns: [
            {
              colSpan: 12,
              cards: [
                {
                  id: 'pw-p3-vip-notes',
                  title: 'VIP Name Pronunciations & Cue Alerts',
                  variant: 'tinted_callout',
                  blocks: [
                    {
                      type: 'ruled_notes',
                      fieldName: 'tl_pronunciation_notes',
                      lineCount: 3,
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

    /* --- PAGE 4: DJ SERVICE CONTRACT (BLUE ACCENT PHOTO HEADER) --- */
    {
      id: 'pw-p4-contract',
      title: 'DJ Entertainment Service Contract',
      subtitle: 'Performance Terms, Retainer Schedule & Technical Rider',
      size: 'letter',
      headerStyle: 'photo_hero_split',
      footerStyle: 'motif_divider',
      showHeroPhoto: true,
      themeOverrides: {
        palette: {
          cardHeaderBg: '#122938',
          accent: '#2B8CBE',
          border: '#C4D7E3',
          inputFill: '#F2F7FA',
        },
      },
      rows: [
        {
          id: 'pw-p4-r1',
          columns: [
            {
              colSpan: 12,
              cards: [
                {
                  id: 'pw-p4-summary',
                  title: 'Booking Summary',
                  variant: 'header_bar_card',
                  blocks: [
                    {
                      type: 'field_grid',
                      columns: 2,
                      fields: [
                        { name: 'con_client_name', label: 'Client Full Legal Name', type: 'text' },
                        { name: 'con_event_date', label: 'Event Date & Venue', type: 'text' },
                        { name: 'con_perf_window', label: 'Contracted Performance Hours', type: 'text' },
                        { name: 'con_fee_retainer', label: 'Total Fee & Retainer Deposit', type: 'text' },
                      ],
                    },
                  ],
                },
              ],
            },
          ],
        },
        {
          id: 'pw-p4-r2',
          columns: [
            {
              colSpan: 12,
              cards: [
                {
                  id: 'pw-p4-clauses',
                  variant: 'frameless',
                  blocks: [
                    {
                      type: 'numbered_clauses',
                      introText:
                        'THIS ENTERTAINMENT AGREEMENT is executed BETWEEN PulseWave Entertainment ("Provider") AND the undersigned Client ("Client"). Please check each provision to confirm review:',
                      badgeStyle: 'circle',
                      items: [
                        {
                          number: '1',
                          title: 'Retainer Deposit & Final Balance',
                          body: 'A non-refundable 35% retainer deposit and signed contract are required to lock the event date exclusively. The remaining balance is due no later than fourteen (14) calendar days prior to the event date.',
                          includeCheckbox: true,
                        },
                        {
                          number: '2',
                          title: 'Performance Hours & Overtime',
                          body: 'Provider will arrive at least 90 minutes before guest doors for load-in and soundcheck. Overtime beyond contracted hours is billed at $250 per hour (or portion thereof) subject to venue curfew and mutual approval.',
                          includeCheckbox: true,
                        },
                        {
                          number: '3',
                          title: 'Power Supply, Shelter & Venue Access',
                          body: 'Client shall arrange a minimum 8×6 ft level DJ booth footprint within 25 feet of a dedicated 20-amp electrical circuit. Outdoor setups require complete overhead shade/rain shelter and firm flooring to protect audio electronics.',
                          includeCheckbox: true,
                        },
                        {
                          number: '4',
                          title: 'Equipment Safety & Guest Liability',
                          body: 'Client assumes financial responsibility for any physical or liquid damage caused to Provider’s sound, lighting, or DJ console equipment by event guests or third-party vendors.',
                          includeCheckbox: true,
                        },
                        {
                          number: '5',
                          title: 'Rescheduling, Cancellation & Force Majeure',
                          body: 'Cancellations within 30 days of the event forfeit 100% of contracted fees. Date transfers are accommodated once within 12 months based on availability. In the unlikely event of illness or emergency, Provider guarantees a vetted senior backup DJ at no added cost.',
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
          id: 'pw-p4-r3',
          columns: [
            {
              colSpan: 12,
              cards: [
                {
                  id: 'pw-p4-sign',
                  variant: 'tinted_callout',
                  blocks: [
                    {
                      type: 'signature_row',
                      signers: [
                        { label: 'Client Signature', includeDate: true },
                        { label: 'PulseWave Entertainment Representative', includeDate: true },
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

    /* --- PAGE 5: DJ GEAR & EVENT SETUP CHECKLIST (DARK MODE, STACKED RIGHT CARDS) --- */
    {
      id: 'pw-p5-gear-checklist',
      title: 'DJ Gear & Event Setup Checklist',
      subtitle: 'Load-Out Manifest, Audio Booth Rig, Lighting & Pre-Show Checks',
      size: 'letter',
      headerStyle: 'dark_emblem_hero',
      footerStyle: 'motif_divider',
      showHeroPhoto: true,
      themeOverrides: PULSEWAVE_DARK_OVERRIDE,
      rows: [
        {
          id: 'pw-p5-r1',
          columns: [
            {
              colSpan: 12,
              cards: [
                {
                  id: 'pw-p5-strip',
                  variant: 'strip_bar',
                  blocks: [
                    {
                      type: 'field_grid',
                      columns: 4,
                      fields: [
                        { name: 'gear_event', label: 'Event / Venue', type: 'text', inlineLabel: true },
                        { name: 'gear_dock', label: 'Load-In Dock', type: 'text', inlineLabel: true },
                        { name: 'gear_crew', label: 'Audio Tech', type: 'text', inlineLabel: true },
                        { name: 'gear_rig_id', label: 'Rig Case #', type: 'text', inlineLabel: true },
                      ],
                    },
                  ],
                },
              ],
            },
          ],
        },
        {
          id: 'pw-p5-r2',
          columns: [
            {
              colSpan: 6,
              cards: [
                {
                  id: 'pw-p5-audio-booth',
                  title: 'Audio Booth & Primary Sound Rig',
                  variant: 'header_bar_card',
                  blocks: [
                    {
                      type: 'checkbox_group',
                      layout: 'vertical',
                      options: [
                        { label: 'Dual Media Players / Controller + Mixer' },
                        { label: 'Primary & Backup Laptops (Offline Crates Synced)' },
                        { label: '2× 12" Powered Mains + Speaker Poles' },
                        { label: '2× 18" Powered Subwoofers + Covers' },
                        { label: 'Wireless Handheld + Lapel Mics (Fresh AA Batteries)' },
                        { label: 'Custom DJ Facade, Scrims & Black Table Drape' },
                        { label: 'XLR, PowerCON, 12-Gauge Extension Cords & Gaff Tape' },
                        { label: 'Furman Power Conditioner & Dedicated 20A Check' },
                        { label: 'Backup USB Drives, Headphones & Direct Aux Cable' },
                        { label: 'Ceremony Battery PA System', hasFillLine: true },
                      ],
                    },
                  ],
                },
              ],
            },
            {
              colSpan: 6,
              cards: [
                {
                  id: 'pw-p5-lighting',
                  title: 'Lighting & Visual FX',
                  variant: 'header_bar_card',
                  blocks: [
                    {
                      type: 'checkbox_group',
                      layout: 'vertical',
                      options: [
                        { label: '12× Wireless Battery Uplights (100% Charged)' },
                        { label: '2× Moving Head Totems + DMX Wireless Dongle' },
                        { label: 'Dance Floor Wash Bar & Pin-Spot Cake Light' },
                        { label: 'Haze / Cold Spark Units (Venue Clearance Verified)' },
                      ],
                    },
                  ],
                },
                {
                  id: 'pw-p5-preshow',
                  title: 'Pre-Show Soundcheck & Checks',
                  variant: 'tinted_callout',
                  blocks: [
                    {
                      type: 'matrix_checklist',
                      columns: ['Ready', 'N/A'],
                      items: [
                        'Main PA & subwoofer gain staging balanced with zero clipping',
                        'Wireless handheld & lapel RF frequency scan + room walk test',
                        'Ceremony & cocktail audio feeds verified independently',
                        'Reception cue timeline & VIP pronunciations synced with planner',
                      ],
                    },
                  ],
                },
              ],
            },
          ],
        },
        {
          id: 'pw-p5-r3',
          columns: [
            {
              colSpan: 12,
              cards: [
                {
                  id: 'pw-p5-signoff',
                  variant: 'frameless',
                  blocks: [
                    {
                      type: 'signature_row',
                      signers: [
                        { label: 'Lead Audio Tech Load-Out Sign-Off', includeDate: true },
                        { label: 'Event DJ / MC Soundcheck Approval', includeDate: true },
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

export const SEED_FORM_PACKS: FormPack[] = [
  trueCraftContractorPack,
  pulseWaveDjPack,
];
