import { useRef, useState, type ChangeEvent } from 'react';
import {
  ArchiveRestore,
  Download,
  GripVertical,
  Image as ImageIcon,
  Moon,
  Plus,
  RotateCcw,
  Sun,
  Trash2,
  Upload,
} from 'lucide-react';
import { FORM_PACK_PRESETS, type FormPackThemePreset } from '../data/formPackPresets';
import { STARTER_PRESETS, type StarterPreset } from '../data/seedPacks';
import { downscaleImageToBlob } from '../lib/imageResize';
import { deleteImageBlob, storeImageBlob } from '../lib/storage/imageStore';
import { useResolvedImageUrl } from '../lib/storage/useResolvedImageUrl';
import {
  resolvePageTheme,
  type BrandTheme,
  type BrandThemePalette,
  type CornerAccent,
  type FormPack,
  type FormPage,
  type InputStyle,
  type PackBodyFont,
  type PackHeadingFont,
  type PageFooterStyle,
  type PageHeaderStyle,
  type ThemeMode,
} from '../types/formPack';

interface FormForgeSidebarProps {
  activePack: FormPack;
  activePage: FormPage;
  activePageIndex: number;
  onSelectStarterPreset: (preset: StarterPreset) => void;
  onOpenStarterModal: () => void;
  onSelectPage: (pageIndex: number) => void;
  onReorderPages: (fromIndex: number, toIndex: number) => void;
  onAddBlankPage: () => void;
  onUpdatePackTheme: (updater: (prev: BrandTheme) => BrandTheme) => void;
  onApplyPreset: (preset: FormPackThemePreset) => void;
  onUpdatePage: (updater: (prev: FormPage) => FormPage) => void;
  onSetPageMode: (mode: ThemeMode) => void;
  onSetPackMode: (mode: ThemeMode) => void;
  onResetSeeds: () => void;
  onExportBackup: () => void;
  onImportBackup: (file: File) => void | Promise<void>;
  onOpenRecovery: () => void;
}

const HEADER_STYLE_OPTIONS: Array<{ value: PageHeaderStyle; label: string }> = [
  { value: 'logo_split_header', label: 'Logo Split Header' },
  { value: 'photo_hero_split', label: 'Photo Hero Split' },
  { value: 'dark_emblem_hero', label: 'Dark Emblem Hero' },
  { value: 'compact_banner', label: 'Compact Banner' },
  { value: 'ribbon_title_bar', label: 'Ribbon Title Bar' },
];

const FOOTER_STYLE_OPTIONS: Array<{ value: PageFooterStyle; label: string }> = [
  { value: 'motif_divider', label: 'Motif Divider' },
  { value: 'diagonal_wave', label: 'Diagonal Wave' },
  { value: 'none', label: 'None' },
];

const HEADING_FONTS: PackHeadingFont[] = [
  'Montserrat',
  'Plus Jakarta Sans',
  'Cormorant Garamond',
  'Playfair Display',
];

const BODY_FONTS: PackBodyFont[] = ['Inter', 'DM Sans', 'Lato'];

