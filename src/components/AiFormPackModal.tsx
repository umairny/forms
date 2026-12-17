import { useMemo, useRef, useState, type FormEvent } from 'react';
import { useFocusTrap } from '../lib/useFocusTrap';
import {
  AlertCircle,
  Check,
  Cpu,
  Loader2,
  SlidersHorizontal,
  Sparkles,
  X,
  Zap,
} from 'lucide-react';
import {
  AESTHETIC_THEME_CONFIGS,
  INDUSTRY_CATEGORIES,
  LOCAL_INDUSTRY_BLUEPRINTS,
  PAGE_PACK_PRESETS,
  PAGE_TEMPLATE_CATALOG,
  generateLocalFormPack,
  type IndustryCategory,
  type PageTemplateId,
} from '../data/localPackGenerator';
import {
  GeneratedFormPackPayloadSchema,
  type GeneratedFormPackPayload,
  type InputStyle,
  type PackAestheticName,
  type PageHeaderStyle,
} from '../types/formPack';

interface AiFormPackModalProps {
  open: boolean;
  onClose: () => void;
  onGenerated: (payload: GeneratedFormPackPayload) => void;
}

type GeneratorMode = 'local' | 'gemini';

const AESTHETIC_NAMES = Object.keys(
  AESTHETIC_THEME_CONFIGS,
) as PackAestheticName[];

const GEMINI_PAGE_BLUEPRINTS = [
  'Page 1 · Client Intake & Quote Estimate',
  'Page 2 · Service Work Order & Pass/N/A Inspection',
  'Page 3 · Service Agreement & Liability Waiver',
  'Page 4 · Job Tracker & Equipment Loadout',
  'Page 5 · Change Order & Add-On Authorization',
  'Page 6 · Care Guide & Maintenance Schedule',
];

const DEFAULT_LOCAL_PAGES: PageTemplateId[] = [
  'intake_estimate',
  'work_order_inspection',
  'agreement_waiver',
  'tracker_equipment',
];

