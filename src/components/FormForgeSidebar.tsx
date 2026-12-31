import { useRef, useState, type ChangeEvent } from 'react';
import {
  AlertTriangle,
  ArchiveRestore,
  Check,
  Copy,
  Download,
  FileText,
  GripVertical,
  Image as ImageIcon,
  Moon,
  Palette,
  Plus,
  RefreshCw,
  RotateCcw,
  Sun,
  Trash2,
  Upload,
} from 'lucide-react';
import { FORM_PACK_PRESETS, type FormPackThemePreset } from '../data/formPackPresets';
import { STARTER_PRESETS, type StarterPreset } from '../data/seedPacks';
import { contrastRatio, WCAG_AA_NORMAL_TEXT } from '../lib/contrast';
import { downscaleImageToBlob } from '../lib/imageResize';
import { deleteImageBlob, storeImageBlob } from '../lib/storage/imageStore';
import { useResolvedImageUrl } from '../lib/storage/useResolvedImageUrl';
import { CompactAccordion } from './CompactAccordion';
import { FooterStylePicker, HeaderStylePicker } from './HeaderFooterPicker';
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
  packs: FormPack[];
  activePack: FormPack;
  activePage: FormPage;
  activePageIndex: number;
  onSelectPack: (packId: string) => void;
  onRenamePack: (packId: string, name: string) => void;
  onDuplicatePack: (packId: string) => void;
  onDeletePack: (packId: string) => void;
  onSelectStarterPreset: (preset: StarterPreset) => void;
  onOpenStarterModal: () => void;
  onSelectPage: (pageIndex: number) => void;
  onReorderPages: (fromIndex: number, toIndex: number) => void;
  onAddBlankPage: () => void;
  onDuplicatePageAt: (pageIndex: number) => void;
  onDeletePageAt: (pageIndex: number) => void;
  onUpdatePackTheme: (updater: (prev: BrandTheme) => BrandTheme) => void;
  onApplyPreset: (preset: FormPackThemePreset) => void;
  onUpdatePage: (updater: (prev: FormPage) => FormPage) => void;
  onSetPageMode: (mode: ThemeMode) => void;
  onSetPackMode: (mode: ThemeMode) => void;
  onApplyHeaderStyleAll: (style: PageHeaderStyle) => void;
  onApplyFooterStyleAll: (style: PageFooterStyle) => void;
  onResetSeeds: () => void;
  onExportBackup: () => void;
  onImportBackup: (file: File) => void | Promise<void>;
  onOpenRecovery: () => void;
}

type SidebarTab = 'setup' | 'design';

const HEADING_FONTS: PackHeadingFont[] = [
  'Montserrat',
  'Plus Jakarta Sans',
  'Cormorant Garamond',
  'Playfair Display',
];

const BODY_FONTS: PackBodyFont[] = ['Inter', 'DM Sans', 'Lato'];

const QUICK_ACCENT_SWATCHES: ReadonlyArray<{ label: string; hex: string }> = [
  { label: 'Navy', hex: '#103254' },
  { label: 'Teal', hex: '#0D9488' },
  { label: 'Emerald', hex: '#047857' },
  { label: 'Crimson', hex: '#B91C1C' },
  { label: 'Gold', hex: '#C88A2B' },
  { label: 'Violet', hex: '#6D28D9' },
  { label: 'Rose', hex: '#BE185D' },
  { label: 'Slate', hex: '#334155' },
];

const COLOR_PICKERS: Array<{ key: keyof BrandThemePalette; label: string }> = [
  { key: 'pageBg', label: 'Page Bg' },
  { key: 'cardBg', label: 'Card Bg' },
  { key: 'cardHeaderBg', label: 'Header Bar' },
  { key: 'cardHeaderText', label: 'Header Text' },
  { key: 'accent', label: 'Accent' },
  { key: 'primaryText', label: 'Primary Text' },
  { key: 'mutedText', label: 'Muted Text' },
  { key: 'border', label: 'Borders' },
  { key: 'inputFill', label: 'Input Fill' },
];

