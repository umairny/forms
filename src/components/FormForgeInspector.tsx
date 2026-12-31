import { useState } from 'react';
import {
  ArrowDown,
  ArrowUp,
  ChevronLeft,
  Copy,
  Plus,
  SlidersHorizontal,
  Trash2,
} from 'lucide-react';
import { FORM_BLOCK_CATALOG } from '../data/formPackPresets';
import { duplicateBlockAt, moveBlockAt } from '../lib/packOps';
import type { SavedCardSnippet } from '../lib/storage/snippetStore';
import { CompactAccordion } from './CompactAccordion';
import { BlockInspector } from './inspector/BlockInspector';
import { FooterStylePicker, HeaderStylePicker } from './HeaderFooterPicker';
import type { SelectedCardTarget } from './FormForgeCanvas';
import {
  resolvePageTheme,
  type BrandTheme,
  type FormBlock,
  type FormBlockType,
  type FormPage,
  type FormPageSize,
  type PageDensityScale,
  type PageFooterStyle,
  type PageHeaderStyle,
  type PageMarginPreset,
  type PageOrientation,
  type PageVerticalLayout,
  type PageWatermarkStyle,
  type SectionCard,
  type SectionCardVariant,
  type WatermarkSize,
  type WatermarkVariant,
} from '../types/formPack';

interface FormForgeInspectorProps {
  packTheme: BrandTheme;
  page: FormPage;
  pageIndex: number;
  totalPages: number;
  selection: SelectedCardTarget | null;
  usedFieldNames: ReadonlySet<string>;
  snippets: SavedCardSnippet[];
  onSelect: (next: SelectedCardTarget | null) => void;
  onUpdatePage: (updater: (prev: FormPage) => FormPage) => void;
  onApplyHeaderStyleAll: (style: PageHeaderStyle) => void;
  onApplyFooterStyleAll: (style: PageFooterStyle) => void;
  onDuplicatePage: () => void;
  onDeletePage: () => void;
  onAddRow: () => void;
  onAddCardRelative: (
    rowId: string,
    colIndex: number,
    cardId: string,
    position: 'above' | 'below',
  ) => void;
  onMoveOrCopyCardToPage: (
    rowId: string,
    colIndex: number,
    cardId: string,
    targetPageIndex: number,
    mode: 'move' | 'copy',
  ) => void;
  onSaveSnippet: (name: string, card: SectionCard) => void;
  onDeleteSnippet: (snippetId: string) => void;
  onInsertSnippet: (snippet: SavedCardSnippet) => void;
  onDuplicateCard: (rowId: string, colIndex: number, cardId: string) => void;
  onDeleteCard: (rowId: string, colIndex: number, cardId: string) => void;
  onUpdateCard: (
    rowId: string,
    colIndex: number,
    cardId: string,
    updater: (prev: SectionCard) => SectionCard,
  ) => void;
  onUpdateBlock: (
    rowId: string,
    colIndex: number,
    cardId: string,
    blockIndex: number,
    updater: (prev: FormBlock) => FormBlock,
  ) => void;
  onAddBlockToCard: (
    rowId: string,
    colIndex: number,
    cardId: string,
    blockType: FormBlockType,
  ) => void;
  onDeleteBlock: (rowId: string, colIndex: number, cardId: string, blockIndex: number) => void;
}

const STAMP_PRESETS: ReadonlyArray<{
  label: string;
  text: string;
  style?: PageWatermarkStyle;
}> = [
  { label: 'None', text: '' },
  { label: 'DRAFT', text: 'DRAFT', style: { variant: 'diagonal', framed: false } },
  {
    label: 'CONFIDENTIAL',
    text: 'CONFIDENTIAL',
    style: { variant: 'diagonal', color: '#B91C1C', opacity: 0.1, framed: true },
  },
  {
    label: 'APPROVED',
    text: 'APPROVED',
    style: { variant: 'stamp_top_right', color: '#047857', opacity: 0.36, framed: true },
  },
  {
    label: 'PAID',
    text: 'PAID',
    style: { variant: 'stamp_top_right', color: '#047857', opacity: 0.4, framed: true },
  },
  {
    label: 'VOID',
    text: 'VOID',
    style: { variant: 'diagonal', color: '#DC2626', opacity: 0.16, framed: true },
  },
  {
    label: 'COPY',
    text: 'COPY',
    style: { variant: 'stamp_bottom_right', color: '#1D4ED8', opacity: 0.32, framed: true },
  },
  {
    label: 'SAMPLE',
    text: 'SAMPLE',
    style: { variant: 'tiled', color: '#B45309', opacity: 0.08, framed: false },
  },
];

const STAMP_INK_SWATCHES: ReadonlyArray<{ label: string; hex?: string }> = [
  { label: 'Auto', hex: undefined },
  { label: 'Crimson', hex: '#B91C1C' },
  { label: 'Emerald', hex: '#047857' },
  { label: 'Royal Blue', hex: '#1D4ED8' },
  { label: 'Amber', hex: '#B45309' },
  { label: 'Slate', hex: '#334155' },
];

const CARD_VARIANTS: Array<{ value: SectionCardVariant; label: string }> = [
  { value: 'header_bar_card', label: 'Header Bar' },
  { value: 'tinted_callout', label: 'Tinted Callout' },
  { value: 'frameless', label: 'Frameless' },
  { value: 'strip_bar', label: 'Strip Bar' },
];

const BLOCK_LABELS: Record<FormBlockType, string> = FORM_BLOCK_CATALOG.reduce(
  (acc, item) => {
    acc[item.type] = item.label;
    return acc;
  },
  {} as Record<FormBlockType, string>,
);

function formatBlockLabel(type: FormBlockType | undefined): string {
  if (!type) return 'Section Card';
  return BLOCK_LABELS[type] ?? type;
}