export function AiFormPackModal({
  open,
  onClose,
  onGenerated,
}: AiFormPackModalProps) {
  const dialogRef = useRef<HTMLDivElement>(null);
  useFocusTrap(dialogRef, open);
  const [mode, setMode] = useState<GeneratorMode>('local');
  const [selectedCategory, setSelectedCategory] =
    useState<IndustryCategory>('All');
  const [industry, setIndustry] = useState('Mobile Auto Detailing');
  const [companyName, setCompanyName] = useState('Apex Gloss Mobile Detailing');
  const [tagline, setTagline] = useState('');
  const [contactLine, setContactLine] = useState('');
  const [aesthetic, setAesthetic] = useState<PackAestheticName>(
    'Executive Crimson & Slate',
  );

  // Local mode page & layout options
  const [selectedPages, setSelectedPages] =
    useState<PageTemplateId[]>(DEFAULT_LOCAL_PAGES);
  const [inputStyleOverride, setInputStyleOverride] = useState<
    'auto' | InputStyle
  >('auto');
  const [headerStyleOverride, setHeaderStyleOverride] = useState<
    'varied' | PageHeaderStyle
  >('varied');
  const [includeTaxAndDeposit, setIncludeTaxAndDeposit] = useState(true);
  const [prefillSampleItems, setPrefillSampleItems] = useState(true);
  const [includeDarkAccentPage, setIncludeDarkAccentPage] = useState(false);

  // Gemini mode page count (API supports 3..6)
  const [geminiPageCount, setGeminiPageCount] = useState<number>(4);

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const filteredBlueprints = useMemo(() => {
    if (selectedCategory === 'All') return LOCAL_INDUSTRY_BLUEPRINTS;
    return LOCAL_INDUSTRY_BLUEPRINTS.filter(
      (bp) => bp.category === selectedCategory,
    );
  }, [selectedCategory]);

  const activeBlueprint = useMemo(() => {
    const lower = industry.trim().toLowerCase();
    return LOCAL_INDUSTRY_BLUEPRINTS.find(
      (bp) => bp.industry.toLowerCase() === lower,
    );
  }, [industry]);

  if (!open) return null;

  const togglePageTemplate = (pageId: PageTemplateId) => {
    setSelectedPages((prev) => {
      if (prev.includes(pageId)) {
        if (prev.length <= 1) return prev;
        return prev.filter((id) => id !== pageId);
      }
      // Keep canonical catalog order for predictable multi-page flow
      const nextSet = new Set([...prev, pageId]);
      return PAGE_TEMPLATE_CATALOG.map((item) => item.id).filter((id) =>
        nextSet.has(id),
      );
    });
  };

  const isPresetActive = (presetPages: PageTemplateId[]) =>
    presetPages.length === selectedPages.length &&
    presetPages.every((id, idx) => selectedPages[idx] === id);

  const runLocalGeneration = (overridePages?: PageTemplateId[]) => {
    setError(null);
    try {
      const pagesToBuild =
        overridePages && overridePages.length > 0
          ? overridePages
          : selectedPages;
      const payload = generateLocalFormPack({
        industry: industry.trim(),
        companyName: companyName.trim(),
        tagline: tagline.trim() || undefined,
        contactLine: contactLine.trim() || undefined,
        aesthetic,
        selectedPages: pagesToBuild,
        inputStyleOverride,
        headerStyleOverride,
        includeTaxAndDeposit,
        prefillSampleItems,
        includeDarkAccentPage,
      });
      onGenerated(payload);
      onClose();
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'Unable to build local form pack.',
      );
    }
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!industry.trim() || !companyName.trim()) {
      setError('Please enter both an industry and company name.');
      return;
    }

    if (mode === 'local') {
      runLocalGeneration();
      return;
    }

    setLoading(true);
    setError(null);

    try {
      const response = await fetch('/api/generate-pack', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          industry: industry.trim(),
          companyName: companyName.trim(),
          aesthetic,
          pageCount: geminiPageCount,
        }),
      });

      const data: unknown = await response.json().catch(() => null);
      if (!response.ok) {
        const errMsg =
          data &&
          typeof data === 'object' &&
          'error' in data &&
          typeof (data as { error: unknown }).error === 'string'
            ? (data as { error: string }).error
            : `Generation failed (HTTP ${response.status}).`;
        setError(errMsg);
        setLoading(false);
        return;
      }

      const validated = GeneratedFormPackPayloadSchema.safeParse(data);
      if (!validated.success) {
        setError(
          'Received an unexpected pack structure from the generator. Please try again.',
        );
        setLoading(false);
        return;
      }

      onGenerated(validated.data as GeneratedFormPackPayload);
      setLoading(false);
      onClose();
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'Network error while generating your form pack.',
      );
      setLoading(false);
    }
  };

  const activePageCount =
    mode === 'local' ? selectedPages.length : geminiPageCount;

  return (
    <div
      className="fixed inset-0 z-50 bg-slate-900/55 backdrop-blur-[2px] flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="ai-pack-modal-title"
    >
      <div
        ref={dialogRef}
        tabIndex={-1}
        className="w-full max-w-3xl bg-white rounded-xl border border-slate-200 shadow-2xl overflow-hidden flex flex-col max-h-[92vh] focus:outline-none"
      >
        {/* Modal Header */}
        <div className="px-6 py-4 border-b border-slate-200 flex items-center justify-between gap-4 shrink-0">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="w-8 h-8 rounded-lg bg-[#103254] text-[#F2A922] flex items-center justify-center shrink-0">
              <Sparkles className="w-4 h-4" />
            </div>
            <div className="min-w-0">
              <h2
                id="ai-pack-modal-title"
                className="text-sm font-bold text-slate-900"
              >
                Form Pack Generator
              </h2>
              <p className="text-xs text-slate-500 truncate">
                Build a tailored multi-page operational form pack + Etsy/Gumroad Marketplace Kit.
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            disabled={loading}
            className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition disabled:opacity-40 cursor-pointer shrink-0"
            aria-label="Close modal"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Modal Body */}
        <form
          onSubmit={handleSubmit}
          className="flex flex-col flex-1 min-h-0"
        >
          <div className="p-6 space-y-5 overflow-y-auto flex-1">
            {/* Engine Mode Selector */}
            <div className="space-y-1.5">
              <span className="block text-xs font-semibold text-slate-800">
                Generation Engine
              </span>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                <button
                  type="button"
                  disabled={loading}
                  onClick={() => {
                    setMode('local');
                    setError(null);
                  }}
                  className={`p-3 rounded-lg border text-left transition cursor-pointer ${
                    mode === 'local'
                      ? 'border-[#103254] bg-slate-50 ring-1 ring-[#103254]'
                      : 'border-slate-200 bg-white hover:border-slate-300'
                  }`}
                >
                  <div className="flex items-center gap-2">
                    <Zap className="w-3.5 h-3.5 text-amber-500 shrink-0" />
                    <span className="text-xs font-semibold text-slate-900">
                      Instant Local Engine
                    </span>
                  </div>
                  <p className="text-xs text-slate-500 mt-1">
                    14 curated industry blueprints + custom niche synthesizer · 8 selectable pages &amp; layout controls.
                  </p>
                </button>

                <button
                  type="button"
                  disabled={loading}
                  onClick={() => {
                    setMode('gemini');
                    setError(null);
                  }}
                  className={`p-3 rounded-lg border text-left transition cursor-pointer ${
                    mode === 'gemini'
                      ? 'border-[#103254] bg-slate-50 ring-1 ring-[#103254]'
                      : 'border-slate-200 bg-white hover:border-slate-300'
                  }`}
                >
                  <div className="flex items-center gap-2">
                    <Cpu className="w-3.5 h-3.5 text-[#103254] shrink-0" />
                    <span className="text-xs font-semibold text-slate-900">
                      Live Gemini AI
                    </span>
                  </div>
                  <p className="text-xs text-slate-500 mt-1">
                    Generates bespoke copy via Gemini API with automatic retry &amp; model failover.
                  </p>
                </button>
              </div>
            </div>

            {/* Industry / Niche + Category Tabs */}
            <div className="space-y-2.5">
              <div className="flex items-center justify-between gap-2 flex-wrap">
                <label
                  htmlFor="ff-gen-industry"
                  className="text-xs font-semibold text-slate-800"
                >
                  Industry / Niche
                </label>
                <span className="text-xs text-slate-500 tabular-nums">
                  {LOCAL_INDUSTRY_BLUEPRINTS.length} curated blueprints or type any custom niche
                </span>
              </div>

              <input
                id="ff-gen-industry"
                type="text"
                required
                disabled={loading}
                value={industry}
                onChange={(e) => setIndustry(e.target.value)}
                placeholder="e.g., Mobile Auto Detailing, HVAC Maintenance, Tattoo Studio, Catering"
                className="w-full h-10 px-3 rounded-lg border border-slate-300 text-sm text-slate-900 focus:outline-none focus:border-[#103254] disabled:bg-slate-50"
              />

              {/* Category Filter Bar */}
              <div className="flex items-center gap-1.5 overflow-x-auto pb-0.5">
                {INDUSTRY_CATEGORIES.map((cat) => {
                  const count =
                    cat === 'All'
                      ? LOCAL_INDUSTRY_BLUEPRINTS.length
                      : LOCAL_INDUSTRY_BLUEPRINTS.filter(
                          (b) => b.category === cat,
                        ).length;
                  const active = selectedCategory === cat;
                  return (
                    <button
                      key={cat}
                      type="button"
                      disabled={loading}
                      onClick={() => setSelectedCategory(cat)}
                      className={`h-7 px-2.5 rounded-md text-xs font-medium whitespace-nowrap shrink-0 transition cursor-pointer tabular-nums ${
                        active
                          ? 'bg-slate-900 text-white'
                          : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                      }`}
                    >
                      {cat} ({count})
                    </button>
                  );
                })}
              </div>

              {/* Blueprint Chips */}
              <div className="flex flex-wrap gap-1.5">
                {filteredBlueprints.map((bp) => {
                  const selected =
                    industry.trim().toLowerCase() ===
                    bp.industry.toLowerCase();
                  return (
                    <button
                      key={bp.key}
                      type="button"
                      disabled={loading}
                      onClick={() => {
                        setIndustry(bp.industry);
                        setCompanyName(bp.sampleCompany);
                        setAesthetic(bp.recommendedAesthetic);
                        setTagline('');
                        setContactLine('');
                      }}
                      className={`px-2.5 py-1 rounded-md border text-xs font-medium whitespace-nowrap transition cursor-pointer ${
                        selected
                          ? 'border-[#103254] bg-[#103254] text-white'
                          : 'border-slate-200 bg-slate-50 text-slate-700 hover:bg-slate-100 hover:border-slate-300'
                      }`}
                    >
                      {bp.industry}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Brand Identity Inputs */}
            <div className="space-y-2.5">
              <div className="space-y-1.5">
                <label
                  htmlFor="ff-gen-company"
                  className="block text-xs font-semibold text-slate-800"
                >
                  Company / Studio Name
                </label>
                <input
                  id="ff-gen-company"
                  type="text"
                  required
                  disabled={loading}
                  value={companyName}
                  onChange={(e) => setCompanyName(e.target.value)}
                  placeholder="e.g., Apex Gloss Mobile Detailing"
                  className="w-full h-10 px-3 rounded-lg border border-slate-300 text-sm text-slate-900 focus:outline-none focus:border-[#103254] disabled:bg-slate-50"
                />
              </div>

              {mode === 'local' && (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div className="space-y-1">
                    <label
                      htmlFor="ff-gen-tagline"
                      className="block text-xs font-medium text-slate-600"
                    >
                      Custom Tagline (optional)
                    </label>
                    <input
                      id="ff-gen-tagline"
                      type="text"
                      disabled={loading}
                      value={tagline}
                      onChange={(e) => setTagline(e.target.value)}
                      placeholder={
                        activeBlueprint?.tagline ??
                        'Auto-filled from industry blueprint'
                      }
                      className="w-full h-9 px-3 rounded-lg border border-slate-200 text-xs text-slate-900 focus:outline-none focus:border-[#103254] disabled:bg-slate-50"
                    />
                  </div>
                  <div className="space-y-1">
                    <label
                      htmlFor="ff-gen-contact"
                      className="block text-xs font-medium text-slate-600"
                    >
                      Custom Contact Line (optional)
                    </label>
                    <input
                      id="ff-gen-contact"
                      type="text"
                      disabled={loading}
                      value={contactLine}
                      onChange={(e) => setContactLine(e.target.value)}
                      placeholder="(555) 234-5678  |  hello@yourcompany.com"
                      className="w-full h-9 px-3 rounded-lg border border-slate-200 text-xs text-slate-900 focus:outline-none focus:border-[#103254] disabled:bg-slate-50"
                    />
                  </div>
                </div>
              )}
            </div>

            {/* 6 Curated Visual Aesthetics */}
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-slate-800">
                  Visual Aesthetic
                </span>
                <span className="text-xs text-slate-500">
                  {AESTHETIC_NAMES.length} curated themes
                </span>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2">
                {AESTHETIC_NAMES.map((name) => {
                  const cfg = AESTHETIC_THEME_CONFIGS[name];
                  const selected = aesthetic === name;
                  return (
                    <button
                      key={name}
                      type="button"
                      disabled={loading}
                      onClick={() => setAesthetic(name)}
                      className={`p-2.5 rounded-lg border text-left transition cursor-pointer ${
                        selected
                          ? 'border-[#103254] bg-slate-50 ring-1 ring-[#103254]'
                          : 'border-slate-200 bg-white hover:border-slate-300'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-xs font-semibold text-slate-900 truncate">
                          {name}
                        </span>
                        <div className="flex items-center gap-0.5 shrink-0">
                          {cfg.swatches.map((hex, i) => (
                            <span
                              key={i}
                              className="w-3 h-3 rounded-xs border border-black/15"
                              style={{ backgroundColor: hex }}
                            />
                          ))}
                        </div>
                      </div>
                      <p className="text-xs text-slate-500 mt-1 truncate">
                        {cfg.fontsLabel}
                      </p>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Page Selection (8 Selectable Templates in Local Mode, 3-6 Count in Gemini Mode) */}
            {mode === 'local' ? (
              <div className="space-y-2.5">
                <div className="flex items-center justify-between gap-2 flex-wrap">
                  <span className="text-xs font-semibold text-slate-800">
                    Included Forms ({selectedPages.length} of{' '}
                    {PAGE_TEMPLATE_CATALOG.length})
                  </span>
                  <div className="flex items-center gap-1.5 flex-wrap">
                    {PAGE_PACK_PRESETS.map((preset) => {
                      const active = isPresetActive(preset.pages);
                      return (
                        <button
                          key={preset.label}
                          type="button"
                          disabled={loading}
                          onClick={() => setSelectedPages([...preset.pages])}
                          className={`h-6 px-2 rounded border text-xs font-medium whitespace-nowrap shrink-0 transition cursor-pointer ${
                            active
                              ? 'border-[#103254] bg-[#103254] text-white'
                              : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-50'
                          }`}
                        >
                          {preset.label}
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  {PAGE_TEMPLATE_CATALOG.map((page) => {
                    const orderIdx = selectedPages.indexOf(page.id);
                    const checked = orderIdx !== -1;
                    return (
                      <button
                        key={page.id}
                        type="button"
                        disabled={loading}
                        onClick={() => togglePageTemplate(page.id)}
                        className={`p-2.5 rounded-lg border text-left flex items-start gap-2.5 transition cursor-pointer ${
                          checked
                            ? 'border-[#103254] bg-slate-50/90'
                            : 'border-slate-200 bg-white hover:border-slate-300 opacity-75'
                        }`}
                      >
                        <span
                          className={`mt-0.5 w-4 h-4 rounded flex items-center justify-center shrink-0 border transition ${
                            checked
                              ? 'bg-[#103254] border-[#103254] text-white'
                              : 'bg-white border-slate-300'
                          }`}
                        >
                          {checked && <Check className="w-3 h-3" />}
                        </span>
                        <div className="min-w-0 flex-1">
                          <div className="flex items-center justify-between gap-2">
                            <span className="text-xs font-semibold text-slate-900 truncate">
                              {page.label}
                            </span>
                            {checked && (
                              <span className="text-xs font-semibold text-slate-500 tabular-nums shrink-0">
                                P{orderIdx + 1}
                              </span>
                            )}
                          </div>
                          <p className="text-xs text-slate-500 leading-snug mt-0.5">
                            {page.shortDesc}
                          </p>
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>
            ) : (
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold text-slate-800">
                    Pages to Generate
                  </span>
                  <span className="text-xs text-slate-500 tabular-nums">
                    {geminiPageCount} US Letter (8.5×11″) operational forms
                  </span>
                </div>
                <div className="grid grid-cols-4 gap-2">
                  {[3, 4, 5, 6].map((count) => (
                    <button
                      key={count}
                      type="button"
                      disabled={loading}
                      onClick={() => setGeminiPageCount(count)}
                      className={`h-9 rounded-lg border text-xs font-semibold tabular-nums transition cursor-pointer ${
                        geminiPageCount === count
                          ? 'border-[#103254] bg-[#103254] text-white'
                          : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
                      }`}
                    >
                      {count} Pages
                    </button>
                  ))}
                </div>
                <div className="rounded-lg bg-slate-50 border border-slate-200 p-3 space-y-1">
                  {GEMINI_PAGE_BLUEPRINTS.slice(0, geminiPageCount).map(
                    (line) => (
                      <div
                        key={line}
                        className="text-xs text-slate-600 leading-snug"
                      >
                        {line}
                      </div>
                    ),
                  )}
                </div>
              </div>
            )}

            {/* Local Layout & Content Customization Panel */}
            {mode === 'local' && (
              <div className="rounded-lg border border-slate-200 bg-slate-50/70 p-3.5 space-y-3">
                <div className="flex items-center gap-2">
                  <SlidersHorizontal className="w-3.5 h-3.5 text-slate-600" />
                  <span className="text-xs font-semibold text-slate-800">
                    Layout &amp; Content Options
                  </span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div className="space-y-1">
                    <label
                      htmlFor="ff-gen-input-style"
                      className="block text-xs font-medium text-slate-600"
                    >
                      Input Field Style
                    </label>
                    <select
                      id="ff-gen-input-style"
                      disabled={loading}
                      value={inputStyleOverride}
                      onChange={(e) =>
                        setInputStyleOverride(
                          e.target.value as 'auto' | InputStyle,
                        )
                      }
                      className="w-full h-8 px-2.5 rounded-md border border-slate-300 bg-white text-xs text-slate-800 focus:outline-none focus:border-[#103254]"
                    >
                      <option value="auto">Auto (Match Aesthetic)</option>
                      <option value="underline">Underline</option>
                      <option value="shaded_box">Shaded Box</option>
                      <option value="bordered_cell">Bordered Cell</option>
                    </select>
                  </div>

                  <div className="space-y-1">
                    <label
                      htmlFor="ff-gen-header-style"
                      className="block text-xs font-medium text-slate-600"
                    >
                      Page Header Chrome
                    </label>
                    <select
                      id="ff-gen-header-style"
                      disabled={loading}
                      value={headerStyleOverride}
                      onChange={(e) =>
                        setHeaderStyleOverride(
                          e.target.value as 'varied' | PageHeaderStyle,
                        )
                      }
                      className="w-full h-8 px-2.5 rounded-md border border-slate-300 bg-white text-xs text-slate-800 focus:outline-none focus:border-[#103254]"
                    >
                      <option value="varied">Varied per Page (Default)</option>
                      <option value="logo_split_header">Logo Split Header</option>
                      <option value="photo_hero_split">Photo Hero Split</option>
                      <option value="dark_emblem_hero">Dark Emblem Hero</option>
                      <option value="compact_banner">Compact Banner</option>
                      <option value="ribbon_title_bar">Ribbon Title Bar</option>
                    </select>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 pt-0.5">
                  <label className="flex items-center gap-2 text-xs text-slate-700 cursor-pointer select-none">
                    <input
                      type="checkbox"
                      checked={includeTaxAndDeposit}
                      onChange={(e) =>
                        setIncludeTaxAndDeposit(e.target.checked)
                      }
                      className="rounded border-slate-300 text-[#103254] focus:ring-[#103254]"
                    />
                    <span>Include Tax &amp; Deposit</span>
                  </label>

                  <label className="flex items-center gap-2 text-xs text-slate-700 cursor-pointer select-none">
                    <input
                      type="checkbox"
                      checked={prefillSampleItems}
                      onChange={(e) => setPrefillSampleItems(e.target.checked)}
                      className="rounded border-slate-300 text-[#103254] focus:ring-[#103254]"
                    />
                    <span>Prefill Sample Line Items</span>
                  </label>

                  <label className="flex items-center gap-2 text-xs text-slate-700 cursor-pointer select-none">
                    <input
                      type="checkbox"
                      checked={includeDarkAccentPage}
                      onChange={(e) =>
                        setIncludeDarkAccentPage(e.target.checked)
                      }
                      className="rounded border-slate-300 text-[#103254] focus:ring-[#103254]"
                    />
                    <span>Dark Accent Loadout Page</span>
                  </label>
                </div>
              </div>
            )}

            {/* Error Feedback (with explicit local-engine action if Gemini is busy) */}
            {error && (
              <div className="rounded-lg bg-red-50 border border-red-200 px-3.5 py-3 space-y-2 text-xs text-red-800">
                <div className="flex items-start gap-2">
                  <AlertCircle className="w-4 h-4 shrink-0 text-red-600 mt-0.5" />
                  <span>{error}</span>
                </div>
                {mode === 'gemini' && (
                  <div className="pl-6">
                    <button
                      type="button"
                      onClick={() =>
                        runLocalGeneration(
                          PAGE_TEMPLATE_CATALOG.slice(0, geminiPageCount).map(
                            (p) => p.id,
                          ),
                        )
                      }
                      className="h-7 px-3 rounded-md bg-[#103254] hover:bg-[#0B243E] text-white text-xs font-semibold inline-flex items-center gap-1.5 whitespace-nowrap transition cursor-pointer"
                    >
                      <Zap className="w-3 h-3 text-[#F2A922]" />
                      Build Now with Instant Local Engine
                    </button>
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Sticky Footer Actions */}
          <div className="px-6 py-3.5 border-t border-slate-200 bg-slate-50/70 flex items-center justify-between gap-3 shrink-0">
            <span className="text-xs text-slate-500 hidden sm:inline">
              Includes auto-generated Etsy/Gumroad Marketplace Listing Kit
            </span>
            <div className="flex items-center gap-2.5 ml-auto">
              <button
                type="button"
                onClick={onClose}
                disabled={loading}
                className="h-9 px-4 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 text-xs font-medium text-slate-700 whitespace-nowrap shrink-0 transition disabled:opacity-50 cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={loading}
                className="h-9 px-5 rounded-lg bg-[#103254] hover:bg-[#0B243E] text-white text-xs font-semibold inline-flex items-center gap-2 whitespace-nowrap shrink-0 transition disabled:opacity-65 cursor-pointer tabular-nums"
              >
                {loading ? (
                  <>
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                    Generating {activePageCount}-Page Pack...
                  </>
                ) : mode === 'local' ? (
                  <>
                    <Zap className="w-3.5 h-3.5 text-[#F2A922]" />
                    Build {activePageCount}-Page Pack (Local)
                  </>
                ) : (
                  <>
                    <Sparkles className="w-3.5 h-3.5 text-[#F2A922]" />
                    Generate {activePageCount}-Page Pack (Gemini)
                  </>
                )}
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
}