function normalizeHex(raw: string): string | null {
  const cleaned = raw.trim().replace(/^#/, '');
  if (/^[0-9a-fA-F]{6}$/.test(cleaned)) return `#${cleaned.toUpperCase()}`;
  if (/^[0-9a-fA-F]{3}$/.test(cleaned)) {
    const expanded = cleaned
      .split('')
      .map((c) => c + c)
      .join('');
    return `#${expanded.toUpperCase()}`;
  }
  return null;
}

function HexColorField({
  label,
  value,
  onChange,
}: {
  label: string;
  value: string;
  onChange: (hex: string) => void;
}) {
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState(value);
  const displayValue = editing ? draft : value.toUpperCase();

  return (
    <div className="space-y-1">
      <span className="block text-[10.5px] text-slate-500">{label}</span>
      <div className="flex items-center gap-1.5 px-1.5 py-1 border border-slate-200 bg-white focus-within:border-slate-900">
        <input
          type="color"
          aria-label={`${label} color picker`}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          className="w-4 h-4 p-0 border-0 bg-transparent cursor-pointer shrink-0"
        />
        <input
          type="text"
          aria-label={`${label} hex value`}
          value={displayValue}
          onFocus={() => {
            setDraft(value.toUpperCase());
            setEditing(true);
          }}
          onChange={(e) => {
            const next = e.target.value;
            setDraft(next);
            const cleaned = next.trim().replace(/^#/, '');
            if (/^[0-9a-fA-F]{6}$/.test(cleaned)) {
              onChange(`#${cleaned.toUpperCase()}`);
            }
          }}
          onBlur={() => {
            const normalized = normalizeHex(draft);
            if (normalized) onChange(normalized);
            setEditing(false);
          }}
          onKeyDown={(e) => {
            if (e.key === 'Enter') {
              const normalized = normalizeHex(draft);
              if (normalized) onChange(normalized);
              setEditing(false);
              e.currentTarget.blur();
            } else if (e.key === 'Escape') {
              setEditing(false);
              e.currentTarget.blur();
            }
          }}
          spellCheck={false}
          maxLength={7}
          className="w-full min-w-0 text-[10.5px] font-mono tabular-nums text-slate-700 uppercase bg-transparent focus:outline-none"
        />
      </div>
    </div>
  );
}

export function FormForgeSidebar({
  packs,
  activePack,
  activePage,
  activePageIndex,
  onSelectPack,
  onRenamePack,
  onDuplicatePack,
  onDeletePack,
  onSelectStarterPreset,
  onOpenStarterModal,
  onSelectPage,
  onReorderPages,
  onAddBlankPage,
  onDuplicatePageAt,
  onDeletePageAt,
  onUpdatePackTheme,
  onApplyPreset,
  onUpdatePage,
  onSetPageMode,
  onSetPackMode,
  onApplyHeaderStyleAll,
  onApplyFooterStyleAll,
  onResetSeeds,
  onExportBackup,
  onImportBackup,
  onOpenRecovery,
}: FormForgeSidebarProps) {
  const [activeTab, setActiveTab] = useState<SidebarTab>('setup');
  const [dragIndex, setDragIndex] = useState<number | null>(null);
  const [dragOverIndex, setDragOverIndex] = useState<number | null>(null);
  const [presetFilter, setPresetFilter] = useState<'all' | 'light' | 'dark'>('all');
  const [uploadError, setUploadError] = useState<string | null>(null);
  const [uploadingField, setUploadingField] = useState<'logoDataUrl' | 'heroPhotoDataUrl' | null>(
    null,
  );
  const [dragOverUpload, setDragOverUpload] = useState<'logoDataUrl' | 'heroPhotoDataUrl' | null>(
    null,
  );
  const [confirmingReset, setConfirmingReset] = useState(false);
  const logoInputRef = useRef<HTMLInputElement>(null);
  const heroInputRef = useRef<HTMLInputElement>(null);

  const effectiveTheme = resolvePageTheme(activePack.theme, activePage);
  const resolvedLogoUrl = useResolvedImageUrl(activePack.theme.logoDataUrl);
  const resolvedHeroUrl = useResolvedImageUrl(activePack.theme.heroPhotoDataUrl);

  const bodyContrast = contrastRatio(
    effectiveTheme.palette.primaryText,
    effectiveTheme.palette.cardBg,
  );
  const headerContrast = contrastRatio(
    effectiveTheme.palette.cardHeaderText,
    effectiveTheme.palette.cardHeaderBg,
  );
  const lowestContrast =
    bodyContrast !== null && headerContrast !== null
      ? Math.min(bodyContrast, headerContrast)
      : (bodyContrast ?? headerContrast);
  const contrastPasses = lowestContrast === null || lowestContrast >= WCAG_AA_NORMAL_TEXT;

  const lightPresetCount = FORM_PACK_PRESETS.filter((p) => p.mode === 'light').length;
  const darkPresetCount = FORM_PACK_PRESETS.filter((p) => p.mode === 'dark').length;

  const processImageFile = async (
    file: File | undefined,
    field: 'logoDataUrl' | 'heroPhotoDataUrl',
  ) => {
    setUploadError(null);
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      setUploadError('Please select a PNG, JPG, SVG, or WebP image.');
      return;
    }
    if (file.size > 8 * 1024 * 1024) {
      setUploadError('Image must be 8 MB or smaller.');
      return;
    }
    setUploadingField(field);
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
        onUpdatePage((prev) => ({
          ...prev,
          showHeroPhoto: true,
          headerStyle:
            prev.headerStyle === 'dark_emblem_hero' ? 'dark_emblem_hero' : 'photo_hero_split',
        }));
      }
    } catch {
      setUploadError('Could not process the selected image.');
    } finally {
      setUploadingField(null);
    }
  };

  const handleImageUpload = async (
    e: ChangeEvent<HTMLInputElement>,
    field: 'logoDataUrl' | 'heroPhotoDataUrl',
  ) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    await processImageFile(file, field);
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

  const handleAutoFixContrast = () => {
    const pickBestText = (bgHex: string) => {
      const darkRatio = contrastRatio('#0F172A', bgHex) ?? 0;
      const lightRatio = contrastRatio('#FFFFFF', bgHex) ?? 0;
      return lightRatio >= darkRatio ? '#FFFFFF' : '#0F172A';
    };
    if (headerContrast !== null && headerContrast < WCAG_AA_NORMAL_TEXT) {
      updateColor('cardHeaderText', pickBestText(effectiveTheme.palette.cardHeaderBg));
    }
    if (bodyContrast !== null && bodyContrast < WCAG_AA_NORMAL_TEXT) {
      updateColor('primaryText', pickBestText(effectiveTheme.palette.cardBg));
    }
  };

  return (
    <aside className="w-full lg:w-[252px] xl:w-[268px] shrink-0 bg-white lg:border-r border-slate-200 flex flex-col h-full">
      {/* Sticky Top Mode Switcher */}
      <div
        role="tablist"
        aria-label="Sidebar sections"
        className="shrink-0 grid grid-cols-2 border-b border-slate-200 bg-slate-50"
      >
        <button
          type="button"
          role="tab"
          aria-selected={activeTab === 'setup'}
          onClick={() => setActiveTab('setup')}
          className={`flex items-center justify-center gap-1.5 py-1.5 text-[11px] font-semibold transition-colors cursor-pointer border-b-2 ${
            activeTab === 'setup'
              ? 'border-slate-900 bg-white text-slate-900'
              : 'border-transparent text-slate-500 hover:text-slate-800'
          }`}
        >
          <FileText className="w-3.5 h-3.5" strokeWidth={1.75} aria-hidden="true" />
          Setup
          <span className="px-1 py-0.25 text-[10px] font-mono tabular-nums bg-slate-100 text-slate-600 rounded border border-slate-200">
            {activePack.pages.length}
          </span>
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={activeTab === 'design'}
          onClick={() => setActiveTab('design')}
          className={`flex items-center justify-center gap-1.5 py-1.5 text-[11px] font-semibold transition-colors cursor-pointer border-b-2 ${
            activeTab === 'design'
              ? 'border-slate-900 bg-white text-slate-900'
              : 'border-transparent text-slate-500 hover:text-slate-800'
          }`}
        >
          <Palette className="w-3.5 h-3.5" strokeWidth={1.75} aria-hidden="true" />
          Design
          <span
            className="w-2.5 h-2.5 rounded-[2px] border border-slate-300 shrink-0"
            style={{ backgroundColor: effectiveTheme.palette.cardHeaderBg }}
            aria-hidden="true"
          />
        </button>
      </div>

      {/* Scrollable Tab Body */}
      <div className="flex-1 overflow-y-auto px-2.5 py-1">
        {activeTab === 'setup' ? (
          <>
            {/* 0. My Form Packs (Multi-Pack Workspace Switcher) */}
            <CompactAccordion
              title="My Packs"
              badge={`${packs.length}`}
              defaultOpen
              action={
                <button
                  type="button"
                  onClick={onOpenStarterModal}
                  className="inline-flex items-center gap-1 px-1.5 py-0.5 text-[10.5px] font-medium rounded border border-slate-200 bg-white text-slate-800 hover:border-slate-900 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <Plus className="w-3 h-3" strokeWidth={2} />
                  New Pack
                </button>
              }
            >
              <div className="divide-y divide-slate-100 border border-slate-200 max-h-40 overflow-y-auto">
                {packs.map((pack) => {
                  const isCurrent = pack.id === activePack.id;
                  const canDelete = packs.length > 1;
                  return (
                    <div
                      key={pack.id}
                      role="button"
                      tabIndex={0}
                      onClick={() => onSelectPack(pack.id)}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter' || e.key === ' ') {
                          e.preventDefault();
                          onSelectPack(pack.id);
                        }
                      }}
                      className={`group flex items-center gap-1.5 px-2 py-1.5 text-xs transition-colors cursor-pointer ${
                        isCurrent
                          ? 'bg-slate-900 text-white'
                          : 'bg-white text-slate-700 hover:bg-slate-50'
                      }`}
                    >
                      <span
                        className="w-2.5 h-2.5 shrink-0 border border-white/30"
                        style={{ backgroundColor: pack.theme.palette.cardHeaderBg }}
                        aria-hidden="true"
                      />
                      {isCurrent ? (
                        <input
                          type="text"
                          value={pack.name}
                          aria-label="Active pack name"
                          onClick={(e) => e.stopPropagation()}
                          onChange={(e) => onRenamePack(pack.id, e.target.value)}
                          className="flex-1 min-w-0 bg-transparent text-xs font-medium text-white focus:outline-none focus:bg-white/15 px-1 -mx-1"
                        />
                      ) : (
                        <span className="flex-1 min-w-0 truncate">{pack.name}</span>
                      )}
                      <span
                        className={`text-[10px] font-mono tabular-nums shrink-0 ${
                          isCurrent ? 'text-slate-300' : 'text-slate-400'
                        }`}
                      >
                        {pack.pages.length}p
                      </span>
                      <div
                        className={`flex items-center gap-0.5 shrink-0 ${
                          isCurrent ? 'opacity-100' : 'opacity-0 group-hover:opacity-100'
                        } transition-opacity`}
                      >
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            onDuplicatePack(pack.id);
                          }}
                          title="Duplicate pack"
                          aria-label={`Duplicate ${pack.name}`}
                          className={`p-0.5 cursor-pointer ${
                            isCurrent
                              ? 'text-slate-300 hover:text-white'
                              : 'text-slate-400 hover:text-slate-900'
                          }`}
                        >
                          <Copy className="w-3 h-3" strokeWidth={1.75} />
                        </button>
                        {canDelete && (
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              onDeletePack(pack.id);
                            }}
                            title="Delete pack"
                            aria-label={`Delete ${pack.name}`}
                            className={`p-0.5 cursor-pointer ${
                              isCurrent
                                ? 'text-slate-300 hover:text-red-300'
                                : 'text-slate-400 hover:text-red-700'
                            }`}
                          >
                            <Trash2 className="w-3 h-3" strokeWidth={1.75} />
                          </button>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </CompactAccordion>

            {/* 1. Pages (Drag, Select, Duplicate, Delete) */}
            <CompactAccordion
              title="Pages"
              badge={`${activePack.pages.length}`}
              defaultOpen
              action={
                <button
                  type="button"
                  onClick={onAddBlankPage}
                  className="inline-flex items-center gap-1 px-1.5 py-0.5 text-[10.5px] font-medium rounded bg-slate-900 text-white hover:bg-slate-800 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <Plus className="w-3 h-3" strokeWidth={2} />
                  Page
                </button>
              }
            >
              <div className="divide-y divide-slate-100 border border-slate-200">
                {activePack.pages.map((page, idx) => {
                  const isCurrent = idx === activePageIndex;
                  const isDropTarget = dragOverIndex === idx && dragIndex !== idx;
                  const pageTheme = resolvePageTheme(activePack.theme, page);
                  const canDelete = activePack.pages.length > 1;

                  return (
                    <div
                      key={page.id}
                      role="button"
                      tabIndex={0}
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
                      onKeyDown={(e) => {
                        if (e.key === 'Enter' || e.key === ' ') {
                          e.preventDefault();
                          onSelectPage(idx);
                        }
                      }}
                      className={`group flex items-center gap-1.5 px-2 py-2 text-xs transition-colors cursor-pointer select-none focus:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-slate-500 ${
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
                        aria-hidden="true"
                      />
                      <span className="font-mono text-[11px] tabular-nums opacity-70 shrink-0">
                        {String(idx + 1).padStart(2, '0')}
                      </span>
                      <span className="truncate flex-1 font-medium">{page.title}</span>

                      {/* Inline Page Actions (Duplicate / Delete) */}
                      <div
                        className={`flex items-center gap-0.5 shrink-0 ${
                          isCurrent
                            ? 'opacity-100'
                            : 'opacity-0 group-hover:opacity-100 group-focus-within:opacity-100'
                        } transition-opacity`}
                      >
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            onDuplicatePageAt(idx);
                          }}
                          title="Duplicate page"
                          aria-label={`Duplicate ${page.title}`}
                          className={`p-1 cursor-pointer transition-colors ${
                            isCurrent
                              ? 'text-slate-300 hover:text-white hover:bg-slate-800'
                              : 'text-slate-400 hover:text-slate-900 hover:bg-slate-200/70'
                          }`}
                        >
                          <Copy className="w-3 h-3" strokeWidth={1.75} />
                        </button>
                        {canDelete && (
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              onDeletePageAt(idx);
                            }}
                            title="Delete page"
                            aria-label={`Delete ${page.title}`}
                            className={`p-1 cursor-pointer transition-colors ${
                              isCurrent
                                ? 'text-slate-300 hover:text-red-300 hover:bg-slate-800'
                                : 'text-slate-400 hover:text-red-700 hover:bg-red-50'
                            }`}
                          >
                            <Trash2 className="w-3 h-3" strokeWidth={1.75} />
                          </button>
                        )}
                      </div>

                      <span
                        className={`w-2.5 h-2.5 border shrink-0 ${
                          page.themeOverrides ? 'border-amber-400' : 'border-slate-400/50'
                        }`}
                        style={{ backgroundColor: pageTheme.palette.pageBg }}
                        title={
                          page.themeOverrides
                            ? `${pageTheme.mode} mode (page override)`
                            : `${pageTheme.mode} mode`
                        }
                        aria-label={`${pageTheme.mode} mode`}
                      />
                    </div>
                  );
                })}
              </div>
              {activePack.pages.length > 1 && (
                <p className="text-[10.5px] text-slate-400">Drag rows to reorder pages.</p>
              )}
            </CompactAccordion>

            {/* 2. Brand Identity Inputs & Image Uploaders */}
            <CompactAccordion title="Brand Identity" badge="All pages" defaultOpen>
              {/* Live Mini Brand Identity Preview */}
              <div
                className="p-2.5 border flex items-center gap-2.5"
                style={{
                  backgroundColor: effectiveTheme.palette.cardHeaderBg,
                  color: effectiveTheme.palette.cardHeaderText,
                  borderColor: effectiveTheme.palette.border,
                  borderBottom: `2px solid ${effectiveTheme.palette.accent}`,
                }}
              >
                <div
                  className="w-8 h-8 shrink-0 flex items-center justify-center overflow-hidden border"
                  style={{
                    borderColor: effectiveTheme.palette.accent,
                    backgroundColor: 'rgba(255,255,255,0.08)',
                  }}
                >
                  {resolvedLogoUrl ? (
                    <img
                      src={resolvedLogoUrl}
                      alt="Brand logo preview"
                      className="w-full h-full object-contain p-0.5"
                    />
                  ) : (
                    <span
                      className="text-xs font-bold uppercase"
                      style={{ color: effectiveTheme.palette.accent }}
                    >
                      {(activePack.theme.companyName.trim().slice(0, 2) || 'FF').toUpperCase()}
                    </span>
                  )}
                </div>
                <div className="min-w-0 flex-1">
                  <p className="text-[11px] font-bold uppercase tracking-wide truncate">
                    {activePack.theme.companyName || 'Your Company Name'}
                  </p>
                  <p
                    className="text-[10px] truncate"
                    style={{ color: effectiveTheme.palette.accent }}
                  >
                    {activePack.theme.tagline || 'Tagline or specialty'}
                  </p>
                  {activePack.theme.contactLine && (
                    <p className="text-[9.5px] opacity-75 truncate">
                      {activePack.theme.contactLine}
                    </p>
                  )}
                </div>
              </div>

              <div className="space-y-2">
                <label className="block space-y-1">
                  <span className="text-xs text-slate-500">Company Name</span>
                  <input
                    type="text"
                    value={activePack.theme.companyName}
                    placeholder="e.g. Northstar Studio"
                    onChange={(e) =>
                      onUpdatePackTheme((prev) => ({
                        ...prev,
                        companyName: e.target.value,
                      }))
                    }
                    className="w-full px-2.5 py-1.5 text-xs bg-white border border-slate-200 text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-slate-900"
                  />
                </label>

                <label className="block space-y-1">
                  <span className="text-xs text-slate-500">Tagline</span>
                  <input
                    type="text"
                    value={activePack.theme.tagline}
                    placeholder="Short subtitle or specialty"
                    onChange={(e) =>
                      onUpdatePackTheme((prev) => ({
                        ...prev,
                        tagline: e.target.value,
                      }))
                    }
                    className="w-full px-2.5 py-1.5 text-xs bg-white border border-slate-200 text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-slate-900"
                  />
                </label>

                <label className="block space-y-1">
                  <span className="text-xs text-slate-500">Contact Line</span>
                  <input
                    type="text"
                    value={activePack.theme.contactLine}
                    placeholder="Phone · Email · Website"
                    onChange={(e) =>
                      onUpdatePackTheme((prev) => ({
                        ...prev,
                        contactLine: e.target.value,
                      }))
                    }
                    className="w-full px-2.5 py-1.5 text-xs bg-white border border-slate-200 text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-slate-900"
                  />
                </label>
              </div>

              {/* Logo & Hero Photo Uploaders (Click or Drag & Drop) */}
              <div className="grid grid-cols-2 gap-2 pt-1">
                {/* Company Logo Uploader */}
                <div
                  className="space-y-1"
                  onDragOver={(e) => {
                    e.preventDefault();
                    setDragOverUpload('logoDataUrl');
                  }}
                  onDragLeave={() => setDragOverUpload(null)}
                  onDrop={(e) => {
                    e.preventDefault();
                    setDragOverUpload(null);
                    void processImageFile(e.dataTransfer.files?.[0], 'logoDataUrl');
                  }}
                >
                  <span className="block text-xs text-slate-500">Company Logo</span>
                  <input
                    ref={logoInputRef}
                    type="file"
                    accept="image/*"
                    onChange={(e) => handleImageUpload(e, 'logoDataUrl')}
                    className="hidden"
                  />
                  {activePack.theme.logoDataUrl ? (
                    <div
                      className={`border p-1.5 bg-slate-50 flex items-center justify-between gap-1 transition-colors ${
                        dragOverUpload === 'logoDataUrl'
                          ? 'border-slate-900 bg-slate-100'
                          : 'border-slate-200'
                      }`}
                    >
                      <img
                        src={resolvedLogoUrl ?? activePack.theme.logoDataUrl}
                        alt="Uploaded logo"
                        className="w-7 h-7 object-contain bg-white border border-slate-200 shrink-0"
                      />
                      <div className="flex items-center gap-0.5">
                        <button
                          type="button"
                          onClick={() => logoInputRef.current?.click()}
                          title="Replace logo"
                          aria-label="Replace logo"
                          className="p-1 text-slate-600 hover:text-slate-900 hover:bg-slate-200/70 cursor-pointer"
                        >
                          <RefreshCw className="w-3.5 h-3.5" strokeWidth={1.6} />
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            void deleteImageBlob(activePack.theme.logoDataUrl);
                            onUpdatePackTheme((prev) => ({
                              ...prev,
                              logoDataUrl: undefined,
                            }));
                          }}
                          title="Remove logo"
                          aria-label="Remove logo"
                          className="p-1 text-red-700 hover:bg-red-50 cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" strokeWidth={1.6} />
                        </button>
                      </div>
                    </div>
                  ) : (
                    <button
                      type="button"
                      disabled={uploadingField === 'logoDataUrl'}
                      onClick={() => logoInputRef.current?.click()}
                      className={`w-full py-2 px-2 border border-dashed text-xs flex items-center justify-center gap-1.5 transition-colors cursor-pointer disabled:opacity-50 ${
                        dragOverUpload === 'logoDataUrl'
                          ? 'border-slate-900 bg-slate-100 text-slate-900'
                          : 'border-slate-300 text-slate-600 hover:border-slate-900 hover:text-slate-900'
                      }`}
                    >
                      <Upload className="w-3 h-3" strokeWidth={1.75} />
                      {uploadingField === 'logoDataUrl' ? 'Saving…' : 'Upload Logo'}
                    </button>
                  )}
                </div>

                {/* Hero Banner Photo Uploader */}
                <div
                  className="space-y-1"
                  onDragOver={(e) => {
                    e.preventDefault();
                    setDragOverUpload('heroPhotoDataUrl');
                  }}
                  onDragLeave={() => setDragOverUpload(null)}
                  onDrop={(e) => {
                    e.preventDefault();
                    setDragOverUpload(null);
                    void processImageFile(e.dataTransfer.files?.[0], 'heroPhotoDataUrl');
                  }}
                >
                  <span className="block text-xs text-slate-500">Hero Banner</span>
                  <input
                    ref={heroInputRef}
                    type="file"
                    accept="image/*"
                    onChange={(e) => handleImageUpload(e, 'heroPhotoDataUrl')}
                    className="hidden"
                  />
                  {activePack.theme.heroPhotoDataUrl ? (
                    <div
                      className={`border p-1.5 bg-slate-50 flex items-center justify-between gap-1 transition-colors ${
                        dragOverUpload === 'heroPhotoDataUrl'
                          ? 'border-slate-900 bg-slate-100'
                          : 'border-slate-200'
                      }`}
                    >
                      <img
                        src={resolvedHeroUrl ?? activePack.theme.heroPhotoDataUrl}
                        alt="Uploaded hero banner"
                        className="w-9 h-7 object-cover border border-slate-200 shrink-0"
                      />
                      <div className="flex items-center gap-0.5">
                        <button
                          type="button"
                          onClick={() => heroInputRef.current?.click()}
                          title="Replace hero banner"
                          aria-label="Replace hero banner"
                          className="p-1 text-slate-600 hover:text-slate-900 hover:bg-slate-200/70 cursor-pointer"
                        >
                          <RefreshCw className="w-3.5 h-3.5" strokeWidth={1.6} />
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            void deleteImageBlob(activePack.theme.heroPhotoDataUrl);
                            onUpdatePackTheme((prev) => ({
                              ...prev,
                              heroPhotoDataUrl: undefined,
                            }));
                            onUpdatePage((prev) => ({ ...prev, showHeroPhoto: false }));
                          }}
                          title="Remove hero banner"
                          aria-label="Remove hero banner"
                          className="p-1 text-red-700 hover:bg-red-50 cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" strokeWidth={1.6} />
                        </button>
                      </div>
                    </div>
                  ) : (
                    <button
                      type="button"
                      disabled={uploadingField === 'heroPhotoDataUrl'}
                      onClick={() => heroInputRef.current?.click()}
                      className={`w-full py-2 px-2 border border-dashed text-xs flex items-center justify-center gap-1.5 transition-colors cursor-pointer disabled:opacity-50 ${
                        dragOverUpload === 'heroPhotoDataUrl'
                          ? 'border-slate-900 bg-slate-100 text-slate-900'
                          : 'border-slate-300 text-slate-600 hover:border-slate-900 hover:text-slate-900'
                      }`}
                    >
                      <ImageIcon className="w-3 h-3" strokeWidth={1.75} />
                      {uploadingField === 'heroPhotoDataUrl' ? 'Saving…' : 'Upload Photo'}
                    </button>
                  )}
                </div>
              </div>

              {activePack.theme.heroPhotoDataUrl &&
                activePage.headerStyle !== 'photo_hero_split' &&
                activePage.headerStyle !== 'dark_emblem_hero' && (
                  <div className="flex items-center justify-between gap-2 px-2 py-1.5 bg-slate-50 border border-slate-200 text-[11px] text-slate-600">
                    <span>Hero photo shows on Photo Hero header.</span>
                    <button
                      type="button"
                      onClick={() =>
                        onUpdatePage((prev) => ({
                          ...prev,
                          headerStyle: 'photo_hero_split',
                          showHeroPhoto: true,
                        }))
                      }
                      className="font-medium text-slate-900 underline shrink-0 cursor-pointer"
                    >
                      Switch
                    </button>
                  </div>
                )}

              {uploadError && <p className="text-xs text-red-700">{uploadError}</p>}
            </CompactAccordion>

            {/* 3. Simple Starter Presets */}
            <CompactAccordion
              title="Starter Presets"
              badge={`${STARTER_PRESETS.length}`}
              defaultOpen={false}
              action={
                <button
                  type="button"
                  onClick={onOpenStarterModal}
                  className="text-[10.5px] font-medium text-slate-600 hover:text-slate-900 underline cursor-pointer"
                >
                  Browse
                </button>
              }
            >
              <div className="grid grid-cols-2 gap-1.5">
                {STARTER_PRESETS.map((preset) => (
                  <button
                    key={preset.id}
                    type="button"
                    onClick={() => onSelectStarterPreset(preset)}
                    title={`Create new "${preset.name}" pack`}
                    className="px-2 py-1.5 rounded border border-slate-200 bg-white hover:border-slate-900 hover:bg-slate-50 transition-colors text-left cursor-pointer"
                  >
                    <div className="flex items-center justify-between gap-1.5">
                      <span className="text-[11px] font-semibold text-slate-800 truncate">
                        {preset.shortLabel}
                      </span>
                      <span
                        className="w-2.5 h-2.5 rounded-[2px] shrink-0 border border-slate-200"
                        style={{ backgroundColor: preset.theme.palette.cardHeaderBg }}
                      />
                    </div>
                  </button>
                ))}
              </div>
            </CompactAccordion>
          </>
        ) : (
          <>
            {/* Live Mini Theme Preview Card */}
            <div
              className="mt-1.5 mb-1 p-2 rounded-md border transition-colors"
              style={{
                backgroundColor: effectiveTheme.palette.pageBg,
                borderColor: effectiveTheme.palette.border,
              }}
            >
              <div
                className="overflow-hidden border"
                style={{
                  backgroundColor: effectiveTheme.palette.cardBg,
                  borderColor: effectiveTheme.palette.border,
                  borderRadius: Math.min(10, effectiveTheme.blockRadius ?? 5),
                }}
              >
                <div
                  className="px-2 py-1 flex items-center justify-between gap-1"
                  style={{
                    backgroundColor: effectiveTheme.palette.cardHeaderBg,
                    color: effectiveTheme.palette.cardHeaderText,
                    borderBottom: `1.5px solid ${effectiveTheme.palette.accent}`,
                  }}
                >
                  <span
                    className="text-[9.5px] font-bold uppercase tracking-wider truncate"
                    style={{ fontFamily: `"${activePack.theme.headingFont}", sans-serif` }}
                  >
                    Live Theme
                  </span>
                  <span className="text-[9px] opacity-85 shrink-0">
                    {effectiveTheme.mode === 'dark' ? 'Dark' : 'Light'}
                  </span>
                </div>
                <div className="p-2 flex items-center justify-between gap-2">
                  <div className="flex-1 min-w-0 space-y-1">
                    <span
                      className="block text-[8.5px] font-semibold uppercase tracking-wide"
                      style={{
                        color: effectiveTheme.palette.mutedText,
                        fontFamily: `"${activePack.theme.bodyFont}", sans-serif`,
                      }}
                    >
                      Sample Field
                    </span>
                    <div
                      className="h-3.5 w-full"
                      style={
                        effectiveTheme.inputStyle === 'underline'
                          ? { borderBottom: `1px solid ${effectiveTheme.palette.border}` }
                          : {
                              backgroundColor:
                                effectiveTheme.inputStyle === 'bordered_cell'
                                  ? effectiveTheme.palette.pageBg
                                  : effectiveTheme.palette.inputFill,
                              border: `1px solid ${effectiveTheme.palette.border}`,
                              borderRadius: Math.min(8, effectiveTheme.inputRadius ?? 3),
                            }
                      }
                    />
                  </div>
                  <div className="flex flex-col items-end gap-1 shrink-0">
                    <span
                      className="px-1.5 py-0.25 text-[9px] font-semibold rounded"
                      style={{
                        backgroundColor: effectiveTheme.palette.accent,
                        color: '#FFFFFF',
                      }}
                    >
                      {contrastPasses ? 'AA ✓' : 'Low AA'}
                    </span>
                    <span
                      className="text-[9px] tabular-nums"
                      style={{ color: effectiveTheme.palette.mutedText }}
                    >
                      {activePack.theme.headingFont.split(' ')[0]}
                    </span>
                  </div>
                </div>
              </div>
            </div>

            {/* 1. Curated Color Schemes */}
            <CompactAccordion
              title="Color Schemes"
              badge={`${FORM_PACK_PRESETS.length}`}
              defaultOpen
            >
              <div className="inline-flex w-full border border-slate-200 p-0.5 bg-slate-100 rounded-sm">
                {(
                  [
                    ['all', `All (${FORM_PACK_PRESETS.length})`],
                    ['light', `Light (${lightPresetCount})`],
                    ['dark', `Dark (${darkPresetCount})`],
                  ] as const
                ).map(([tab, lbl]) => (
                  <button
                    key={tab}
                    type="button"
                    onClick={() => setPresetFilter(tab)}
                    className={`flex-1 py-0.5 text-[10.5px] transition-colors cursor-pointer ${
                      presetFilter === tab
                        ? 'bg-slate-900 text-white font-medium'
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    {lbl}
                  </button>
                ))}
              </div>
              <div className="grid grid-cols-2 gap-1.5 max-h-48 overflow-y-auto pr-0.5">
                {FORM_PACK_PRESETS.filter(
                  (p) => presetFilter === 'all' || p.mode === presetFilter,
                ).map((preset) => {
                  const isActive =
                    effectiveTheme.mode === preset.mode &&
                    effectiveTheme.palette.pageBg.toLowerCase() ===
                      preset.palette.pageBg.toLowerCase() &&
                    effectiveTheme.palette.cardHeaderBg.toLowerCase() ===
                      preset.palette.cardHeaderBg.toLowerCase() &&
                    effectiveTheme.palette.accent.toLowerCase() ===
                      preset.palette.accent.toLowerCase();
                  return (
                    <button
                      key={preset.id}
                      type="button"
                      onClick={() => onApplyPreset(preset)}
                      title={`${preset.name} (${preset.mode} · ${preset.headingFont})`}
                      className={`p-1 rounded border transition-all text-left cursor-pointer ${
                        isActive
                          ? 'border-slate-900 bg-slate-50 ring-1 ring-slate-900'
                          : 'border-slate-200 bg-white hover:border-slate-400'
                      }`}
                    >
                      <div className="h-4 w-full flex rounded-[2px] overflow-hidden border border-slate-200/80">
                        <span
                          className="flex-1"
                          style={{ backgroundColor: preset.palette.pageBg }}
                        />
                        <span
                          className="flex-1"
                          style={{ backgroundColor: preset.palette.cardBg }}
                        />
                        <span
                          className="flex-[1.3]"
                          style={{ backgroundColor: preset.palette.cardHeaderBg }}
                        />
                        <span className="w-3" style={{ backgroundColor: preset.palette.accent }} />
                      </div>
                      <div className="mt-1 flex items-center justify-between gap-1 px-0.5">
                        <span className="text-[10px] font-medium text-slate-800 truncate">
                          {preset.name}
                        </span>
                        {isActive && (
                          <Check
                            className="w-2.5 h-2.5 text-slate-900 shrink-0"
                            strokeWidth={2.5}
                          />
                        )}
                      </div>
                    </button>
                  );
                })}
              </div>
            </CompactAccordion>

            {/* 2. Surface & Corners */}
            <CompactAccordion
              title="Surface & Corners"
              badge={effectiveTheme.mode === 'dark' ? 'Dark' : 'Light'}
              defaultOpen
              action={
                activePage.themeOverrides ? (
                  <button
                    type="button"
                    onClick={() => onUpdatePage((prev) => ({ ...prev, themeOverrides: undefined }))}
                    className="text-[10px] font-medium text-amber-700 hover:text-amber-900 underline cursor-pointer"
                    title="Clear per-page theme overrides and inherit the pack theme"
                  >
                    Reset
                  </button>
                ) : undefined
              }
            >
              {/* Light / Dark Mode (Current Page or All Pages) */}
              <div className="space-y-1">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[11px] text-slate-500">Form Mode</span>
                  {activePack.pages.length > 1 && (
                    <button
                      type="button"
                      onClick={() => onSetPackMode(effectiveTheme.mode)}
                      className="text-[10.5px] text-slate-500 hover:text-slate-900 underline cursor-pointer"
                    >
                      Apply to all {activePack.pages.length}
                    </button>
                  )}
                </div>
                <div className="grid grid-cols-2 border border-slate-200 p-0.5 bg-slate-100 rounded-sm">
                  {(['light', 'dark'] as const).map((mode) => (
                    <button
                      key={mode}
                      type="button"
                      onClick={() => onSetPageMode(mode)}
                      className={`py-1 text-[11px] font-medium capitalize transition-colors cursor-pointer flex items-center justify-center gap-1.5 ${
                        effectiveTheme.mode === mode
                          ? 'bg-slate-900 text-white'
                          : 'text-slate-600 hover:text-slate-900'
                      }`}
                    >
                      {mode === 'light' ? (
                        <Sun className="w-3 h-3" aria-hidden="true" />
                      ) : (
                        <Moon className="w-3 h-3" aria-hidden="true" />
                      )}
                      {mode}
                    </button>
                  ))}
                </div>
              </div>

              {/* Visual Input Style Picker */}
              <div className="space-y-1">
                <span className="block text-[11px] text-slate-500">Input Style</span>
                <div className="grid grid-cols-3 gap-1">
                  {(
                    [
                      ['underline', 'Underline'],
                      ['shaded_box', 'Shaded'],
                      ['bordered_cell', 'Bordered'],
                    ] as Array<[InputStyle, string]>
                  ).map(([val, lbl]) => {
                    const active = effectiveTheme.inputStyle === val;
                    return (
                      <button
                        key={val}
                        type="button"
                        onClick={() => onUpdatePackTheme((prev) => ({ ...prev, inputStyle: val }))}
                        className={`p-1.5 rounded border transition-colors cursor-pointer flex flex-col items-center gap-1 ${
                          active
                            ? 'border-slate-900 bg-slate-900 text-white'
                            : 'border-slate-200 bg-white text-slate-600 hover:border-slate-400 hover:text-slate-900'
                        }`}
                      >
                        <span
                          className="w-full h-3 block"
                          style={
                            val === 'underline'
                              ? {
                                  borderBottom: `1.5px solid ${active ? '#FFFFFF' : '#64748B'}`,
                                }
                              : val === 'shaded_box'
                                ? {
                                    backgroundColor: active ? 'rgba(255,255,255,0.22)' : '#E2E8F0',
                                    borderRadius: 3,
                                  }
                                : {
                                    border: `1.5px solid ${active ? '#FFFFFF' : '#64748B'}`,
                                    borderRadius: 2,
                                  }
                          }
                          aria-hidden="true"
                        />
                        <span className="text-[10px] font-medium leading-none">{lbl}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Visual Corner Accent Picker */}
              <div className="space-y-1">
                <span className="block text-[11px] text-slate-500">Corner Accent</span>
                <div className="grid grid-cols-3 gap-1">
                  {(
                    [
                      ['none', 'None'],
                      ['diagonal_ribbons', 'Ribbons'],
                      ['bottom_bar', 'Bottom Bar'],
                    ] as Array<[CornerAccent, string]>
                  ).map(([val, lbl]) => {
                    const active = effectiveTheme.cornerAccent === val;
                    return (
                      <button
                        key={val}
                        type="button"
                        onClick={() =>
                          onUpdatePackTheme((prev) => ({ ...prev, cornerAccent: val }))
                        }
                        className={`p-1.5 rounded border transition-colors cursor-pointer flex flex-col items-center gap-1 ${
                          active
                            ? 'border-slate-900 bg-slate-900 text-white'
                            : 'border-slate-200 bg-white text-slate-600 hover:border-slate-400 hover:text-slate-900'
                        }`}
                      >
                        <svg
                          viewBox="0 0 36 16"
                          className="w-9 h-4 border rounded-[2px]"
                          style={{
                            borderColor: active ? 'rgba(255,255,255,0.35)' : '#CBD5E1',
                            backgroundColor: effectiveTheme.palette.pageBg,
                          }}
                          aria-hidden="true"
                        >
                          {val === 'diagonal_ribbons' && (
                            <>
                              <polygon
                                points="20,0 36,0 36,12"
                                fill={effectiveTheme.palette.cardHeaderBg}
                              />
                              <polygon
                                points="17,0 20,0 36,12 36,15"
                                fill={effectiveTheme.palette.accent}
                              />
                            </>
                          )}
                          {val === 'bottom_bar' && (
                            <>
                              <rect
                                x="0"
                                y="12.5"
                                width="26"
                                height="3.5"
                                fill={effectiveTheme.palette.cardHeaderBg}
                              />
                              <rect
                                x="26"
                                y="12.5"
                                width="10"
                                height="3.5"
                                fill={effectiveTheme.palette.accent}
                              />
                            </>
                          )}
                        </svg>
                        <span className="text-[10px] font-medium leading-none">{lbl}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Compact Corner Radii */}
              <div className="space-y-2 pt-0.5">
                {(
                  [
                    ['blockRadius', 'Card Radius', 5],
                    ['inputRadius', 'Input Radius', 3],
                  ] as Array<['blockRadius' | 'inputRadius', string, number]>
                ).map(([key, label, fallback]) => {
                  const value = effectiveTheme[key] ?? fallback;
                  const disabled =
                    key === 'inputRadius' && effectiveTheme.inputStyle === 'underline';
                  return (
                    <div key={key} className="space-y-1">
                      <div className="flex items-center justify-between text-[10.5px]">
                        <label htmlFor={`radius-${key}`} className="text-slate-500">
                          {label}
                        </label>
                        <div className="flex items-center gap-1">
                          {[0, 4, 8, 14].map((px) => (
                            <button
                              key={px}
                              type="button"
                              disabled={disabled}
                              onClick={() => onUpdatePackTheme((prev) => ({ ...prev, [key]: px }))}
                              className={`px-1.5 py-0.25 text-[10px] rounded border transition-colors cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed ${
                                value === px
                                  ? 'bg-slate-900 text-white border-slate-900'
                                  : 'bg-white text-slate-600 border-slate-200 hover:text-slate-900'
                              }`}
                            >
                              {px}
                            </button>
                          ))}
                        </div>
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
                    </div>
                  );
                })}
              </div>
            </CompactAccordion>

            {/* 3. Header & Footer Visual Pickers */}
            <CompactAccordion title="Header & Footer" defaultOpen={false}>
              <HeaderStylePicker
                value={activePage.headerStyle}
                palette={effectiveTheme.palette}
                totalPages={activePack.pages.length}
                onChange={(headerStyle) =>
                  onUpdatePage((prev) => ({
                    ...prev,
                    headerStyle,
                  }))
                }
                onApplyAll={onApplyHeaderStyleAll}
              />
              <FooterStylePicker
                value={activePage.footerStyle}
                palette={effectiveTheme.palette}
                totalPages={activePack.pages.length}
                onChange={(footerStyle) =>
                  onUpdatePage((prev) => ({
                    ...prev,
                    footerStyle,
                  }))
                }
                onApplyAll={onApplyFooterStyleAll}
              />
            </CompactAccordion>

            {/* 4. Typography Pair + Live Preview */}
            <CompactAccordion
              title="Typography"
              badge={activePack.theme.headingFont.split(' ')[0]}
              defaultOpen={false}
            >
              <div
                className="px-2.5 py-2 rounded border"
                style={{
                  backgroundColor: effectiveTheme.palette.pageBg,
                  borderColor: effectiveTheme.palette.border,
                }}
              >
                <p
                  className="text-xs font-bold uppercase tracking-wide truncate"
                  style={{
                    fontFamily: `"${activePack.theme.headingFont}", sans-serif`,
                    color: effectiveTheme.palette.primaryText,
                  }}
                >
                  {activePack.theme.headingFont} Heading
                </p>
                <p
                  className="text-[11px] truncate mt-0.5"
                  style={{
                    fontFamily: `"${activePack.theme.bodyFont}", sans-serif`,
                    color: effectiveTheme.palette.mutedText,
                  }}
                >
                  {activePack.theme.bodyFont} body text · 123.45
                </p>
              </div>
              <div className="grid grid-cols-2 gap-1.5">
                <label className="block space-y-1">
                  <span className="block text-[11px] text-slate-500">Heading</span>
                  <select
                    value={activePack.theme.headingFont}
                    onChange={(e) =>
                      onUpdatePackTheme((prev) => ({
                        ...prev,
                        headingFont: e.target.value as PackHeadingFont,
                      }))
                    }
                    style={{ fontFamily: `"${activePack.theme.headingFont}", sans-serif` }}
                    className="w-full px-1.5 py-1 text-xs rounded bg-white border border-slate-200 text-slate-900 cursor-pointer"
                  >
                    {HEADING_FONTS.map((f) => (
                      <option key={f} value={f} style={{ fontFamily: `"${f}", sans-serif` }}>
                        {f}
                      </option>
                    ))}
                  </select>
                </label>
                <label className="block space-y-1">
                  <span className="block text-[11px] text-slate-500">Body</span>
                  <select
                    value={activePack.theme.bodyFont}
                    onChange={(e) =>
                      onUpdatePackTheme((prev) => ({
                        ...prev,
                        bodyFont: e.target.value as PackBodyFont,
                      }))
                    }
                    style={{ fontFamily: `"${activePack.theme.bodyFont}", sans-serif` }}
                    className="w-full px-1.5 py-1 text-xs rounded bg-white border border-slate-200 text-slate-900 cursor-pointer"
                  >
                    {BODY_FONTS.map((f) => (
                      <option key={f} value={f} style={{ fontFamily: `"${f}", sans-serif` }}>
                        {f}
                      </option>
                    ))}
                  </select>
                </label>
              </div>
            </CompactAccordion>

            {/* 5. Individual Palette Colors with Hex Editing & Contrast Auto-Fix */}
            <CompactAccordion
              title="Palette Colors"
              badge={
                lowestContrast !== null
                  ? contrastPasses
                    ? 'AA'
                    : `${lowestContrast.toFixed(1)}:1`
                  : undefined
              }
              defaultOpen={false}
              action={
                lowestContrast !== null && !contrastPasses ? (
                  <button
                    type="button"
                    onClick={handleAutoFixContrast}
                    className="inline-flex items-center gap-1 px-1.5 py-0.5 text-[10px] font-semibold rounded bg-amber-100 text-amber-900 hover:bg-amber-200 cursor-pointer"
                    title="Auto-adjust text color for WCAG AA contrast"
                  >
                    <AlertTriangle className="w-3 h-3" strokeWidth={2} aria-hidden="true" />
                    Fix
                  </button>
                ) : undefined
              }
            >
              {/* Quick Accent Swatches */}
              <div className="flex items-center justify-between gap-1.5 pb-1 border-b border-slate-100">
                <span className="text-[10.5px] text-slate-500">Quick Accent</span>
                <div className="flex items-center gap-1">
                  {QUICK_ACCENT_SWATCHES.map((sw) => {
                    const active =
                      effectiveTheme.palette.accent.toLowerCase() === sw.hex.toLowerCase();
                    return (
                      <button
                        key={sw.label}
                        type="button"
                        title={sw.label}
                        aria-label={`Set accent color to ${sw.label}`}
                        onClick={() => updateColor('accent', sw.hex)}
                        className={`w-4 h-4 rounded-full border cursor-pointer transition-transform ${
                          active
                            ? 'ring-2 ring-slate-900 ring-offset-1 scale-110'
                            : 'border-slate-300 hover:scale-110'
                        }`}
                        style={{ backgroundColor: sw.hex }}
                      />
                    );
                  })}
                </div>
              </div>

              <div className="grid grid-cols-2 gap-1.5">
                {COLOR_PICKERS.map((item) => (
                  <HexColorField
                    key={item.key}
                    label={item.label}
                    value={effectiveTheme.palette[item.key]}
                    onChange={(hex) => updateColor(item.key, hex)}
                  />
                ))}
              </div>
            </CompactAccordion>
          </>
        )}
      </div>

      {/* Pinned Backup & Reset Footer */}
      <div className="shrink-0 p-2 border-t border-slate-200 bg-slate-50/80 space-y-1">
        <div className="grid grid-cols-2 gap-1.5">
          <button
            type="button"
            onClick={onExportBackup}
            className="inline-flex items-center justify-center gap-1 py-1 text-[11px] rounded border border-slate-200 bg-white text-slate-700 hover:border-slate-400 hover:text-slate-900 transition-colors cursor-pointer"
          >
            <Download className="w-3 h-3" strokeWidth={1.75} />
            Export JSON
          </button>
          <label className="inline-flex items-center justify-center gap-1 py-1 text-[11px] rounded border border-slate-200 bg-white text-slate-700 hover:border-slate-400 hover:text-slate-900 transition-colors cursor-pointer focus-within:ring-2 focus-within:ring-slate-400">
            <Upload className="w-3 h-3" strokeWidth={1.75} />
            Import JSON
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

        {confirmingReset ? (
          <div className="flex items-center gap-1.5 pt-0.5">
            <button
              type="button"
              onClick={() => {
                setConfirmingReset(false);
                onResetSeeds();
              }}
              className="flex-1 py-1.5 text-xs font-medium bg-red-700 text-white hover:bg-red-800 transition-colors cursor-pointer"
            >
              Confirm Reset
            </button>
            <button
              type="button"
              onClick={() => setConfirmingReset(false)}
              className="flex-1 py-1.5 text-xs font-medium border border-slate-300 bg-white text-slate-700 hover:text-slate-900 transition-colors cursor-pointer"
            >
              Cancel
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-2 gap-2 pt-0.5">
            <button
              type="button"
              onClick={onOpenRecovery}
              className="inline-flex items-center justify-center gap-1.5 py-1.5 text-xs text-slate-600 hover:text-slate-900 transition-colors cursor-pointer"
            >
              <ArchiveRestore className="w-3.5 h-3.5" strokeWidth={1.6} />
              Recovery
            </button>
            <button
              type="button"
              onClick={() => setConfirmingReset(true)}
              className="inline-flex items-center justify-center gap-1.5 py-1.5 text-xs text-slate-600 hover:text-red-700 transition-colors cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" strokeWidth={1.6} />
              Reset Form
            </button>
          </div>
        )}
      </div>
    </aside>
  );
}