export function FormForgeInspector({
  packTheme,
  page,
  pageIndex,
  totalPages,
  selection,
  usedFieldNames,
  snippets,
  onSelect,
  onUpdatePage,
  onApplyHeaderStyleAll,
  onApplyFooterStyleAll,
  onDuplicatePage,
  onDeletePage,
  onAddRow,
  onAddCardRelative,
  onMoveOrCopyCardToPage,
  onSaveSnippet,
  onDeleteSnippet,
  onInsertSnippet,
  onDuplicateCard,
  onDeleteCard,
  onUpdateCard,
  onUpdateBlock,
  onAddBlockToCard,
  onDeleteBlock,
}: FormForgeInspectorProps) {
  const [confirmingDeletePage, setConfirmingDeletePage] = useState(false);
  const [cardTargetPage, setCardTargetPage] = useState<string>('');
  const [snippetSavedMsg, setSnippetSavedMsg] = useState(false);

  const selectedCard: SectionCard | null = (() => {
    if (!selection) return null;
    const row = page.rows.find((r) => r.id === selection.rowId);
    const col = row?.columns[selection.colIndex];
    return col?.cards.find((c) => c.id === selection.cardId) ?? null;
  })();

  const safeBlockIndex =
    selectedCard && selection
      ? Math.min(selection.blockIndex, Math.max(0, selectedCard.blocks.length - 1))
      : 0;
  const selectedBlock = selectedCard?.blocks[safeBlockIndex] ?? null;

  /* ------------------------------------------------------------------------ */
  /*  Page Inspector (when no card is selected)                               */
  /* ------------------------------------------------------------------------ */
  if (!selection || !selectedCard || !selectedBlock) {
    const cardsOnPage = page.rows.flatMap((row, rIdx) =>
      row.columns.flatMap((col, cIdx) =>
        col.cards.map((card) => ({
          rowId: row.id,
          rowNum: rIdx + 1,
          colIndex: cIdx,
          colSpan: col.colSpan,
          card,
        })),
      ),
    );
    const supportsHeroPhoto =
      page.headerStyle === 'photo_hero_split' || page.headerStyle === 'dark_emblem_hero';

    return (
      <aside className="w-full lg:w-[264px] xl:w-[280px] shrink-0 bg-white lg:border-l border-slate-200 flex flex-col h-full">
        {/* Sticky Inspector Header */}
        <div className="shrink-0 px-3 py-1.5 border-b border-slate-200 bg-slate-50 flex items-center justify-between gap-2">
          <div className="flex items-center gap-1.5 min-w-0">
            <SlidersHorizontal
              className="w-3.5 h-3.5 text-slate-600 shrink-0"
              strokeWidth={1.75}
              aria-hidden="true"
            />
            <h2 className="text-[11px] font-semibold text-slate-900 truncate">Page Inspector</h2>
          </div>
          <span className="text-[10.5px] text-slate-500 tabular-nums shrink-0">
            {page.rows.length}r · {cardsOnPage.length}c
          </span>
        </div>

        {/* Scrollable Body */}
        <div className="flex-1 overflow-y-auto px-2.5 py-1">
          {/* Page Metadata, Size, Margins & Watermark */}
          <CompactAccordion
            title="Page & Layout"
            badge={`${page.size === 'a4' ? 'A4' : 'Letter'}${page.orientation === 'landscape' ? ' · L' : ''}`}
            defaultOpen
          >
            <label className="block space-y-1">
              <span className="text-[11px] text-slate-500">Page Title</span>
              <input
                type="text"
                value={page.title}
                placeholder="e.g. Client Intake Form"
                onChange={(e) => onUpdatePage((prev) => ({ ...prev, title: e.target.value }))}
                className="w-full px-2 py-1 text-xs rounded border border-slate-200 bg-white text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-slate-900"
              />
            </label>

            <label className="block space-y-1">
              <span className="text-[11px] text-slate-500">Subtitle</span>
              <input
                type="text"
                value={page.subtitle ?? ''}
                placeholder="Optional page subtitle…"
                onChange={(e) =>
                  onUpdatePage((prev) => ({
                    ...prev,
                    subtitle: e.target.value || undefined,
                  }))
                }
                className="w-full px-2 py-1 text-xs rounded border border-slate-200 bg-white text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-slate-900"
              />
            </label>

            {/* Page Size & Orientation */}
            <div className="grid grid-cols-2 gap-2">
              <div className="space-y-1">
                <span className="block text-xs text-slate-500">Page Size</span>
                <div className="grid grid-cols-2 border border-slate-200 bg-slate-100 p-0.5">
                  {(
                    [
                      { value: 'letter', label: 'Letter' },
                      { value: 'a4', label: 'A4' },
                    ] as Array<{ value: FormPageSize; label: string }>
                  ).map((opt) => (
                    <button
                      key={opt.value}
                      type="button"
                      onClick={() => onUpdatePage((prev) => ({ ...prev, size: opt.value }))}
                      className={`py-1 text-[11px] font-medium transition-colors cursor-pointer ${
                        page.size === opt.value
                          ? 'bg-slate-900 text-white'
                          : 'text-slate-600 hover:text-slate-900'
                      }`}
                    >
                      {opt.label}
                    </button>
                  ))}
                </div>
              </div>

              <div className="space-y-1">
                <span className="block text-xs text-slate-500">Orientation</span>
                <div className="grid grid-cols-2 border border-slate-200 bg-slate-100 p-0.5">
                  {(
                    [
                      { value: 'portrait', label: 'Portrait' },
                      { value: 'landscape', label: 'Land.' },
                    ] as Array<{ value: PageOrientation; label: string }>
                  ).map((opt) => (
                    <button
                      key={opt.value}
                      type="button"
                      onClick={() =>
                        onUpdatePage((prev) => ({
                          ...prev,
                          orientation: opt.value === 'portrait' ? undefined : 'landscape',
                        }))
                      }
                      className={`py-1 text-[11px] font-medium transition-colors cursor-pointer ${
                        (page.orientation ?? 'portrait') === opt.value
                          ? 'bg-slate-900 text-white'
                          : 'text-slate-600 hover:text-slate-900'
                      }`}
                    >
                      {opt.label}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {/* Page Margins & Density Scale */}
            <div className="grid grid-cols-2 gap-2">
              <div className="space-y-1">
                <span className="block text-xs text-slate-500">Margins</span>
                <div className="grid grid-cols-3 border border-slate-200 bg-slate-100 p-0.5">
                  {(
                    [
                      { value: 'narrow', label: 'Nar.' },
                      { value: 'normal', label: 'Std' },
                      { value: 'wide', label: 'Wide' },
                    ] as Array<{ value: PageMarginPreset; label: string }>
                  ).map((opt) => (
                    <button
                      key={opt.value}
                      type="button"
                      onClick={() =>
                        onUpdatePage((prev) => ({
                          ...prev,
                          marginPreset: opt.value === 'normal' ? undefined : opt.value,
                        }))
                      }
                      className={`py-1 text-[10.5px] font-medium transition-colors cursor-pointer ${
                        (page.marginPreset ?? 'normal') === opt.value
                          ? 'bg-slate-900 text-white'
                          : 'text-slate-600 hover:text-slate-900'
                      }`}
                    >
                      {opt.label}
                    </button>
                  ))}
                </div>
              </div>

              <div className="space-y-1">
                <span className="block text-xs text-slate-500">Spacing</span>
                <div className="grid grid-cols-3 border border-slate-200 bg-slate-100 p-0.5">
                  {(
                    [
                      { value: 'compact', label: 'Tight' },
                      { value: 'standard', label: 'Std' },
                      { value: 'large', label: 'Airy' },
                    ] as Array<{ value: PageDensityScale; label: string }>
                  ).map((opt) => (
                    <button
                      key={opt.value}
                      type="button"
                      onClick={() =>
                        onUpdatePage((prev) => ({
                          ...prev,
                          densityScale: opt.value === 'standard' ? undefined : opt.value,
                        }))
                      }
                      className={`py-1 text-[10.5px] font-medium transition-colors cursor-pointer ${
                        (page.densityScale ?? 'standard') === opt.value
                          ? 'bg-slate-900 text-white'
                          : 'text-slate-600 hover:text-slate-900'
                      }`}
                    >
                      {opt.label}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {/* Vertical Page Fit (Top / Stretch Page / Spread / Center) */}
            <div className="space-y-1">
              <span className="block text-[11px] text-slate-500">Page Vertical Fill</span>
              <div className="grid grid-cols-4 border border-slate-200 bg-slate-100 p-0.5 rounded-sm">
                {(
                  [
                    { value: 'top', label: 'Top', hint: 'Stack rows naturally from the top' },
                    {
                      value: 'stretch',
                      label: 'Stretch',
                      hint: 'Stretch cards vertically to fill the full page',
                    },
                    {
                      value: 'distribute',
                      label: 'Spread',
                      hint: 'Evenly spread space between rows top-to-bottom',
                    },
                    { value: 'center', label: 'Center', hint: 'Center short forms vertically' },
                  ] as Array<{ value: PageVerticalLayout; label: string; hint: string }>
                ).map((opt) => (
                  <button
                    key={opt.value}
                    type="button"
                    title={opt.hint}
                    onClick={() =>
                      onUpdatePage((prev) => ({
                        ...prev,
                        verticalLayout: opt.value === 'top' ? undefined : opt.value,
                      }))
                    }
                    className={`py-1 text-[10.5px] font-medium transition-colors cursor-pointer ${
                      (page.verticalLayout ?? 'top') === opt.value
                        ? 'bg-slate-900 text-white'
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Custom Row Gap */}
            <div className="space-y-0.5">
              <div className="flex items-center justify-between text-[10.5px] text-slate-500">
                <span>Row Gap</span>
                <div className="flex items-center gap-1.5">
                  <span className="font-mono tabular-nums text-slate-700">
                    {page.rowGapPt ?? 12}pt
                  </span>
                  {page.rowGapPt !== undefined && (
                    <button
                      type="button"
                      onClick={() => onUpdatePage((prev) => ({ ...prev, rowGapPt: undefined }))}
                      className="text-[10px] text-slate-500 hover:text-slate-900 underline cursor-pointer"
                    >
                      Auto
                    </button>
                  )}
                </div>
              </div>
              <input
                type="range"
                min={4}
                max={32}
                step={2}
                aria-label="Page row gap"
                value={page.rowGapPt ?? 12}
                onChange={(e) =>
                  onUpdatePage((prev) => ({
                    ...prev,
                    rowGapPt: Number(e.target.value),
                  }))
                }
                className="w-full accent-slate-900 cursor-pointer"
              />
            </div>

            {/* Watermark & Rubber Stamp Studio */}
            <div className="space-y-1.5 pt-1 border-t border-slate-100">
              <div className="flex items-center justify-between gap-2">
                <span className="text-[11px] font-medium text-slate-600">
                  Watermark &amp; Stamp
                </span>
                {page.watermark?.trim() && (
                  <button
                    type="button"
                    onClick={() =>
                      onUpdatePage((prev) => ({
                        ...prev,
                        watermark: undefined,
                        watermarkStyle: undefined,
                      }))
                    }
                    className="text-[10px] text-slate-500 hover:text-red-700 underline cursor-pointer"
                  >
                    Clear
                  </button>
                )}
              </div>

              <div className="flex flex-wrap gap-1">
                {STAMP_PRESETS.map((preset) => {
                  const isActive = (page.watermark ?? '') === preset.text;
                  return (
                    <button
                      key={preset.label}
                      type="button"
                      onClick={() =>
                        onUpdatePage((prev) => ({
                          ...prev,
                          watermark: preset.text || undefined,
                          watermarkStyle: preset.text ? preset.style : undefined,
                        }))
                      }
                      className={`px-1.5 py-0.5 text-[10px] font-medium rounded border transition-colors cursor-pointer inline-flex items-center gap-1 ${
                        isActive
                          ? 'bg-slate-900 text-white border-slate-900'
                          : 'bg-white text-slate-600 border-slate-200 hover:border-slate-500 hover:text-slate-900'
                      }`}
                    >
                      {preset.style?.color && !isActive && (
                        <span
                          className="w-1.5 h-1.5 rounded-full shrink-0"
                          style={{ backgroundColor: preset.style.color }}
                        />
                      )}
                      {preset.label}
                    </button>
                  );
                })}
              </div>

              <input
                type="text"
                maxLength={40}
                value={page.watermark ?? ''}
                placeholder="Custom watermark or stamp text…"
                aria-label="Page watermark text"
                onChange={(e) =>
                  onUpdatePage((prev) => ({
                    ...prev,
                    watermark: e.target.value || undefined,
                  }))
                }
                className="w-full px-2 py-1 text-xs rounded border border-slate-200 bg-white text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-slate-900"
              />

              {page.watermark?.trim() && (
                <div className="p-2 rounded bg-slate-50 border border-slate-200/90 space-y-2">
                  {/* Placement */}
                  <div className="grid grid-cols-4 border border-slate-200 bg-white p-0.5 rounded-sm">
                    {(
                      [
                        { value: 'diagonal', label: 'Diag' },
                        { value: 'stamp_top_right', label: 'Top' },
                        { value: 'stamp_bottom_right', label: 'Bot' },
                        { value: 'tiled', label: 'Tile' },
                      ] as Array<{ value: WatermarkVariant; label: string }>
                    ).map((opt) => {
                      const active = (page.watermarkStyle?.variant ?? 'diagonal') === opt.value;
                      return (
                        <button
                          key={opt.value}
                          type="button"
                          onClick={() =>
                            onUpdatePage((prev) => ({
                              ...prev,
                              watermarkStyle: {
                                ...prev.watermarkStyle,
                                variant: opt.value,
                                framed:
                                  opt.value === 'stamp_top_right' ||
                                  opt.value === 'stamp_bottom_right'
                                    ? (prev.watermarkStyle?.framed ?? true)
                                    : prev.watermarkStyle?.framed,
                              },
                            }))
                          }
                          className={`py-0.5 text-[10px] font-medium cursor-pointer ${
                            active
                              ? 'bg-slate-900 text-white'
                              : 'text-slate-600 hover:text-slate-900'
                          }`}
                        >
                          {opt.label}
                        </button>
                      );
                    })}
                  </div>

                  {/* Size + Frame Toggle */}
                  <div className="flex items-center justify-between gap-2">
                    <div className="inline-flex border border-slate-200 bg-white p-0.5 rounded-sm">
                      {(['sm', 'md', 'lg'] as WatermarkSize[]).map((sz) => (
                        <button
                          key={sz}
                          type="button"
                          onClick={() =>
                            onUpdatePage((prev) => ({
                              ...prev,
                              watermarkStyle: { ...prev.watermarkStyle, size: sz },
                            }))
                          }
                          className={`px-2 py-0.5 text-[10px] font-medium uppercase cursor-pointer ${
                            (page.watermarkStyle?.size ?? 'md') === sz
                              ? 'bg-slate-900 text-white'
                              : 'text-slate-600 hover:text-slate-900'
                          }`}
                        >
                          {sz}
                        </button>
                      ))}
                    </div>

                    {(page.watermarkStyle?.variant ?? 'diagonal') !== 'tiled' && (
                      <label className="inline-flex items-center gap-1 text-[10.5px] text-slate-700 cursor-pointer">
                        <input
                          type="checkbox"
                          checked={
                            page.watermarkStyle?.framed ??
                            (page.watermarkStyle?.variant === 'stamp_top_right' ||
                              page.watermarkStyle?.variant === 'stamp_bottom_right')
                          }
                          onChange={(e) =>
                            onUpdatePage((prev) => ({
                              ...prev,
                              watermarkStyle: { ...prev.watermarkStyle, framed: e.target.checked },
                            }))
                          }
                          className="accent-slate-900 cursor-pointer"
                        />
                        Stamp Border
                      </label>
                    )}
                  </div>

                  {/* Ink Color Swatches + Custom Color */}
                  <div className="flex items-center justify-between gap-1.5">
                    <span className="text-[10.5px] text-slate-500">Ink</span>
                    <div className="flex items-center gap-1">
                      {STAMP_INK_SWATCHES.map((sw) => {
                        const active = (page.watermarkStyle?.color ?? undefined) === sw.hex;
                        return (
                          <button
                            key={sw.label}
                            type="button"
                            title={sw.label}
                            aria-label={`Watermark color ${sw.label}`}
                            onClick={() =>
                              onUpdatePage((prev) => ({
                                ...prev,
                                watermarkStyle: { ...prev.watermarkStyle, color: sw.hex },
                              }))
                            }
                            className={`w-4 h-4 rounded-full border cursor-pointer flex items-center justify-center ${
                              active ? 'ring-2 ring-slate-900 ring-offset-1' : 'border-slate-300'
                            }`}
                            style={{
                              backgroundColor: sw.hex ?? '#FFFFFF',
                            }}
                          >
                            {!sw.hex && (
                              <span className="text-[8px] font-bold text-slate-600">A</span>
                            )}
                          </button>
                        );
                      })}
                      <input
                        type="color"
                        aria-label="Custom watermark color"
                        value={page.watermarkStyle?.color ?? '#B91C1C'}
                        onChange={(e) =>
                          onUpdatePage((prev) => ({
                            ...prev,
                            watermarkStyle: { ...prev.watermarkStyle, color: e.target.value },
                          }))
                        }
                        className="w-4 h-4 p-0 border-0 bg-transparent cursor-pointer"
                      />
                    </div>
                  </div>

                  {/* Opacity Slider */}
                  <div className="space-y-0.5">
                    <div className="flex items-center justify-between text-[10px] text-slate-500">
                      <span>Opacity</span>
                      <span className="font-mono tabular-nums">
                        {Math.round(
                          (page.watermarkStyle?.opacity ??
                            (page.watermarkStyle?.variant === 'stamp_top_right' ||
                            page.watermarkStyle?.variant === 'stamp_bottom_right'
                              ? 0.34
                              : 0.08)) * 100,
                        )}
                        %
                      </span>
                    </div>
                    <input
                      type="range"
                      min={4}
                      max={50}
                      step={2}
                      aria-label="Watermark opacity"
                      value={Math.round(
                        (page.watermarkStyle?.opacity ??
                          (page.watermarkStyle?.variant === 'stamp_top_right' ||
                          page.watermarkStyle?.variant === 'stamp_bottom_right'
                            ? 0.34
                            : 0.08)) * 100,
                      )}
                      onChange={(e) =>
                        onUpdatePage((prev) => ({
                          ...prev,
                          watermarkStyle: {
                            ...prev.watermarkStyle,
                            opacity: Number(e.target.value) / 100,
                          },
                        }))
                      }
                      className="w-full accent-slate-900 cursor-pointer"
                    />
                  </div>
                </div>
              )}
            </div>

            <div className="space-y-1">
              <label
                className={`flex items-center justify-between gap-2 px-2.5 py-2 border border-slate-200 transition-colors ${
                  supportsHeroPhoto
                    ? 'cursor-pointer hover:border-slate-400'
                    : 'opacity-55 cursor-not-allowed bg-slate-50'
                }`}
              >
                <span className="text-xs text-slate-700">Show Hero Photo Banner</span>
                <input
                  type="checkbox"
                  checked={page.showHeroPhoto}
                  disabled={!supportsHeroPhoto}
                  onChange={(e) =>
                    onUpdatePage((prev) => ({
                      ...prev,
                      showHeroPhoto: e.target.checked,
                    }))
                  }
                  className="accent-slate-900 cursor-pointer disabled:cursor-not-allowed"
                />
              </label>
              {!supportsHeroPhoto && (
                <p className="text-[10.5px] text-slate-400">
                  Available on Photo Hero and Dark Emblem headers.
                </p>
              )}
            </div>
          </CompactAccordion>

          {/* Visual Header & Footer Style Pickers */}
          <CompactAccordion title="Header & Footer" defaultOpen={false}>
            <HeaderStylePicker
              value={page.headerStyle}
              palette={resolvePageTheme(packTheme, page).palette}
              totalPages={totalPages}
              onChange={(headerStyle) =>
                onUpdatePage((prev) => ({
                  ...prev,
                  headerStyle,
                }))
              }
              onApplyAll={onApplyHeaderStyleAll}
            />

            <FooterStylePicker
              value={page.footerStyle}
              palette={resolvePageTheme(packTheme, page).palette}
              totalPages={totalPages}
              onChange={(footerStyle) =>
                onUpdatePage((prev) => ({
                  ...prev,
                  footerStyle,
                }))
              }
              onApplyAll={onApplyFooterStyleAll}
            />
          </CompactAccordion>

          {/* Quick Card Outline */}
          <CompactAccordion
            title="Cards on Page"
            badge={`${cardsOnPage.length}`}
            defaultOpen
            action={
              <button
                type="button"
                onClick={onAddRow}
                className="inline-flex items-center gap-1 px-1.5 py-0.5 text-[10.5px] font-medium rounded bg-slate-900 text-white hover:bg-slate-800 transition-colors cursor-pointer"
              >
                <Plus className="w-3 h-3" strokeWidth={2} />
                Row
              </button>
            }
          >
            {cardsOnPage.length === 0 ? (
              <div className="p-4 border border-dashed border-slate-200 text-center space-y-2">
                <p className="text-xs text-slate-500">No cards on this page yet.</p>
                <button
                  type="button"
                  onClick={onAddRow}
                  className="inline-flex items-center gap-1 px-2.5 py-1 text-xs font-medium border border-slate-300 text-slate-700 hover:border-slate-900 hover:text-slate-900 cursor-pointer"
                >
                  <Plus className="w-3 h-3" />
                  Add First Section
                </button>
              </div>
            ) : (
              <div className="divide-y divide-slate-100 border border-slate-200">
                {cardsOnPage.map(({ rowId, rowNum, colIndex, colSpan, card }) => {
                  const primaryLabel = card.title || formatBlockLabel(card.blocks[0]?.type);
                  const subtitleLabel = card.title
                    ? formatBlockLabel(card.blocks[0]?.type)
                    : undefined;
                  return (
                    <div
                      key={card.id}
                      role="button"
                      tabIndex={0}
                      onClick={() =>
                        onSelect({
                          rowId,
                          colIndex,
                          cardId: card.id,
                          blockIndex: 0,
                        })
                      }
                      onKeyDown={(e) => {
                        if (e.key === 'Enter' || e.key === ' ') {
                          e.preventDefault();
                          onSelect({
                            rowId,
                            colIndex,
                            cardId: card.id,
                            blockIndex: 0,
                          });
                        }
                      }}
                      className="group w-full flex items-center justify-between gap-2 px-2.5 py-2 text-left text-xs text-slate-700 hover:bg-slate-50 transition-colors cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-slate-500"
                    >
                      <div className="min-w-0 flex items-center gap-2">
                        <span className="font-mono text-[10px] text-slate-400 shrink-0">
                          R{rowNum}
                        </span>
                        <div className="min-w-0">
                          <span className="block truncate font-medium text-slate-800">
                            {primaryLabel}
                          </span>
                          {subtitleLabel && (
                            <span className="block truncate text-[10.5px] text-slate-400">
                              {subtitleLabel}
                              {card.blocks.length > 1 ? ` +${card.blocks.length - 1}` : ''}
                            </span>
                          )}
                        </div>
                      </div>
                      <div className="flex items-center gap-1 shrink-0">
                        <div className="flex items-center gap-0.5 opacity-0 group-hover:opacity-100 group-focus-within:opacity-100 transition-opacity">
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              onDuplicateCard(rowId, colIndex, card.id);
                            }}
                            title="Duplicate card"
                            aria-label={`Duplicate ${primaryLabel}`}
                            className="p-1 text-slate-400 hover:text-slate-900 hover:bg-slate-200/70 cursor-pointer"
                          >
                            <Copy className="w-3 h-3" strokeWidth={1.75} />
                          </button>
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              onDeleteCard(rowId, colIndex, card.id);
                            }}
                            title="Delete card"
                            aria-label={`Delete ${primaryLabel}`}
                            className="p-1 text-slate-400 hover:text-red-700 hover:bg-red-50 cursor-pointer"
                          >
                            <Trash2 className="w-3 h-3" strokeWidth={1.75} />
                          </button>
                        </div>
                        <span className="text-[10.5px] font-mono text-slate-400">{colSpan}/12</span>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </CompactAccordion>

          {/* Saved Card Snippets */}
          <CompactAccordion title="Saved Snippets" badge={`${snippets.length}`} defaultOpen={false}>
            <div className="space-y-1">
              {snippets.map((snippet) => (
                <div
                  key={snippet.id}
                  className="flex items-center justify-between gap-1.5 px-2 py-1 rounded border border-slate-200 bg-white text-xs"
                >
                  <button
                    type="button"
                    onClick={() => onInsertSnippet(snippet)}
                    className="flex-1 text-left font-medium text-slate-700 hover:text-slate-900 truncate cursor-pointer"
                    title={`Insert ${snippet.name}`}
                  >
                    + {snippet.name}
                  </button>
                  {!snippet.builtIn && (
                    <button
                      type="button"
                      onClick={() => onDeleteSnippet(snippet.id)}
                      aria-label={`Delete snippet ${snippet.name}`}
                      className="p-0.5 text-slate-400 hover:text-red-700 cursor-pointer"
                    >
                      <Trash2 className="w-3 h-3" />
                    </button>
                  )}
                </div>
              ))}
            </div>
          </CompactAccordion>
        </div>

        {/* Pinned Page Actions Footer */}
        <div className="shrink-0 p-2 border-t border-slate-200 bg-slate-50/80">
          {confirmingDeletePage ? (
            <div className="space-y-1.5">
              <p className="text-[11px] text-slate-700">
                Delete <span className="font-semibold">{page.title}</span>?
              </p>
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => {
                    setConfirmingDeletePage(false);
                    onDeletePage();
                  }}
                  className="flex-1 py-1.5 text-xs font-medium bg-red-700 text-white hover:bg-red-800 transition-colors cursor-pointer"
                >
                  Confirm Delete
                </button>
                <button
                  type="button"
                  onClick={() => setConfirmingDeletePage(false)}
                  className="flex-1 py-1.5 text-xs font-medium border border-slate-300 bg-white text-slate-700 hover:text-slate-900 transition-colors cursor-pointer"
                >
                  Cancel
                </button>
              </div>
            </div>
          ) : (
            <div className={totalPages > 1 ? 'grid grid-cols-2 gap-2' : ''}>
              <button
                type="button"
                onClick={onDuplicatePage}
                className="w-full inline-flex items-center justify-center gap-1.5 py-1.5 text-xs text-slate-700 border border-slate-200 bg-white hover:border-slate-400 hover:text-slate-900 transition-colors cursor-pointer"
              >
                <Copy className="w-3.5 h-3.5" strokeWidth={1.6} />
                Duplicate Page
              </button>
              {totalPages > 1 && (
                <button
                  type="button"
                  onClick={() => setConfirmingDeletePage(true)}
                  className="w-full inline-flex items-center justify-center gap-1.5 py-1.5 text-xs text-red-700 border border-red-200 bg-white hover:bg-red-50 transition-colors cursor-pointer"
                >
                  <Trash2 className="w-3.5 h-3.5" strokeWidth={1.6} />
                  Delete Page
                </button>
              )}
            </div>
          )}
        </div>
      </aside>
    );
  }

  /* ------------------------------------------------------------------------ */
  /*  Selected Card & Block Property Inspector                                */
  /* ------------------------------------------------------------------------ */
  const updateCard = (updater: (prev: SectionCard) => SectionCard) =>
    onUpdateCard(selection.rowId, selection.colIndex, selection.cardId, updater);

  const updateBlock = (updater: (prev: FormBlock) => FormBlock) =>
    onUpdateBlock(selection.rowId, selection.colIndex, selection.cardId, safeBlockIndex, updater);

  return (
    <aside className="w-full lg:w-[264px] xl:w-[280px] shrink-0 bg-white lg:border-l border-slate-200 flex flex-col h-full">
      {/* Sticky Card Inspector Header */}
      <div className="shrink-0 px-3 py-1.5 border-b border-slate-200 bg-slate-50 flex items-center justify-between gap-2">
        <button
          type="button"
          onClick={() => onSelect(null)}
          className="inline-flex items-center gap-1 text-xs font-medium text-slate-600 hover:text-slate-900 transition-colors cursor-pointer"
        >
          <ChevronLeft className="w-3.5 h-3.5" strokeWidth={2} />
          Page
        </button>

        <span className="text-xs font-semibold text-slate-900 truncate">Card Inspector</span>

        <div className="flex items-center gap-0.5 shrink-0">
          <button
            type="button"
            onClick={() => onDuplicateCard(selection.rowId, selection.colIndex, selection.cardId)}
            title="Duplicate card (Ctrl+D)"
            aria-label="Duplicate card"
            className="p-1 text-slate-500 hover:text-slate-900 hover:bg-slate-200/70 transition-colors cursor-pointer"
          >
            <Copy className="w-3.5 h-3.5" strokeWidth={1.75} />
          </button>
          <button
            type="button"
            onClick={() => onDeleteCard(selection.rowId, selection.colIndex, selection.cardId)}
            title="Delete card"
            aria-label="Delete card"
            className="p-1 text-slate-500 hover:text-red-700 hover:bg-red-50 transition-colors cursor-pointer"
          >
            <Trash2 className="w-3.5 h-3.5" strokeWidth={1.75} />
          </button>
        </div>
      </div>

      {/* Scrollable Card & Block Body */}
      <div className="flex-1 overflow-y-auto p-2.5 space-y-3">
        {/* Card Settings */}
        <section className="space-y-3 pb-4 border-b border-slate-200">
          <div className="space-y-1">
            <label className="block space-y-1">
              <span className="text-xs text-slate-500">Card Title</span>
              <input
                type="text"
                value={selectedCard.title ?? ''}
                placeholder="Optional section header…"
                onChange={(e) =>
                  updateCard((prev) => ({
                    ...prev,
                    title: e.target.value || undefined,
                  }))
                }
                className="w-full px-2.5 py-1.5 text-xs border border-slate-200 bg-white text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-slate-900"
              />
            </label>
            {!selectedCard.title?.trim() &&
              (selectedCard.variant === 'header_bar_card' ||
                selectedCard.variant === 'strip_bar') && (
                <p className="text-[11px] text-slate-400">
                  Header bar is hidden automatically while the title is blank.
                </p>
              )}
          </div>

          <div className="space-y-1">
            <span className="block text-xs text-slate-500">Card Variant</span>
            <div className="grid grid-cols-2 gap-1">
              {CARD_VARIANTS.map((v) => (
                <button
                  key={v.value}
                  type="button"
                  onClick={() => updateCard((prev) => ({ ...prev, variant: v.value }))}
                  className={`py-1.5 px-2 text-xs font-medium border transition-colors cursor-pointer ${
                    selectedCard.variant === v.value
                      ? 'bg-slate-900 text-white border-slate-900'
                      : 'bg-white text-slate-600 border-slate-200 hover:border-slate-400'
                  }`}
                >
                  {v.label}
                </button>
              ))}
            </div>
          </div>

          {/* Add Card Above / Below & Save Snippet */}
          <div className="grid grid-cols-3 gap-1 pt-0.5">
            <button
              type="button"
              onClick={() =>
                onAddCardRelative(selection.rowId, selection.colIndex, selection.cardId, 'above')
              }
              className="py-1 px-1.5 text-[11px] font-medium border border-slate-200 bg-white text-slate-700 hover:border-slate-900 cursor-pointer"
            >
              + Above
            </button>
            <button
              type="button"
              onClick={() =>
                onAddCardRelative(selection.rowId, selection.colIndex, selection.cardId, 'below')
              }
              className="py-1 px-1.5 text-[11px] font-medium border border-slate-200 bg-white text-slate-700 hover:border-slate-900 cursor-pointer"
            >
              + Below
            </button>
            <button
              type="button"
              onClick={() => {
                onSaveSnippet(selectedCard.title?.trim() || 'Saved Card', selectedCard);
                setSnippetSavedMsg(true);
                window.setTimeout(() => setSnippetSavedMsg(false), 1800);
              }}
              className="py-1 px-1.5 text-[11px] font-medium border border-slate-200 bg-slate-50 text-slate-700 hover:border-slate-900 cursor-pointer"
              title="Save this card as a reusable snippet"
            >
              {snippetSavedMsg ? 'Saved!' : 'Save Snip'}
            </button>
          </div>

          {/* Per-Card Style Overrides */}
          <CompactAccordion
            title="Card Style"
            badge={selectedCard.style ? 'Custom' : undefined}
            defaultOpen={Boolean(selectedCard.style)}
            action={
              selectedCard.style ? (
                <button
                  type="button"
                  onClick={() => updateCard((prev) => ({ ...prev, style: undefined }))}
                  className="text-[10.5px] text-amber-700 hover:text-amber-900 underline cursor-pointer"
                >
                  Reset
                </button>
              ) : undefined
            }
          >
            <div className="grid grid-cols-2 gap-2">
              <label className="flex items-center justify-between gap-1.5 px-2 py-1 border border-slate-200 bg-white text-[11px] text-slate-600 cursor-pointer">
                <span>Accent</span>
                <input
                  type="color"
                  aria-label="Card accent color"
                  value={selectedCard.style?.accentColor ?? '#0D9488'}
                  onChange={(e) =>
                    updateCard((prev) => ({
                      ...prev,
                      style: { ...prev.style, accentColor: e.target.value },
                    }))
                  }
                  className="w-4 h-4 p-0 border-0 bg-transparent cursor-pointer"
                />
              </label>
              <label className="flex items-center justify-between gap-1.5 px-2 py-1 border border-slate-200 bg-white text-[11px] text-slate-600 cursor-pointer">
                <span>Header</span>
                <input
                  type="color"
                  aria-label="Card header color"
                  value={selectedCard.style?.headerBg ?? '#0F172A'}
                  onChange={(e) =>
                    updateCard((prev) => ({
                      ...prev,
                      style: { ...prev.style, headerBg: e.target.value },
                    }))
                  }
                  className="w-4 h-4 p-0 border-0 bg-transparent cursor-pointer"
                />
              </label>
            </div>
            <div className="flex items-center justify-between gap-2">
              <label className="flex items-center gap-1.5 text-[11px] text-slate-700 cursor-pointer">
                <input
                  type="checkbox"
                  checked={selectedCard.style?.showBorder ?? selectedCard.variant !== 'frameless'}
                  onChange={(e) =>
                    updateCard((prev) => ({
                      ...prev,
                      style: { ...prev.style, showBorder: e.target.checked },
                    }))
                  }
                  className="accent-slate-900 cursor-pointer"
                />
                Border
              </label>
              <div className="flex items-center gap-1">
                <span className="text-[10.5px] text-slate-500">Pad:</span>
                {[6, 10, 14, 18].map((pt) => (
                  <button
                    key={pt}
                    type="button"
                    onClick={() =>
                      updateCard((prev) => ({
                        ...prev,
                        style: { ...prev.style, paddingPt: pt === 10 ? undefined : pt },
                      }))
                    }
                    className={`px-1.5 py-0.5 text-[10.5px] border cursor-pointer ${
                      (selectedCard.style?.paddingPt ?? 10) === pt
                        ? 'bg-slate-900 text-white border-slate-900'
                        : 'bg-white text-slate-600 border-slate-200 hover:text-slate-900'
                    }`}
                  >
                    {pt}
                  </button>
                ))}
              </div>
            </div>
          </CompactAccordion>

          {/* Move / Copy Card to Another Page */}
          <CompactAccordion title="Move / Copy Page" defaultOpen={false}>
            <div className="flex items-center gap-1">
              <select
                aria-label="Target page for card"
                value={cardTargetPage}
                onChange={(e) => setCardTargetPage(e.target.value)}
                className="flex-1 min-w-0 px-2 py-1 text-xs border border-slate-200 bg-white cursor-pointer"
              >
                <option value="">Select page…</option>
                {Array.from({ length: totalPages }).map((_, idx) => (
                  <option key={idx} value={idx}>
                    Page {idx + 1}
                    {idx === pageIndex ? ' (current)' : ''}
                  </option>
                ))}
                <option value={totalPages}>+ New Page {totalPages + 1}</option>
              </select>
              <button
                type="button"
                disabled={cardTargetPage === '' || Number(cardTargetPage) === pageIndex}
                onClick={() => {
                  const target = Number(cardTargetPage);
                  setCardTargetPage('');
                  onMoveOrCopyCardToPage(
                    selection.rowId,
                    selection.colIndex,
                    selection.cardId,
                    target,
                    'move',
                  );
                }}
                className="px-2 py-1 text-[11px] font-medium border border-slate-200 bg-white text-slate-700 hover:border-slate-900 disabled:opacity-40 cursor-pointer"
              >
                Move
              </button>
              <button
                type="button"
                disabled={cardTargetPage === ''}
                onClick={() => {
                  const target = Number(cardTargetPage);
                  setCardTargetPage('');
                  onMoveOrCopyCardToPage(
                    selection.rowId,
                    selection.colIndex,
                    selection.cardId,
                    target,
                    'copy',
                  );
                }}
                className="px-2 py-1 text-[11px] font-medium bg-slate-900 text-white hover:bg-slate-800 disabled:opacity-40 cursor-pointer"
              >
                Copy
              </button>
            </div>
          </CompactAccordion>

          {/* Block Selector inside Card + Add Block */}
          <div className="space-y-1.5 pt-1">
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs text-slate-500">
                Blocks in Card ({selectedCard.blocks.length})
              </span>
              <select
                value=""
                aria-label="Add block to card"
                onChange={(e) => {
                  if (!e.target.value) return;
                  onAddBlockToCard(
                    selection.rowId,
                    selection.colIndex,
                    selection.cardId,
                    e.target.value as FormBlockType,
                  );
                }}
                className="text-xs font-medium text-slate-900 bg-slate-100 border border-slate-200 px-1.5 py-0.5 cursor-pointer"
              >
                <option value="">+ Add Block…</option>
                {FORM_BLOCK_CATALOG.map((item) => (
                  <option key={item.type} value={item.type}>
                    {item.label}
                  </option>
                ))}
              </select>
            </div>

            <div className="flex flex-wrap gap-1">
              {selectedCard.blocks.map((blk, idx) => (
                <button
                  key={idx}
                  type="button"
                  onClick={() => onSelect({ ...selection, blockIndex: idx })}
                  className={`px-2 py-1 text-[11px] font-medium border transition-colors cursor-pointer ${
                    idx === safeBlockIndex
                      ? 'bg-slate-900 text-white border-slate-900'
                      : 'bg-slate-50 text-slate-600 border-slate-200 hover:border-slate-400'
                  }`}
                >
                  {idx + 1}. {formatBlockLabel(blk.type)}
                </button>
              ))}
            </div>
          </div>
        </section>

        {/* Active Block Controls Header */}
        <div className="flex items-center justify-between gap-2">
          <span className="text-xs font-semibold text-slate-900">
            {formatBlockLabel(selectedBlock.type)}
          </span>
          <div className="flex items-center gap-0.5">
            <button
              type="button"
              onClick={() => {
                updateCard((prev) => duplicateBlockAt(prev, safeBlockIndex));
                onSelect({ ...selection, blockIndex: safeBlockIndex + 1 });
              }}
              title="Duplicate block"
              aria-label="Duplicate block"
              className="p-1 text-slate-500 hover:text-slate-900 hover:bg-slate-100 cursor-pointer"
            >
              <Copy className="w-3.5 h-3.5" strokeWidth={1.75} />
            </button>
            {selectedCard.blocks.length > 1 && (
              <>
                <button
                  type="button"
                  disabled={safeBlockIndex === 0}
                  onClick={() => {
                    updateCard((prev) => moveBlockAt(prev, safeBlockIndex, -1));
                    onSelect({ ...selection, blockIndex: safeBlockIndex - 1 });
                  }}
                  title="Move block up"
                  aria-label="Move block up"
                  className="p-1 text-slate-500 hover:text-slate-900 hover:bg-slate-100 disabled:opacity-35 disabled:cursor-not-allowed cursor-pointer"
                >
                  <ArrowUp className="w-3.5 h-3.5" strokeWidth={1.75} />
                </button>
                <button
                  type="button"
                  disabled={safeBlockIndex >= selectedCard.blocks.length - 1}
                  onClick={() => {
                    updateCard((prev) => moveBlockAt(prev, safeBlockIndex, 1));
                    onSelect({ ...selection, blockIndex: safeBlockIndex + 1 });
                  }}
                  title="Move block down"
                  aria-label="Move block down"
                  className="p-1 text-slate-500 hover:text-slate-900 hover:bg-slate-100 disabled:opacity-35 disabled:cursor-not-allowed cursor-pointer"
                >
                  <ArrowDown className="w-3.5 h-3.5" strokeWidth={1.75} />
                </button>
                <button
                  type="button"
                  onClick={() =>
                    onDeleteBlock(
                      selection.rowId,
                      selection.colIndex,
                      selection.cardId,
                      safeBlockIndex,
                    )
                  }
                  className="ml-1 text-xs text-red-700 hover:underline cursor-pointer"
                >
                  Remove
                </button>
              </>
            )}
          </div>
        </div>

        <BlockInspector
          selectedBlock={selectedBlock}
          updateBlock={updateBlock}
          usedFieldNames={usedFieldNames}
        />
      </div>
    </aside>
  );
}