export function FormForgeSidebar({
  activePack,
  activePage,
  activePageIndex,
  onSelectStarterPreset,
  onOpenStarterModal,
  onSelectPage,
  onReorderPages,
  onAddBlankPage,
  onUpdatePackTheme,
  onApplyPreset,
  onUpdatePage,
  onSetPageMode,
  onSetPackMode,
  onResetSeeds,
  onExportBackup,
  onImportBackup,
  onOpenRecovery,
}: FormForgeSidebarProps) {
  const [dragIndex, setDragIndex] = useState<number | null>(null);
  const [dragOverIndex, setDragOverIndex] = useState<number | null>(null);
  const [presetFilter, setPresetFilter] = useState<'all' | 'light' | 'dark'>('all');
  const [uploadError, setUploadError] = useState<string | null>(null);
  const logoInputRef = useRef<HTMLInputElement>(null);
  const heroInputRef = useRef<HTMLInputElement>(null);

  const effectiveTheme = resolvePageTheme(activePack.theme, activePage);
  const resolvedLogoUrl = useResolvedImageUrl(activePack.theme.logoDataUrl);
  const resolvedHeroUrl = useResolvedImageUrl(activePack.theme.heroPhotoDataUrl);

  const handleImageUpload = async (
    e: ChangeEvent<HTMLInputElement>,
    field: 'logoDataUrl' | 'heroPhotoDataUrl',
  ) => {
    setUploadError(null);
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      setUploadError('Please select a PNG, JPG, SVG, or WebP image.');
      return;
    }
    if (file.size > 8 * 1024 * 1024) {
      setUploadError('Image must be 8 MB or smaller.');
      return;
    }
    try {
      const blob = await downscaleImageToBlob(
        file,
        field === 'logoDataUrl'
          ? { maxWidth: 400, maxHeight: 400, mimeType: 'image/png' }
          : { maxWidth: 1400, maxHeight: 700, mimeType: 'image/jpeg', quality: 0.85 },
      );
      const imageRef = await storeImageBlob(blob);
      const previousRef = activePack.theme[field];
      onUpdatePackTheme((prev) => ({ ...prev, [field]: imageRef }));
      if (previousRef && previousRef !== imageRef) {
        void deleteImageBlob(previousRef);
      }
      if (field === 'heroPhotoDataUrl') {
        onUpdatePage((prev) => ({ ...prev, showHeroPhoto: true }));
      }
    } catch {
      setUploadError('Could not process the selected image.');
    }
  };

  const updateColor = (key: keyof BrandThemePalette, hex: string) => {
    if (activePage.themeOverrides?.palette?.[key]) {
      onUpdatePage((prev) => ({
        ...prev,
        themeOverrides: {
          ...prev.themeOverrides,
          palette: {
            ...prev.themeOverrides?.palette,
            [key]: hex,
          },
        },
      }));
    } else {
      onUpdatePackTheme((prev) => ({
        ...prev,
        palette: { ...prev.palette, [key]: hex },
      }));
    }
  };

  const colorPickers: Array<{ key: keyof BrandThemePalette; label: string }> = [
    { key: 'pageBg', label: 'Page Bg' },
    { key: 'cardBg', label: 'Card Bg' },
    { key: 'cardHeaderBg', label: 'Header Bar' },
    { key: 'accent', label: 'Accent' },
    { key: 'primaryText', label: 'Primary Text' },
    { key: 'mutedText', label: 'Muted Text' },
    { key: 'border', label: 'Borders' },
    { key: 'inputFill', label: 'Input Fill' },
  ];

  return (
    <aside className="w-full lg:w-[292px] xl:w-[304px] shrink-0 bg-white border-b lg:border-b-0 lg:border-r border-slate-200 flex flex-col lg:h-[calc(100vh-56px)] lg:overflow-y-auto">
      <div className="p-4 space-y-6 flex-1">
        {/* 1. Simple Starter Presets */}
        <section className="space-y-2">
          <div className="flex items-center justify-between gap-2">
            <h2 className="text-xs font-semibold text-slate-900">Starter Presets</h2>
            <button
              type="button"
              onClick={onOpenStarterModal}
              className="text-xs font-medium text-slate-600 hover:text-slate-900 underline cursor-pointer"
            >
              Browse
            </button>
          </div>

          <div className="grid grid-cols-2 gap-1.5">
            {STARTER_PRESETS.map((preset) => (
              <button
                key={preset.id}
                type="button"
                onClick={() => onSelectStarterPreset(preset)}
                className="px-2.5 py-2 border border-slate-200 bg-white hover:border-slate-900 hover:bg-slate-50 transition-colors text-left cursor-pointer"
              >
                <div className="flex items-center justify-between gap-1.5">
                  <span className="text-xs font-semibold text-slate-800 truncate">
                    {preset.shortLabel}
                  </span>
                  <span
                    className="w-2.5 h-2.5 shrink-0 border border-slate-200"
                    style={{ backgroundColor: preset.theme.palette.cardHeaderBg }}
                  />
                </div>
              </button>
            ))}
          </div>
        </section>

        {/* 2. Drag or Click Page Tabs + Blank Page */}
        <section className="pt-4 border-t border-slate-200 space-y-2">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-baseline gap-2 min-w-0">
              <h2 className="text-xs font-semibold text-slate-900">Pages (Drag or Click)</h2>
              <span className="text-xs text-slate-500 tabular-nums">
                {activePack.pages.length} sheets
              </span>
            </div>
            <button
              type="button"
              onClick={onAddBlankPage}
              className="inline-flex items-center gap-1 px-2 py-1 text-xs font-medium bg-slate-900 text-white hover:bg-slate-800 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Plus className="w-3 h-3" strokeWidth={2} />
              Blank Page
            </button>
          </div>

          <div className="divide-y divide-slate-100 border border-slate-200">
            {activePack.pages.map((page, idx) => {
              const isCurrent = idx === activePageIndex;
              const isDropTarget = dragOverIndex === idx && dragIndex !== idx;
              const pageTheme = resolvePageTheme(activePack.theme, page);

              return (
                <div
                  key={page.id}
                  draggable
                  onDragStart={() => setDragIndex(idx)}
                  onDragOver={(e) => {
                    e.preventDefault();
                    setDragOverIndex(idx);
                  }}
                  onDragLeave={() => setDragOverIndex(null)}
                  onDrop={() => {
                    if (dragIndex !== null && dragIndex !== idx) {
                      onReorderPages(dragIndex, idx);
                    }
                    setDragIndex(null);
                    setDragOverIndex(null);
                  }}
                  onDragEnd={() => {
                    setDragIndex(null);
                    setDragOverIndex(null);
                  }}
                  onClick={() => onSelectPage(idx)}
                  className={`flex items-center gap-2 px-2 py-2 text-xs transition-colors cursor-pointer select-none ${
                    isCurrent
                      ? 'bg-slate-900 text-white'
                      : 'bg-white text-slate-700 hover:bg-slate-50'
                  } ${isDropTarget ? 'ring-2 ring-inset ring-amber-500' : ''}`}
                >
                  <GripVertical
                    className={`w-3.5 h-3.5 shrink-0 cursor-grab ${
                      isCurrent ? 'text-slate-400' : 'text-slate-300'
                    }`}
                    strokeWidth={1.75}
                  />
                  <span className="font-mono text-xs tabular-nums opacity-70 shrink-0">
                    {String(idx + 1).padStart(2, '0')}
                  </span>
                  <span className="truncate flex-1 font-medium">{page.title}</span>
                  <span
                    className="w-2.5 h-2.5 border border-slate-400/50 shrink-0"
                    style={{ backgroundColor: pageTheme.palette.pageBg }}
                    title={`${pageTheme.mode} mode`}
                    aria-label={`${pageTheme.mode} mode`}
                  />
                </div>
              );
            })}
          </div>
        </section>

        {/* 3. Brand Identity Inputs & Image Uploaders */}
        <section className="pt-4 border-t border-slate-200 space-y-3">
          <h2 className="text-xs font-semibold text-slate-900">Brand Identity</h2>

          <div className="space-y-2">
            <label className="block space-y-1">
              <span className="text-xs text-slate-500">Company Name</span>
              <input
                type="text"
                value={activePack.theme.companyName}
                onChange={(e) =>
                  onUpdatePackTheme((prev) => ({
                    ...prev,
                    companyName: e.target.value,
                  }))
                }
                className="w-full px-2.5 py-1.5 text-xs bg-white border border-slate-200 text-slate-900 focus:outline-none focus:border-slate-900"
              />
            </label>

            <label className="block space-y-1">
              <span className="text-xs text-slate-500">Tagline</span>
              <input
                type="text"
                value={activePack.theme.tagline}
                onChange={(e) =>
                  onUpdatePackTheme((prev) => ({
                    ...prev,
                    tagline: e.target.value,
                  }))
                }
                className="w-full px-2.5 py-1.5 text-xs bg-white border border-slate-200 text-slate-900 focus:outline-none focus:border-slate-900"
              />
            </label>

            <label className="block space-y-1">
              <span className="text-xs text-slate-500">Contact Line</span>
              <input
                type="text"
                value={activePack.theme.contactLine}
                onChange={(e) =>
                  onUpdatePackTheme((prev) => ({
                    ...prev,
                    contactLine: e.target.value,
                  }))
                }
                className="w-full px-2.5 py-1.5 text-xs bg-white border border-slate-200 text-slate-900 focus:outline-none focus:border-slate-900"
              />
            </label>
          </div>

          {/* Logo & Hero Photo Base64 Uploaders */}
          <div className="grid grid-cols-2 gap-2 pt-1">
            {/* Company Logo Uploader */}
            <div className="space-y-1">
              <span className="block text-xs text-slate-500">Company Logo</span>
              <input
                ref={logoInputRef}
                type="file"
                accept="image/*"
                onChange={(e) => handleImageUpload(e, 'logoDataUrl')}
                className="hidden"
              />
              {activePack.theme.logoDataUrl ? (
                <div className="border border-slate-200 p-1.5 bg-slate-50 flex items-center justify-between gap-1.5">
                  <img
                    src={resolvedLogoUrl ?? activePack.theme.logoDataUrl}
                    alt="Uploaded logo"
                    className="w-7 h-7 object-contain bg-white border border-slate-200"
                  />
                  <button
                    type="button"
                    onClick={() => {
                      void deleteImageBlob(activePack.theme.logoDataUrl);
                      onUpdatePackTheme((prev) => ({
                        ...prev,
                        logoDataUrl: undefined,
                      }));
                    }}
                    aria-label="Remove logo"
                    className="p-1 text-red-700 hover:bg-red-50 cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" strokeWidth={1.6} />
                  </button>
                </div>
              ) : (
                <button
                  type="button"
                  onClick={() => logoInputRef.current?.click()}
                  className="w-full py-2 px-2 border border-dashed border-slate-300 text-xs text-slate-600 hover:border-slate-900 hover:text-slate-900 flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
                >
                  <Upload className="w-3 h-3" strokeWidth={1.75} />
                  Upload Logo
                </button>
              )}
            </div>

            {/* Hero Banner Photo Uploader */}
            <div className="space-y-1">
              <span className="block text-xs text-slate-500">Hero Banner</span>
              <input
                ref={heroInputRef}
                type="file"
                accept="image/*"
                onChange={(e) => handleImageUpload(e, 'heroPhotoDataUrl')}
                className="hidden"
              />
              {activePack.theme.heroPhotoDataUrl ? (
                <div className="border border-slate-200 p-1.5 bg-slate-50 flex items-center justify-between gap-1.5">
                  <img
                    src={resolvedHeroUrl ?? activePack.theme.heroPhotoDataUrl}
                    alt="Uploaded hero banner"
                    className="w-10 h-7 object-cover border border-slate-200"
                  />
                  <button
                    type="button"
                    onClick={() => {
                      void deleteImageBlob(activePack.theme.heroPhotoDataUrl);
                      onUpdatePackTheme((prev) => ({
                        ...prev,
                        heroPhotoDataUrl: undefined,
                      }));
                    }}
                    aria-label="Remove hero banner"
                    className="p-1 text-red-700 hover:bg-red-50 cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" strokeWidth={1.6} />
                  </button>
                </div>
              ) : (
                <button
                  type="button"
                  onClick={() => heroInputRef.current?.click()}
                  className="w-full py-2 px-2 border border-dashed border-slate-300 text-xs text-slate-600 hover:border-slate-900 hover:text-slate-900 flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
                >
                  <ImageIcon className="w-3 h-3" strokeWidth={1.75} />
                  Upload Photo
                </button>
              )}
            </div>
          </div>

          {uploadError && <p className="text-xs text-red-700">{uploadError}</p>}
        </section>

        {/* 3. Curated Theme Presets */}
        <section className="pt-4 border-t border-slate-200 space-y-2">
          <div className="flex items-center justify-between gap-2">
            <h2 className="text-xs font-semibold text-slate-900">Color Schemes</h2>
            <div className="inline-flex border border-slate-200 p-0.5 bg-slate-100">
              {(['all', 'light', 'dark'] as const).map((tab) => (
                <button
                  key={tab}
                  type="button"
                  onClick={() => setPresetFilter(tab)}
                  className={`px-1.5 py-0.5 text-xs capitalize transition-colors cursor-pointer ${
                    presetFilter === tab
                      ? 'bg-slate-900 text-white font-medium'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  {tab}
                </button>
              ))}
            </div>
          </div>
          <div className="space-y-1.5 max-h-72 overflow-y-auto pr-0.5">
            {FORM_PACK_PRESETS.filter((p) => presetFilter === 'all' || p.mode === presetFilter).map(
              (preset) => {
                const isActive =
                  effectiveTheme.mode === preset.mode &&
                  effectiveTheme.palette.pageBg.toLowerCase() ===
                    preset.palette.pageBg.toLowerCase() &&
                  effectiveTheme.palette.cardHeaderBg.toLowerCase() ===
                    preset.palette.cardHeaderBg.toLowerCase();
                return (
                  <button
                    key={preset.id}
                    type="button"
                    onClick={() => onApplyPreset(preset)}
                    className={`w-full flex items-center justify-between gap-2 px-2.5 py-2 border transition-colors text-left cursor-pointer ${
                      isActive
                        ? 'border-slate-900 bg-slate-50 ring-1 ring-slate-900'
                        : 'border-slate-200 bg-white hover:border-slate-900'
                    }`}
                  >
                    <div className="min-w-0">
                      <span className="block text-xs font-medium text-slate-900 truncate">
                        {preset.name}
                      </span>
                      <span className="block text-xs text-slate-500 truncate">
                        {preset.mode === 'dark' ? 'Dark' : 'Light'} · {preset.headingFont}
                      </span>
                    </div>
                    <span className="flex items-center border border-slate-200 shrink-0">
                      <span
                        className="w-3 h-3"
                        style={{ backgroundColor: preset.palette.pageBg }}
                      />
                      <span
                        className="w-3 h-3"
                        style={{ backgroundColor: preset.palette.cardBg }}
                      />
                      <span
                        className="w-3 h-3"
                        style={{ backgroundColor: preset.palette.cardHeaderBg }}
                      />
                      <span
                        className="w-3 h-3"
                        style={{ backgroundColor: preset.palette.accent }}
                      />
                    </span>
                  </button>
                );
              },
            )}
          </div>
        </section>

        {/* 5. Page Layout, Mode, Input Style, Header & Corner Toggles */}
        <section className="pt-4 border-t border-slate-200 space-y-3">
          <div className="flex items-center justify-between gap-2">
            <h2 className="text-xs font-semibold text-slate-900">Page &amp; Surface Controls</h2>
            {activePage.themeOverrides && (
              <button
                type="button"
                onClick={() => onUpdatePage((prev) => ({ ...prev, themeOverrides: undefined }))}
                className="text-[11px] font-medium text-amber-700 hover:text-amber-900 underline cursor-pointer"
                title="Clear per-page theme overrides and inherit the pack theme"
              >
                Reset page override
              </button>
            )}
          </div>

          {/* Light / Dark Mode (Current Page or All Pages) */}
          <div className="space-y-1.5">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-1.5">
                <span className="text-xs text-slate-500">Form Mode</span>
                <span className="px-1.5 py-0.5 text-[10px] font-medium bg-slate-100 text-slate-500 border border-slate-200">
                  This page
                </span>
              </div>
              {activePack.pages.length > 1 && (
                <button
                  type="button"
                  onClick={() => onSetPackMode(effectiveTheme.mode)}
                  className="text-xs text-slate-600 hover:text-slate-900 underline cursor-pointer"
                >
                  Apply to all {activePack.pages.length}
                </button>
              )}
            </div>
            <div className="grid grid-cols-2 border border-slate-200 p-0.5 bg-slate-100">
              {(['light', 'dark'] as const).map((mode) => (
                <button
                  key={mode}
                  type="button"
                  onClick={() => onSetPageMode(mode)}
                  className={`py-1.5 text-xs font-medium capitalize transition-colors cursor-pointer flex items-center justify-center gap-1.5 ${
                    effectiveTheme.mode === mode
                      ? 'bg-slate-900 text-white'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  {mode === 'light' ? (
                    <Sun className="w-3.5 h-3.5" aria-hidden="true" />
                  ) : (
                    <Moon className="w-3.5 h-3.5" aria-hidden="true" />
                  )}
                  {mode}
                </button>
              ))}
            </div>
          </div>

          {/* Header & Footer Style (Current Page) */}
          <div className="space-y-1">
            <div className="flex items-center gap-1.5">
              <span className="text-xs text-slate-500">Header &amp; Footer</span>
              <span className="px-1.5 py-0.5 text-[10px] font-medium bg-slate-100 text-slate-500 border border-slate-200">
                This page
              </span>
            </div>
            <div className="grid grid-cols-2 gap-2">
              <label className="block space-y-1">
                <span className="sr-only">Header Style</span>
                <select
                  aria-label="Header Style"
                  value={activePage.headerStyle}
                  onChange={(e) =>
                    onUpdatePage((prev) => ({
                      ...prev,
                      headerStyle: e.target.value as PageHeaderStyle,
                    }))
                  }
                  className="w-full px-2 py-1.5 text-xs bg-white border border-slate-200 text-slate-900 focus:outline-none focus:border-slate-900 cursor-pointer"
                >
                  {HEADER_STYLE_OPTIONS.map((opt) => (
                    <option key={opt.value} value={opt.value}>
                      {opt.label}
                    </option>
                  ))}
                </select>
              </label>
              <label className="block space-y-1">
                <span className="sr-only">Footer Style</span>
                <select
                  aria-label="Footer Style"
                  value={activePage.footerStyle}
                  onChange={(e) =>
                    onUpdatePage((prev) => ({
                      ...prev,
                      footerStyle: e.target.value as PageFooterStyle,
                    }))
                  }
                  className="w-full px-2 py-1.5 text-xs bg-white border border-slate-200 text-slate-900 focus:outline-none focus:border-slate-900 cursor-pointer"
                >
                  {FOOTER_STYLE_OPTIONS.map((opt) => (
                    <option key={opt.value} value={opt.value}>
                      {opt.label}
                    </option>
                  ))}
                </select>
              </label>
            </div>
          </div>

          {/* Input Style */}
          <div className="space-y-1">
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs text-slate-500">Input Style</span>
              <span className="text-[10px] text-slate-400">All pages</span>
            </div>
            <div className="grid grid-cols-3 border border-slate-200 p-0.5 bg-slate-100">
              {(
                [
                  ['underline', 'Underline'],
                  ['shaded_box', 'Shaded'],
                  ['bordered_cell', 'Bordered'],
                ] as Array<[InputStyle, string]>
              ).map(([val, lbl]) => (
                <button
                  key={val}
                  type="button"
                  onClick={() => onUpdatePackTheme((prev) => ({ ...prev, inputStyle: val }))}
                  className={`py-1.5 text-xs font-medium transition-colors cursor-pointer ${
                    effectiveTheme.inputStyle === val
                      ? 'bg-slate-900 text-white'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  {lbl}
                </button>
              ))}
            </div>
          </div>

          {/* Corner Radius */}
          {(
            [
              ['blockRadius', 'Block Corner Radius', 5],
              ['inputRadius', 'Input Corner Radius', 3],
            ] as Array<['blockRadius' | 'inputRadius', string, number]>
          ).map(([key, label, fallback]) => {
            const value = effectiveTheme[key] ?? fallback;
            const disabled = key === 'inputRadius' && effectiveTheme.inputStyle === 'underline';
            return (
              <div key={key} className="space-y-1">
                <div className="flex items-center justify-between">
                  <label htmlFor={`radius-${key}`} className="block text-xs text-slate-500">
                    {label}
                  </label>
                  <span className="text-xs tabular-nums text-slate-700">{value}px</span>
                </div>
                <input
                  id={`radius-${key}`}
                  type="range"
                  min={0}
                  max={24}
                  step={1}
                  value={value}
                  disabled={disabled}
                  onChange={(e) =>
                    onUpdatePackTheme((prev) => ({
                      ...prev,
                      [key]: Number(e.target.value),
                    }))
                  }
                  className="w-full accent-slate-900 disabled:opacity-40 cursor-pointer"
                />
                <div className="flex gap-1">
                  {[0, 4, 8, 14].map((px) => (
                    <button
                      key={px}
                      type="button"
                      disabled={disabled}
                      onClick={() => onUpdatePackTheme((prev) => ({ ...prev, [key]: px }))}
                      className={`flex-1 py-1 text-xs border transition-colors cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed ${
                        value === px
                          ? 'bg-slate-900 text-white border-slate-900'
                          : 'bg-white text-slate-600 border-slate-200 hover:text-slate-900'
                      }`}
                    >
                      {px === 0 ? 'None' : px}
                    </button>
                  ))}
                </div>
                {disabled && (
                  <p className="text-xs text-slate-400">Not used by the Underline input style.</p>
                )}
              </div>
            );
          })}

          {/* Corner Accent */}
          <div className="space-y-1">
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs text-slate-500">Corner Accent</span>
              <span className="text-[10px] text-slate-400">All pages</span>
            </div>
            <div className="grid grid-cols-3 border border-slate-200 p-0.5 bg-slate-100">
              {(
                [
                  ['none', 'None'],
                  ['diagonal_ribbons', 'Ribbons'],
                  ['bottom_bar', 'Bottom Bar'],
                ] as Array<[CornerAccent, string]>
              ).map(([val, lbl]) => (
                <button
                  key={val}
                  type="button"
                  onClick={() => onUpdatePackTheme((prev) => ({ ...prev, cornerAccent: val }))}
                  className={`py-1.5 text-xs font-medium transition-colors cursor-pointer ${
                    effectiveTheme.cornerAccent === val
                      ? 'bg-slate-900 text-white'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  {lbl}
                </button>
              ))}
            </div>
          </div>

          {/* Typography Pair */}
          <div className="grid grid-cols-2 gap-2">
            <label className="block space-y-1">
              <span className="block text-xs text-slate-500">Heading Font</span>
              <select
                value={activePack.theme.headingFont}
                onChange={(e) =>
                  onUpdatePackTheme((prev) => ({
                    ...prev,
                    headingFont: e.target.value as PackHeadingFont,
                  }))
                }
                style={{ fontFamily: `"${activePack.theme.headingFont}", sans-serif` }}
                className="w-full px-2 py-1.5 text-xs bg-white border border-slate-200 text-slate-900 cursor-pointer"
              >
                {HEADING_FONTS.map((f) => (
                  <option key={f} value={f} style={{ fontFamily: `"${f}", sans-serif` }}>
                    {f}
                  </option>
                ))}
              </select>
            </label>
            <label className="block space-y-1">
              <span className="block text-xs text-slate-500">Body Font</span>
              <select
                value={activePack.theme.bodyFont}
                onChange={(e) =>
                  onUpdatePackTheme((prev) => ({
                    ...prev,
                    bodyFont: e.target.value as PackBodyFont,
                  }))
                }
                style={{ fontFamily: `"${activePack.theme.bodyFont}", sans-serif` }}
                className="w-full px-2 py-1.5 text-xs bg-white border border-slate-200 text-slate-900 cursor-pointer"
              >
                {BODY_FONTS.map((f) => (
                  <option key={f} value={f} style={{ fontFamily: `"${f}", sans-serif` }}>
                    {f}
                  </option>
                ))}
              </select>
            </label>
          </div>
        </section>

        {/* 6. Individual Color Pickers */}
        <section className="pt-4 border-t border-slate-200 space-y-2.5">
          <h2 className="text-xs font-semibold text-slate-900">Palette Colors</h2>
          <div className="grid grid-cols-2 gap-2">
            {colorPickers.map((item) => {
              const hex = effectiveTheme.palette[item.key];
              return (
                <label key={item.key} className="block space-y-1 cursor-pointer">
                  <span className="block text-[10.5px] text-slate-500">{item.label}</span>
                  <div className="flex items-center gap-1.5 px-1.5 py-1 border border-slate-200 bg-white">
                    <input
                      type="color"
                      value={hex}
                      onChange={(e) => updateColor(item.key, e.target.value)}
                      className="w-4 h-4 p-0 border-0 bg-transparent cursor-pointer shrink-0"
                    />
                    <span className="text-[10.5px] font-mono tabular-nums text-slate-700 uppercase">
                      {hex}
                    </span>
                  </div>
                </label>
              );
            })}
          </div>
        </section>
      </div>

      {/* Backup & Reset Footer */}
      <div className="p-3 border-t border-slate-200 space-y-1">
        <div className="grid grid-cols-2 gap-2">
          <button
            type="button"
            onClick={onExportBackup}
            className="inline-flex items-center justify-center gap-1.5 py-1.5 text-xs border border-slate-200 text-slate-700 hover:bg-slate-50 transition-colors cursor-pointer"
          >
            <Download className="w-3.5 h-3.5" strokeWidth={1.6} />
            Export Backup
          </button>
          <label className="inline-flex items-center justify-center gap-1.5 py-1.5 text-xs border border-slate-200 text-slate-700 hover:bg-slate-50 transition-colors cursor-pointer focus-within:ring-2 focus-within:ring-slate-400">
            <Upload className="w-3.5 h-3.5" strokeWidth={1.6} />
            Import Backup
            <input
              type="file"
              accept="application/json,.json"
              className="sr-only"
              onChange={(e) => {
                const file = e.target.files?.[0];
                e.target.value = '';
                if (file) void onImportBackup(file);
              }}
            />
          </label>
        </div>
        <div className="grid grid-cols-2 gap-2 pt-0.5">
          <button
            type="button"
            onClick={onOpenRecovery}
            className="inline-flex items-center justify-center gap-1.5 py-1.5 text-xs text-slate-500 hover:text-slate-900 transition-colors cursor-pointer"
          >
            <ArchiveRestore className="w-3.5 h-3.5" strokeWidth={1.6} />
            Recovery
          </button>
          <button
            type="button"
            onClick={onResetSeeds}
            className="inline-flex items-center justify-center gap-1.5 py-1.5 text-xs text-slate-500 hover:text-slate-900 transition-colors cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" strokeWidth={1.6} />
            Reset Form
          </button>
        </div>
      </div>
    </aside>
  );
}
