import {
  GeneratedFormPackPayloadSchema,
  type BrandTheme,
  type FormPack,
  type FormPage,
  type GeneratedFormPackPayload,
  type InputStyle,
  type MarketplaceListingKit,
  type PackAestheticName,
  type PageHeaderStyle,
} from '../types/formPack';
import {
  LOCAL_INDUSTRY_BLUEPRINTS,
  type LocalIndustryBlueprint,
} from './localIndustryBlueprints';

export {
  INDUSTRY_CATEGORIES,
  LOCAL_INDUSTRY_BLUEPRINTS,
  type IndustryCategory,
  type LocalIndustryBlueprint,
} from './localIndustryBlueprints';

/* -------------------------------------------------------------------------- */
/*  6 Curated Aesthetic Theme Presets                                         */
/* -------------------------------------------------------------------------- */

export const AESTHETIC_THEME_CONFIGS: Record<
  PackAestheticName,
  Omit<BrandTheme, 'companyName' | 'tagline' | 'contactLine'> & {
    fontsLabel: string;
    swatches: [string, string, string, string];
  }
> = {
  'Corporate Navy & Amber': {
    mode: 'light',
    headingFont: 'Montserrat',
    bodyFont: 'Inter',
    inputStyle: 'bordered_cell',
    cornerAccent: 'diagonal_ribbons',
    fontsLabel: 'Montserrat + Inter',
    swatches: ['#FFFFFF', '#103254', '#F2A922', '#F7F9FC'],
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
  'Dark Luxury Gold': {
    mode: 'dark',
    headingFont: 'Plus Jakarta Sans',
    bodyFont: 'DM Sans',
    inputStyle: 'shaded_box',
    cornerAccent: 'bottom_bar',
    fontsLabel: 'Plus Jakarta Sans + DM Sans',
    swatches: ['#0F161B', '#162129', '#C8A461', '#F4EFE8'],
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
  'Modern Slate & Teal': {
    mode: 'light',
    headingFont: 'Plus Jakarta Sans',
    bodyFont: 'Inter',
    inputStyle: 'shaded_box',
    cornerAccent: 'diagonal_ribbons',
    fontsLabel: 'Plus Jakarta Sans + Inter',
    swatches: ['#FFFFFF', '#132A36', '#1A8F99', '#F4F8F9'],
    palette: {
      pageBg: '#FFFFFF',
      cardBg: '#F4F8F9',
      cardHeaderBg: '#132A36',
      cardHeaderText: '#FFFFFF',
      border: '#C5D6DD',
      primaryText: '#132A36',
      mutedText: '#546A76',
      accent: '#1A8F99',
      inputFill: '#EEF5F7',
    },
  },
  'Warm Minimal Neutral': {
    mode: 'light',
    headingFont: 'Cormorant Garamond',
    bodyFont: 'DM Sans',
    inputStyle: 'underline',
    cornerAccent: 'none',
    fontsLabel: 'Cormorant Garamond + DM Sans',
    swatches: ['#F8F5F0', '#2B2420', '#9C7A54', '#EFEAE2'],
    palette: {
      pageBg: '#F8F5F0',
      cardBg: '#EFEAE2',
      cardHeaderBg: '#2B2420',
      cardHeaderText: '#F8F5F0',
      border: '#D6CEC4',
      primaryText: '#2B2420',
      mutedText: '#7A6F68',
      accent: '#9C7A54',
      inputFill: '#FBF9F6',
    },
  },
  'Botanical Sage & Charcoal': {
    mode: 'light',
    headingFont: 'Cormorant Garamond',
    bodyFont: 'DM Sans',
    inputStyle: 'underline',
    cornerAccent: 'bottom_bar',
    fontsLabel: 'Cormorant Garamond + DM Sans',
    swatches: ['#F7F8F5', '#1F362C', '#6B8F71', '#EDF1EA'],
    palette: {
      pageBg: '#F7F8F5',
      cardBg: '#EDF1EA',
      cardHeaderBg: '#1F362C',
      cardHeaderText: '#F7F8F5',
      border: '#C9D4C5',
      primaryText: '#1F362C',
      mutedText: '#5A6D62',
      accent: '#6B8F71',
      inputFill: '#FAFBF9',
    },
  },
  'Executive Crimson & Slate': {
    mode: 'light',
    headingFont: 'Montserrat',
    bodyFont: 'Inter',
    inputStyle: 'bordered_cell',
    cornerAccent: 'diagonal_ribbons',
    fontsLabel: 'Montserrat + Inter',
    swatches: ['#FFFFFF', '#182026', '#C0392B', '#F8F9FA'],
    palette: {
      pageBg: '#FFFFFF',
      cardBg: '#F8F9FA',
      cardHeaderBg: '#182026',
      cardHeaderText: '#FFFFFF',
      border: '#CBD2D9',
      primaryText: '#182026',
      mutedText: '#52606D',
      accent: '#C0392B',
      inputFill: '#F4F6F8',
    },
  },
};

/* -------------------------------------------------------------------------- */
/*  8 Selectable Operational Page Templates & Bundle Presets                  */
/* -------------------------------------------------------------------------- */

export type PageTemplateId =
  | 'intake_estimate'
  | 'work_order_inspection'
  | 'agreement_waiver'
  | 'tracker_equipment'
  | 'change_order'
  | 'care_maintenance'
  | 'invoice_receipt'
  | 'photo_release_feedback';

export const PAGE_TEMPLATE_CATALOG: Array<{
  id: PageTemplateId;
  label: string;
  shortDesc: string;
}> = [
  {
    id: 'intake_estimate',
    label: 'Client Intake & Quote Estimate',
    shortDesc: 'Split contact/specs, itemized table & totals',
  },
  {
    id: 'work_order_inspection',
    label: 'Service Work Order & Inspection',
    shortDesc: 'Dispatch, priority checkboxes & Pass/N/A matrix',
  },
  {
    id: 'agreement_waiver',
    label: 'Service Agreement & Waiver',
    shortDesc: 'Numbered legal clauses, checkboxes & dual signatures',
  },
  {
    id: 'tracker_equipment',
    label: 'Job Tracker & Equipment Loadout',
    shortDesc: 'Dual gear checklists & milestone log',
  },
  {
    id: 'change_order',
    label: 'Change Order & Add-On Approval',
    shortDesc: 'Scope revision reasons, revised table & totals',
  },
  {
    id: 'care_maintenance',
    label: 'Care Guide & Maintenance Log',
    shortDesc: 'Do / Don’t care checklists & schedule intervals',
  },
  {
    id: 'invoice_receipt',
    label: 'Invoice & Payment Receipt',
    shortDesc: 'Billing summary, payment method & paid-in-full sign-off',
  },
  {
    id: 'photo_release_feedback',
    label: 'Photo Release & Client Feedback',
    shortDesc: 'Media consent checkboxes & 1–5 rating matrix',
  },
];

export const PAGE_PACK_PRESETS: Array<{
  label: string;
  pages: PageTemplateId[];
}> = [
  {
    label: 'Essential 3',
    pages: ['intake_estimate', 'work_order_inspection', 'agreement_waiver'],
  },
  {
    label: 'Core 4',
    pages: [
      'intake_estimate',
      'work_order_inspection',
      'agreement_waiver',
      'tracker_equipment',
    ],
  },
  {
    label: 'Full Ops 6',
    pages: [
      'intake_estimate',
      'work_order_inspection',
      'agreement_waiver',
      'tracker_equipment',
      'change_order',
      'invoice_receipt',
    ],
  },
  {
    label: 'Complete 8',
    pages: PAGE_TEMPLATE_CATALOG.map((p) => p.id),
  },
];

/* -------------------------------------------------------------------------- */
/*  Blueprint Resolver & Custom Niche Synthesizer                             */
/* -------------------------------------------------------------------------- */

function slugify(raw: string): string {
  return (
    raw
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '_')
      .replace(/^_+|_+$/g, '') || 'custom'
  );
}

function findOrSynthesizeBlueprint(industry: string): LocalIndustryBlueprint {
  const lower = industry.toLowerCase().trim();
  const matched = LOCAL_INDUSTRY_BLUEPRINTS.find(
    (bp) =>
      bp.industry.toLowerCase() === lower ||
      bp.keywords.some((kw) => lower.includes(kw)),
  );
  if (matched) {
    return { ...matched, industry: industry.trim() };
  }

  const cleanIndustry = industry.trim();
  const shortWord = cleanIndustry.split(/\s+/).slice(0, 2).join(' ');
  const tagPrefix = shortWord
    .toLowerCase()
    .replace(/[^a-z0-9 ]/g, '')
    .slice(0, 14)
    .trim();

  return {
    key: slugify(cleanIndustry),
    category: 'Home & Trades',
    industry: cleanIndustry,
    sampleCompany: `${shortWord} Studio`,
    recommendedAesthetic: 'Corporate Navy & Amber',
    keywords: [],
    tagline: `Professional ${cleanIndustry} Operations`,
    intakeLeftTitle: 'Client & Billing Contact',
    intakeRightTitle: `${shortWord} Scope & Schedule`,
    intakeRightFields: [
      { name: 'project_ref', label: 'Project / Job ID', type: 'text' },
      { name: 'service_location', label: 'Service Location / Site', type: 'text' },
      { name: 'target_date', label: 'Target Service Date', type: 'date' },
      { name: 'est_budget', label: 'Estimated Budget / Tier', type: 'text' },
    ],
    intakeServiceOptions: [
      `Standard ${shortWord} Package`,
      `Premium ${shortWord} Service`,
      'Recurring Maintenance Plan',
      'Custom Add-On Scope',
    ],
    estimatePrefilledItems: [
      `Initial ${shortWord} Assessment & Preparation`,
      `Core ${shortWord} Service Execution`,
      'Specialty Materials, Supplies & Consumables',
      'Quality Inspection & Finishing Detail',
      'Post-Service Walkthrough & Documentation',
    ],
    workOrderPriorityOptions: [
      'Standard Schedule',
      'Priority Rush',
      'Multi-Phase Job',
      'Recurring Account',
    ],
    inspectionItems: [
      `Pre-service site & ${shortWord.toLowerCase()} requirements verified with client`,
      'Safety protocols, protective gear & workspace boundaries established',
      'Primary deliverables executed to written specification and brand standard',
      'Equipment, supplies & work zone cleaned and restored upon completion',
      'Final quality walkthrough completed with client questions answered',
      'Completion photos and operational job notes logged cleanly',
    ],
    waiverClauses: [
      {
        title: 'Scope of Services & Written Authorization',
        body: `Client authorizes ${cleanIndustry} services described in the attached estimate. Any work outside the agreed scope requires a signed change order prior to execution.`,
      },
      {
        title: 'Deposits, Milestones & Final Payment',
        body: 'A booking deposit reserves scheduling and materials. Remaining balance is due upon service completion unless written commercial payment terms are established.',
      },
      {
        title: 'Site Access & Pre-Existing Conditions',
        body: 'Client confirms safe workspace access and discloses relevant pre-existing conditions prior to service start. Provider is not liable for undisclosed pre-existing defects.',
      },
      {
        title: 'Rescheduling & Cancellation Policy',
        body: 'Appointments canceled or rescheduled with less than 24–48 hours notice may forfeit the reservation deposit or incur a reasonable dispatch fee.',
      },
      {
        title: 'Satisfaction Walkthrough & Service Guarantee',
        body: 'Client agrees to inspect completed work upon delivery. Any follow-up adjustments must be reported within 48 hours so our team can resolve them promptly.',
      },
    ],
    gearLeftTitle: 'Primary Service Equipment',
    gearLeftItems: [
      `Core ${shortWord.toLowerCase()} tools & calibrated instruments`,
      'Backup power cords, batteries & chargers',
      'Consumable supplies & specialty materials stocked',
      'Protective drop cloths, covers & tape',
      'Personal protective equipment & safety kit',
      'Printed client work order & tablet charger',
    ],
    gearRightTitle: 'Admin & Quality Checklist',
    gearRightItems: [
      'Client address, parking & entry instructions confirmed',
      'Signed estimate & deposit status verified',
      'Before & after photo capture device charged',
      'Clean-up supplies & waste disposal bags packed',
      'Branded care guide & follow-up card ready',
      'Final invoice & payment reader tested',
    ],
    trackerPhases: [
      'Client Check-In & Pre-Service Walkthrough',
      'Workspace Prep & Material Staging',
      `Core ${shortWord} Execution`,
      'Detail Finishing & Cleanup',
      'Final Client Inspection & Sign-Off',
    ],
    changeOrderReasons: [
      'Client-requested scope upgrade',
      'Additional materials or labor hours',
      'Unforeseen site condition adjustment',
      'Expedited turnaround / rush fee',
    ],
    careDoItems: [
      `Follow all post-service ${shortWord.toLowerCase()} care recommendations for optimal longevity`,
      'Keep your service summary and invoice stored for warranty and maintenance reference',
      'Reach out promptly if you notice any changes or have follow-up questions',
      'Book recurring maintenance intervals early to lock in preferred dates',
    ],
    careAvoidItems: [
      'Avoid altering or disturbing freshly completed work during any recommended curing window',
      'Do not use unapproved harsh chemicals or abrasive tools on serviced areas',
      'Avoid delaying routine maintenance checks beyond recommended intervals',
      'Do not skip pre-appointment preparation steps prior to future visits',
    ],
    maintenanceIntervals: [
      '48-Hour Post-Service Follow-Up',
      '30-Day Performance Check',
      'Quarterly Routine Maintenance',
      '6-Month Deep Inspection',
      'Annual Comprehensive Renewal',
    ],
    feedbackDimensions: [
      `Quality and craftsmanship of ${shortWord.toLowerCase()} work`,
      'Clear communication, scheduling & punctuality',
      'Professionalism and workspace cleanliness',
      'Likelihood to recommend our business to others',
    ],
    seoTags: [
      `${tagPrefix} forms`.slice(0, 20),
      `${tagPrefix} pdf`.slice(0, 20),
      'fillable pdf forms',
      'client intake form',
      'estimate quote pdf',
      'work order template',
      'service agreement',
      'liability waiver',
      'inspection checklist',
      'small business kit',
      'printable form pack',
      'editable pdf bundle',
      'business forms pdf',
    ],
  };
}

/* -------------------------------------------------------------------------- */
/*  Parametric Local Generator Engine                                         */
/* -------------------------------------------------------------------------- */

export interface LocalGeneratorInput {
  industry: string;
  companyName: string;
  tagline?: string;
  contactLine?: string;
  aesthetic: PackAestheticName;
  selectedPages: PageTemplateId[];
  inputStyleOverride?: 'auto' | InputStyle;
  headerStyleOverride?: 'varied' | PageHeaderStyle;
  includeTaxAndDeposit?: boolean;
  prefillSampleItems?: boolean;
  includeDarkAccentPage?: boolean;
}

export function generateLocalFormPack(
  input: LocalGeneratorInput,
): GeneratedFormPackPayload {
  const industry = input.industry.trim() || 'Service Business';
  const companyName = input.companyName.trim() || 'FormForge Co.';
  const selectedPages: PageTemplateId[] =
    input.selectedPages.length > 0
      ? input.selectedPages
      : ['intake_estimate', 'work_order_inspection', 'agreement_waiver'];

  const bp = findOrSynthesizeBlueprint(industry);
  const aestheticCfg = AESTHETIC_THEME_CONFIGS[input.aesthetic];
  const domainSlug = slugify(companyName).replace(/_/g, '');
  const idStamp = Date.now().toString(36);

  const includeTaxAndDeposit = input.includeTaxAndDeposit !== false;
  const prefillSampleItems = input.prefillSampleItems !== false;
  const includeDarkAccentPage = input.includeDarkAccentPage === true;

  const theme: BrandTheme = {
    companyName,
    tagline: input.tagline?.trim() || bp.tagline,
    contactLine:
      input.contactLine?.trim() ||
      `(555) 284-9100  |  hello@${domainSlug}.com  |  www.${domainSlug}.com`,
    mode: aestheticCfg.mode,
    headingFont: aestheticCfg.headingFont,
    bodyFont: aestheticCfg.bodyFont,
    inputStyle:
      input.inputStyleOverride && input.inputStyleOverride !== 'auto'
        ? input.inputStyleOverride
        : aestheticCfg.inputStyle,
    cornerAccent: aestheticCfg.cornerAccent,
    palette: { ...aestheticCfg.palette },
  };

  const footerStyle =
    theme.cornerAccent === 'diagonal_ribbons'
      ? 'diagonal_wave'
      : 'motif_divider';

  const pickHeader = (defaultHeader: PageHeaderStyle): PageHeaderStyle =>
    input.headerStyleOverride && input.headerStyleOverride !== 'varied'
      ? input.headerStyleOverride
      : defaultHeader;

  const primaryHeader = pickHeader(
    theme.mode === 'dark' ? 'photo_hero_split' : 'logo_split_header',
  );
  const secondaryHeader = pickHeader(
    theme.mode === 'dark' ? 'dark_emblem_hero' : 'ribbon_title_bar',
  );
  const compactHeader = pickHeader('compact_banner');

  const buildTotalsRows = (prefix: string, totalLabel: string) =>
    includeTaxAndDeposit
      ? [
          { label: 'Subtotal', fieldName: `${prefix}_subtotal` },
          { label: 'Tax (%)', fieldName: `${prefix}_tax` },
          { label: 'Deposit / Retainer', fieldName: `${prefix}_deposit` },
          { label: totalLabel, fieldName: `${prefix}_total`, highlight: true },
        ]
      : [
          { label: 'Subtotal', fieldName: `${prefix}_subtotal` },
          { label: 'Discount / Credit', fieldName: `${prefix}_discount` },
          { label: totalLabel, fieldName: `${prefix}_total`, highlight: true },
        ];

  const pageBuilders: Record<PageTemplateId, () => FormPage> = {
    intake_estimate: () => ({
      id: `local_intake_${idStamp}`,
      title: 'Client Intake & Service Estimate',
      subtitle: `${industry} Proposal & Itemized Pricing`,
      size: 'letter',
      headerStyle: primaryHeader,
      footerStyle,
      showHeroPhoto: primaryHeader === 'photo_hero_split',
      rows: [
        {
          id: `p_in_r1_${idStamp}`,
          columns: [
            {
              colSpan: 6,
              cards: [
                {
                  id: `p_in_c1_${idStamp}`,
                  title: bp.intakeLeftTitle,
                  variant: 'header_bar_card',
                  blocks: [
                    {
                      type: 'field_grid',
                      columns: 1,
                      fields: [
                        { name: 'client_name', label: 'Client Full Name', type: 'text', inlineLabel: true },
                        { name: 'client_phone', label: 'Phone', type: 'phone', inlineLabel: true },
                        { name: 'client_email', label: 'Email', type: 'email', inlineLabel: true },
                        { name: 'client_address', label: 'Service Address', type: 'text', inlineLabel: true },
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
                  id: `p_in_c2_${idStamp}`,
                  title: bp.intakeRightTitle,
                  variant: 'header_bar_card',
                  blocks: [
                    {
                      type: 'field_grid',
                      columns: 2,
                      fields: bp.intakeRightFields,
                    },
                    {
                      type: 'checkbox_group',
                      layout: 'grid_2',
                      options: bp.intakeServiceOptions.map((label) => ({ label })),
                    },
                  ],
                },
              ],
            },
          ],
        },
        {
          id: `p_in_r2_${idStamp}`,
          columns: [
            {
              colSpan: 12,
              cards: [
                {
                  id: `p_in_c3_${idStamp}`,
                  title: 'Itemized Scope & Estimate Breakdown',
                  variant: 'header_bar_card',
                  blocks: [
                    {
                      type: 'fillable_table',
                      rowCount: 6,
                      columns: [
                        {
                          header: 'Service / Line Item Description',
                          widthPct: 50,
                          align: 'left',
                          ...(prefillSampleItems
                            ? { prefilledValues: bp.estimatePrefilledItems }
                            : {}),
                        },
                        { header: 'Qty', widthPct: 12, align: 'center' },
                        { header: 'Rate', widthPct: 18, align: 'right' },
                        { header: 'Amount', widthPct: 20, align: 'right' },
                      ],
                    },
                  ],
                },
              ],
            },
          ],
        },
        {
          id: `p_in_r3_${idStamp}`,
          columns: [
            {
              colSpan: 7,
              cards: [
                {
                  id: `p_in_c4_${idStamp}`,
                  title: 'Estimate Notes & Special Requests',
                  variant: 'tinted_callout',
                  blocks: [
                    {
                      type: 'ruled_notes',
                      fieldName: 'estimate_notes',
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
                  id: `p_in_c5_${idStamp}`,
                  title: 'Quote Summary',
                  variant: 'header_bar_card',
                  blocks: [
                    {
                      type: 'totals_stack',
                      rows: buildTotalsRows('est', 'Total Estimate'),
                    },
                  ],
                },
              ],
            },
          ],
        },
        {
          id: `p_in_r4_${idStamp}`,
          columns: [
            {
              colSpan: 12,
              cards: [
                {
                  id: `p_in_c6_${idStamp}`,
                  variant: 'frameless',
                  blocks: [
                    {
                      type: 'signature_row',
                      signers: [
                        { label: 'Client Approval Signature', includeDate: true },
                        { label: `${companyName} Representative`, includeDate: true },
                      ],
                    },
                  ],
                },
              ],
            },
          ],
        },
      ],
    }),

    work_order_inspection: () => ({
      id: `local_wo_${idStamp}`,
      title: 'Service Work Order & Inspection',
      subtitle: 'Field Dispatch, Quality Matrix & Specialist Notes',
      size: 'letter',
      headerStyle: secondaryHeader,
      footerStyle,
      showHeroPhoto: secondaryHeader === 'photo_hero_split',
      rows: [
        {
          id: `p_wo_r1_${idStamp}`,
          columns: [
            {
              colSpan: 7,
              cards: [
                {
                  id: `p_wo_c1_${idStamp}`,
                  title: 'Dispatch & Assignment',
                  variant: 'header_bar_card',
                  blocks: [
                    {
                      type: 'field_grid',
                      columns: 2,
                      fields: [
                        { name: 'wo_number', label: 'Work Order #', type: 'text' },
                        { name: 'wo_date', label: 'Service Date', type: 'date' },
                        { name: 'lead_tech', label: 'Assigned Specialist', type: 'text' },
                        { name: 'arrival_window', label: 'Arrival Window', type: 'text' },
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
                  id: `p_wo_c2_${idStamp}`,
                  title: 'Priority & Service Tier',
                  variant: 'tinted_callout',
                  blocks: [
                    {
                      type: 'checkbox_group',
                      layout: 'vertical',
                      options: bp.workOrderPriorityOptions.map((label) => ({ label })),
                    },
                  ],
                },
              ],
            },
          ],
        },
        {
          id: `p_wo_r2_${idStamp}`,
          columns: [
            {
              colSpan: 12,
              cards: [
                {
                  id: `p_wo_c3_${idStamp}`,
                  title: `${industry} Quality Inspection Matrix`,
                  variant: 'header_bar_card',
                  blocks: [
                    {
                      type: 'matrix_checklist',
                      columns: ['Pass', 'N/A'],
                      items: bp.inspectionItems,
                    },
                  ],
                },
              ],
            },
          ],
        },
        {
          id: `p_wo_r3_${idStamp}`,
          columns: [
            {
              colSpan: 12,
              cards: [
                {
                  id: `p_wo_c4_${idStamp}`,
                  title: 'Field Notes, Findings & Recommendations',
                  variant: 'header_bar_card',
                  blocks: [
                    {
                      type: 'ruled_notes',
                      fieldName: 'tech_field_notes',
                      lineCount: 4,
                      mode: 'lined',
                    },
                    {
                      type: 'signature_row',
                      signers: [
                        { label: 'Specialist Sign-Off', includeDate: true },
                        { label: 'Client Walkthrough Verification', includeDate: true },
                      ],
                    },
                  ],
                },
              ],
            },
          ],
        },
      ],
    }),

    agreement_waiver: () => ({
      id: `local_agr_${idStamp}`,
      title: 'Service Agreement & Liability Waiver',
      subtitle: 'Terms of Engagement, Disclosures & Client Release',
      size: 'letter',
      headerStyle: compactHeader,
      footerStyle,
      showHeroPhoto: compactHeader === 'photo_hero_split',
      rows: [
        {
          id: `p_ag_r1_${idStamp}`,
          columns: [
            {
              colSpan: 12,
              cards: [
                {
                  id: `p_ag_c1_${idStamp}`,
                  title: 'Agreement Reference',
                  variant: 'strip_bar',
                  blocks: [
                    {
                      type: 'field_grid',
                      columns: 4,
                      fields: [
                        { name: 'agr_client', label: 'Client Name', type: 'text' },
                        { name: 'agr_phone', label: 'Phone', type: 'phone' },
                        { name: 'agr_date', label: 'Effective Date', type: 'date' },
                        { name: 'agr_job_id', label: 'Estimate / Job #', type: 'text' },
                      ],
                    },
                  ],
                },
              ],
            },
          ],
        },
        {
          id: `p_ag_r2_${idStamp}`,
          columns: [
            {
              colSpan: 12,
              cards: [
                {
                  id: `p_ag_c2_${idStamp}`,
                  title: 'Terms, Policies & Client Acknowledgments',
                  variant: 'header_bar_card',
                  blocks: [
                    {
                      type: 'numbered_clauses',
                      introText: `Please review and check each term below to acknowledge your agreement with ${companyName}:`,
                      badgeStyle: 'circle',
                      items: bp.waiverClauses.map((c, idx) => ({
                        number: String(idx + 1),
                        title: c.title,
                        body: c.body,
                        includeCheckbox: true,
                      })),
                    },
                  ],
                },
              ],
            },
          ],
        },
        {
          id: `p_ag_r3_${idStamp}`,
          columns: [
            {
              colSpan: 12,
              cards: [
                {
                  id: `p_ag_c3_${idStamp}`,
                  title: 'Binding Execution',
                  variant: 'tinted_callout',
                  blocks: [
                    {
                      type: 'signature_row',
                      signers: [
                        { label: 'Client / Authorized Signer', includeDate: true },
                        { label: `${companyName} Authorized Rep`, includeDate: true },
                      ],
                    },
                  ],
                },
              ],
            },
          ],
        },
      ],
    }),

    tracker_equipment: () => {
      const darkOverride =
        includeDarkAccentPage && theme.mode === 'light'
          ? {
              mode: 'dark' as const,
              palette: {
                pageBg: '#0F161B',
                cardBg: '#162129',
                cardHeaderBg: theme.palette.accent,
                cardHeaderText: '#0F161B',
                border: '#2B3A45',
                primaryText: '#F4EFE8',
                mutedText: '#9AA8B3',
                accent: theme.palette.accent,
                inputFill: '#1B2832',
              },
            }
          : undefined;
      const hdr =
        darkOverride || theme.mode === 'dark'
          ? pickHeader('dark_emblem_hero')
          : secondaryHeader;

      return {
        id: `local_trk_${idStamp}`,
        title: 'Job Tracker & Equipment Loadout',
        subtitle: 'Pre-Dispatch Gear Verification & Milestone Log',
        size: 'letter',
        headerStyle: hdr,
        footerStyle,
        showHeroPhoto: hdr === 'photo_hero_split',
        ...(darkOverride ? { themeOverrides: darkOverride } : {}),
        rows: [
          {
            id: `p_tr_r1_${idStamp}`,
            columns: [
              {
                colSpan: 6,
                cards: [
                  {
                    id: `p_tr_c1_${idStamp}`,
                    title: bp.gearLeftTitle,
                    variant: 'header_bar_card',
                    blocks: [
                      {
                        type: 'checkbox_group',
                        layout: 'vertical',
                        options: bp.gearLeftItems.map((label) => ({ label })),
                      },
                    ],
                  },
                ],
              },
              {
                colSpan: 6,
                cards: [
                  {
                    id: `p_tr_c2_${idStamp}`,
                    title: bp.gearRightTitle,
                    variant: 'header_bar_card',
                    blocks: [
                      {
                        type: 'checkbox_group',
                        layout: 'vertical',
                        options: bp.gearRightItems.map((label) => ({ label })),
                      },
                    ],
                  },
                ],
              },
            ],
          },
          {
            id: `p_tr_r2_${idStamp}`,
            columns: [
              {
                colSpan: 12,
                cards: [
                  {
                    id: `p_tr_c3_${idStamp}`,
                    title: 'Job Phase & Milestone Tracker',
                    variant: 'header_bar_card',
                    blocks: [
                      {
                        type: 'fillable_table',
                        rowCount: bp.trackerPhases.length,
                        columns: [
                          {
                            header: 'Operational Phase',
                            widthPct: 44,
                            align: 'left',
                            ...(prefillSampleItems
                              ? { prefilledValues: bp.trackerPhases }
                              : {}),
                          },
                          { header: 'Start / End', widthPct: 18, align: 'center' },
                          { header: 'Staff Initials', widthPct: 16, align: 'center' },
                          { header: 'Status / Notes', widthPct: 22, align: 'left' },
                        ],
                      },
                    ],
                  },
                ],
              },
            ],
          },
          {
            id: `p_tr_r3_${idStamp}`,
            columns: [
              {
                colSpan: 12,
                cards: [
                  {
                    id: `p_tr_c4_${idStamp}`,
                    title: 'Post-Job Restock & Debrief Notes',
                    variant: 'tinted_callout',
                    blocks: [
                      {
                        type: 'ruled_notes',
                        fieldName: 'restock_notes',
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
      };
    },

    change_order: () => ({
      id: `local_co_${idStamp}`,
      title: 'Change Order & Add-On Approval',
      subtitle: 'Written Scope Revision & Pricing Adjustment',
      size: 'letter',
      headerStyle: secondaryHeader,
      footerStyle,
      showHeroPhoto: secondaryHeader === 'photo_hero_split',
      rows: [
        {
          id: `p_co_r1_${idStamp}`,
          columns: [
            {
              colSpan: 6,
              cards: [
                {
                  id: `p_co_c1_${idStamp}`,
                  title: 'Original Job Reference',
                  variant: 'header_bar_card',
                  blocks: [
                    {
                      type: 'field_grid',
                      columns: 1,
                      fields: [
                        { name: 'co_num', label: 'Change Order #', type: 'text', inlineLabel: true },
                        { name: 'orig_job', label: 'Original Estimate #', type: 'text', inlineLabel: true },
                        { name: 'co_client', label: 'Client Name', type: 'text', inlineLabel: true },
                        { name: 'co_date', label: 'Revision Date', type: 'date', inlineLabel: true },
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
                  id: `p_co_c2_${idStamp}`,
                  title: 'Reason for Scope Change',
                  variant: 'tinted_callout',
                  blocks: [
                    {
                      type: 'checkbox_group',
                      layout: 'vertical',
                      options: [
                        ...bp.changeOrderReasons.map((label) => ({ label })),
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
          id: `p_co_r2_${idStamp}`,
          columns: [
            {
              colSpan: 12,
              cards: [
                {
                  id: `p_co_c3_${idStamp}`,
                  title: 'Added / Revised Line Items',
                  variant: 'header_bar_card',
                  blocks: [
                    {
                      type: 'fillable_table',
                      rowCount: 5,
                      columns: [
                        { header: 'Revised Item / Description', widthPct: 50, align: 'left' },
                        { header: 'Qty', widthPct: 12, align: 'center' },
                        { header: 'Rate', widthPct: 18, align: 'right' },
                        { header: 'Amount', widthPct: 20, align: 'right' },
                      ],
                    },
                  ],
                },
              ],
            },
          ],
        },
        {
          id: `p_co_r3_${idStamp}`,
          columns: [
            {
              colSpan: 7,
              cards: [
                {
                  id: `p_co_c4_${idStamp}`,
                  title: 'Schedule Impact & Notes',
                  variant: 'tinted_callout',
                  blocks: [
                    {
                      type: 'ruled_notes',
                      fieldName: 'co_impact_notes',
                      lineCount: 3,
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
                  id: `p_co_c5_${idStamp}`,
                  title: 'Adjusted Totals',
                  variant: 'header_bar_card',
                  blocks: [
                    {
                      type: 'totals_stack',
                      rows: buildTotalsRows('co', 'Revised Total'),
                    },
                  ],
                },
              ],
            },
          ],
        },
        {
          id: `p_co_r4_${idStamp}`,
          columns: [
            {
              colSpan: 12,
              cards: [
                {
                  id: `p_co_c6_${idStamp}`,
                  variant: 'frameless',
                  blocks: [
                    {
                      type: 'signature_row',
                      signers: [
                        { label: 'Client Change Approval', includeDate: true },
                        { label: `${companyName} Approval`, includeDate: true },
                      ],
                    },
                  ],
                },
              ],
            },
          ],
        },
      ],
    }),

    care_maintenance: () => ({
      id: `local_care_${idStamp}`,
      title: 'Client Care Guide & Maintenance Log',
      subtitle: 'Post-Service Best Practices & Recommended Schedule',
      size: 'letter',
      headerStyle: compactHeader,
      footerStyle,
      showHeroPhoto: compactHeader === 'photo_hero_split',
      rows: [
        {
          id: `p_ca_r1_${idStamp}`,
          columns: [
            {
              colSpan: 6,
              cards: [
                {
                  id: `p_ca_c1_${idStamp}`,
                  title: 'Recommended Care (Do)',
                  variant: 'header_bar_card',
                  blocks: [
                    {
                      type: 'checkbox_group',
                      layout: 'vertical',
                      options: bp.careDoItems.map((label) => ({ label })),
                    },
                  ],
                },
              ],
            },
            {
              colSpan: 6,
              cards: [
                {
                  id: `p_ca_c2_${idStamp}`,
                  title: 'Things to Avoid (Don’t)',
                  variant: 'tinted_callout',
                  blocks: [
                    {
                      type: 'checkbox_group',
                      layout: 'vertical',
                      options: bp.careAvoidItems.map((label) => ({ label })),
                    },
                  ],
                },
              ],
            },
          ],
        },
        {
          id: `p_ca_r2_${idStamp}`,
          columns: [
            {
              colSpan: 12,
              cards: [
                {
                  id: `p_ca_c3_${idStamp}`,
                  title: 'Recommended Maintenance & Follow-Up Schedule',
                  variant: 'header_bar_card',
                  blocks: [
                    {
                      type: 'fillable_table',
                      rowCount: bp.maintenanceIntervals.length,
                      columns: [
                        {
                          header: 'Service Milestone / Interval',
                          widthPct: 44,
                          align: 'left',
                          ...(prefillSampleItems
                            ? { prefilledValues: bp.maintenanceIntervals }
                            : {}),
                        },
                        { header: 'Target Date', widthPct: 18, align: 'center' },
                        { header: 'Specialist', widthPct: 18, align: 'center' },
                        { header: 'Notes', widthPct: 20, align: 'left' },
                      ],
                    },
                  ],
                },
              ],
            },
          ],
        },
        {
          id: `p_ca_r3_${idStamp}`,
          columns: [
            {
              colSpan: 12,
              cards: [
                {
                  id: `p_ca_c4_${idStamp}`,
                  title: 'Custom Specialist Recommendations',
                  variant: 'header_bar_card',
                  blocks: [
                    {
                      type: 'ruled_notes',
                      fieldName: 'care_guide_notes',
                      lineCount: 3,
                      mode: 'lined',
                    },
                    {
                      type: 'signature_row',
                      signers: [
                        { label: 'Client Receipt Acknowledgment', includeDate: true },
                      ],
                    },
                  ],
                },
              ],
            },
          ],
        },
      ],
    }),

    invoice_receipt: () => ({
      id: `local_inv_${idStamp}`,
      title: 'Final Invoice & Payment Receipt',
      subtitle: `${industry} Billing Statement & Settlement Record`,
      size: 'letter',
      headerStyle: primaryHeader,
      footerStyle,
      showHeroPhoto: primaryHeader === 'photo_hero_split',
      rows: [
        {
          id: `p_iv_r1_${idStamp}`,
          columns: [
            {
              colSpan: 7,
              cards: [
                {
                  id: `p_iv_c1_${idStamp}`,
                  title: 'Bill To',
                  variant: 'header_bar_card',
                  blocks: [
                    {
                      type: 'field_grid',
                      columns: 1,
                      fields: [
                        { name: 'inv_client', label: 'Client / Company', type: 'text', inlineLabel: true },
                        { name: 'inv_address', label: 'Billing Address', type: 'text', inlineLabel: true },
                        { name: 'inv_email', label: 'Email / Phone', type: 'text', inlineLabel: true },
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
                  id: `p_iv_c2_${idStamp}`,
                  title: 'Invoice Details',
                  variant: 'tinted_callout',
                  blocks: [
                    {
                      type: 'field_grid',
                      columns: 1,
                      fields: [
                        { name: 'inv_num', label: 'Invoice #', type: 'text', inlineLabel: true },
                        { name: 'inv_date', label: 'Issue Date', type: 'date', inlineLabel: true },
                        { name: 'inv_due', label: 'Due Date', type: 'date', inlineLabel: true },
                      ],
                    },
                  ],
                },
              ],
            },
          ],
        },
        {
          id: `p_iv_r2_${idStamp}`,
          columns: [
            {
              colSpan: 12,
              cards: [
                {
                  id: `p_iv_c3_${idStamp}`,
                  title: 'Completed Services & Charges',
                  variant: 'header_bar_card',
                  blocks: [
                    {
                      type: 'fillable_table',
                      rowCount: 6,
                      columns: [
                        {
                          header: 'Description of Services Rendered',
                          widthPct: 50,
                          align: 'left',
                          ...(prefillSampleItems
                            ? { prefilledValues: bp.estimatePrefilledItems }
                            : {}),
                        },
                        { header: 'Qty', widthPct: 12, align: 'center' },
                        { header: 'Rate', widthPct: 18, align: 'right' },
                        { header: 'Amount', widthPct: 20, align: 'right' },
                      ],
                    },
                  ],
                },
              ],
            },
          ],
        },
        {
          id: `p_iv_r3_${idStamp}`,
          columns: [
            {
              colSpan: 7,
              cards: [
                {
                  id: `p_iv_c4_${idStamp}`,
                  title: 'Payment Method & Receipt Status',
                  variant: 'tinted_callout',
                  blocks: [
                    {
                      type: 'checkbox_group',
                      prompt: 'Payment Received Via:',
                      layout: 'grid_2',
                      options: [
                        { label: 'Credit / Debit Card' },
                        { label: 'ACH / Bank Transfer' },
                        { label: 'Check #' , hasFillLine: true },
                        { label: 'Cash / Zelle / Venmo' },
                      ],
                    },
                    {
                      type: 'ruled_notes',
                      fieldName: 'inv_payment_notes',
                      lineCount: 2,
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
                  id: `p_iv_c5_${idStamp}`,
                  title: 'Balance Summary',
                  variant: 'header_bar_card',
                  blocks: [
                    {
                      type: 'totals_stack',
                      rows: buildTotalsRows('inv', 'Balance Due'),
                    },
                  ],
                },
              ],
            },
          ],
        },
        {
          id: `p_iv_r4_${idStamp}`,
          columns: [
            {
              colSpan: 12,
              cards: [
                {
                  id: `p_iv_c6_${idStamp}`,
                  variant: 'frameless',
                  blocks: [
                    {
                      type: 'signature_row',
                      signers: [
                        { label: 'Payment Received By (Paid in Full)', includeDate: true },
                        { label: 'Client Receipt Signature', includeDate: true },
                      ],
                    },
                  ],
                },
              ],
            },
          ],
        },
      ],
    }),

    photo_release_feedback: () => ({
      id: `local_fb_${idStamp}`,
      title: 'Photo Release & Client Feedback',
      subtitle: 'Portfolio Media Authorization & Quality Survey',
      size: 'letter',
      headerStyle: compactHeader,
      footerStyle,
      showHeroPhoto: compactHeader === 'photo_hero_split',
      rows: [
        {
          id: `p_fb_r1_${idStamp}`,
          columns: [
            {
              colSpan: 12,
              cards: [
                {
                  id: `p_fb_c1_${idStamp}`,
                  title: 'Before / After Portfolio & Social Media Release',
                  variant: 'header_bar_card',
                  blocks: [
                    {
                      type: 'checkbox_group',
                      prompt: 'Select Your Preferred Media Privacy Level:',
                      layout: 'vertical',
                      options: [
                        {
                          label: `Full Portfolio Permission — ${companyName} may share before/after photos or video on website & social media`,
                        },
                        {
                          label: 'Anonymous / Detail-Only — Share project results only (no faces, license plates, or street numbers)',
                        },
                        {
                          label: 'Internal Quality Record Only — Do not publish photos publicly online',
                        },
                      ],
                    },
                    {
                      type: 'field_grid',
                      columns: 2,
                      fields: [
                        { name: 'fb_social', label: 'Instagram / Social Handle (Optional Tag)', type: 'text' },
                        { name: 'fb_service_date', label: 'Service Date', type: 'date' },
                      ],
                    },
                  ],
                },
              ],
            },
          ],
        },
        {
          id: `p_fb_r2_${idStamp}`,
          columns: [
            {
              colSpan: 12,
              cards: [
                {
                  id: `p_fb_c2_${idStamp}`,
                  title: 'Client Experience Rating (Check One Per Row)',
                  variant: 'header_bar_card',
                  blocks: [
                    {
                      type: 'matrix_checklist',
                      columns: ['5 ★', '4 ★', '3 ★', '1–2 ★'],
                      items: bp.feedbackDimensions,
                    },
                  ],
                },
              ],
            },
          ],
        },
        {
          id: `p_fb_r3_${idStamp}`,
          columns: [
            {
              colSpan: 12,
              cards: [
                {
                  id: `p_fb_c3_${idStamp}`,
                  title: 'Testimonial Quote, Suggestions or Friend Referral',
                  variant: 'tinted_callout',
                  blocks: [
                    {
                      type: 'ruled_notes',
                      fieldName: 'client_testimonial',
                      lineCount: 4,
                      mode: 'lined',
                    },
                    {
                      type: 'signature_row',
                      signers: [
                        { label: 'Client Signature (Media & Review Consent)', includeDate: true },
                      ],
                    },
                  ],
                },
              ],
            },
          ],
        },
      ],
    }),
  };

  const pages: FormPage[] = selectedPages.map((pageId) =>
    pageBuilders[pageId](),
  );

  const pack: FormPack = {
    id: `local_${slugify(companyName)}_${idStamp}`,
    name: `${industry} Operations Pack`,
    industry,
    description: `${pages.length}-page branded ${industry.toLowerCase()} operational form pack for ${companyName}.`,
    theme,
    pages,
  };

  const pageSummaries = pages.map(
    (p, idx) => `Page ${idx + 1}: ${p.title} (US Letter 8.5×11")`,
  );

  const seoTitle =
    `${industry} Business Forms Bundle | ${pages.length}-Page Fillable PDF Estimate, Work Order, Waiver & Invoice`.slice(
      0,
      140,
    );

  const uniqueTags: string[] = [];
  const seen = new Set<string>();
  for (const t of bp.seoTags) {
    const clean = t.trim().toLowerCase().slice(0, 20);
    if (clean && !seen.has(clean)) {
      seen.add(clean);
      uniqueTags.push(clean);
    }
  }
  const extraFallbackTags = [
    'fillable pdf forms',
    'client intake form',
    'service agreement',
    'work order pdf',
    'estimate quote pdf',
    'inspection list',
    'liability waiver',
    'small biz bundle',
    'printable forms',
    'editable pdf kit',
    'business form pack',
    'invoice template',
    'client onboarding',
  ];
  for (const fb of extraFallbackTags) {
    if (uniqueTags.length >= 13) break;
    if (!seen.has(fb)) {
      seen.add(fb);
      uniqueTags.push(fb);
    }
  }

  const marketplaceKit: MarketplaceListingKit = {
    industry,
    companyName,
    aesthetic: input.aesthetic,
    seoTitle,
    tags: uniqueTags.slice(0, 13),
    description: `Streamline your ${industry.toLowerCase()} business with this executive ${pages.length}-page branded operational form pack styled in ${input.aesthetic}.\n\nWHAT'S INCLUDED (${pages.length} US Letter 8.5×11" Pages):\n${pageSummaries.map((s) => `• ${s}`).join('\n')}\n\nDUAL-FORMAT EXPORT READY:\n• True Fillable PDF (AcroForm text fields, padded table cells, right-aligned totals, checkboxes & signature lines)\n• Print-Ready HTML with built-in automatic line-item & totals calculation\n\nIDEAL FOR:\n• ${industry} owners, mobile crews, and service studios onboarding clients on iPad, laptop, or clipboard\n• Creating polished, cohesive estimates, work orders, invoices, and signed liability waivers in minutes\n\nLICENSE:\nSingle-business commercial license for unlimited client use. Blank template files may not be resold or redistributed.`,
    buyerDeliverySheet: {
      headline: `Thank You! Your ${industry} Form Pack Is Ready`,
      welcomeNote: `Welcome to your ${pages.length}-page ${companyName} operational form bundle. Both your interactive Fillable PDF and Print-Ready HTML files are formatted at exact US Letter (8.5×11") proportions for digital signing and crisp printing.`,
      includedFiles: pageSummaries,
      quickStartSteps: [
        'Save a blank master copy of your Fillable PDF and Print-Ready HTML files before filling out your first client job.',
        'Open the Fillable PDF in Adobe Acrobat Reader, Apple Preview, or Chrome to type directly into every field, table cell, and checkbox.',
        'Open the Print-Ready HTML file in Chrome or Safari to use the live Qty × Rate auto-totals calculator, then click "Print / Save PDF".',
      ],
      licenseSummary:
        'Includes a single-business commercial license for unlimited internal and client paperwork. Reselling or sharing the blank template files is prohibited. Sample legal clauses are provided for convenience and do not constitute legal advice.',
      supportNote:
        'Need help customizing your colors, logo, or print settings? Message us through your order page and we will respond within 1 business day.',
    },
  };

  return GeneratedFormPackPayloadSchema.parse({
    pack,
    marketplaceKit,
  }) as GeneratedFormPackPayload;
}
