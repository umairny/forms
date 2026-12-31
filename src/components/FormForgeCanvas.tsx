import { memo, useEffect, useRef, useState, type CSSProperties } from 'react';
import {
  ArrowDown,
  ArrowRightToLine,
  ArrowUp,
  ChevronLeft,
  ChevronRight,
  Copy,
  Maximize2,
  Minus,
  Pencil,
  Play,
  Plus,
  RotateCcw,
  Scissors,
  SlidersHorizontal,
  Trash2,
} from 'lucide-react';
import {
  FORM_BLOCK_CATALOG,
  QUICK_SECTION_PRESETS,
  type QuickSectionPresetId,
} from '../data/formPackPresets';
import {
  BLOCK_METRICS_PT,
  DOCUMENT_LAYOUT,
  estimatePageFill,
  FOOTER_HEIGHT_PT,
  HEADER_HEIGHT_PT,
} from '../lib/layout/documentLayout';
import { recalculatePageFillValues } from '../lib/fillCalc';
import type { RowSplitPreset } from '../lib/packOps';
import type { SavedCardSnippet } from '../lib/storage/snippetStore';
import { buildFooterChrome } from '../lib/layout/chromeLayout';
import { ChromeLayerView } from './canvas/ChromeLayer';
import { CanvasBlock } from './canvas/CanvasBlock';
import { PageHeader } from './canvas/PageHeader';
import {
  getPageDensityScale,
  getPageDimensionsPt,
  getPageMarginXPt,
  resolvePageTheme,
  type BrandTheme,
  type ColSpan,
  type FormBlock,
  type FormBlockType,
  type FormPage,
  type GridRow,
  type RowVerticalAlign,
  type SectionCard,
  type SectionCardVariant,
} from '../types/formPack';

export interface SelectedCardTarget {
  rowId: string;
  colIndex: number;
  cardId: string;
  blockIndex: number;
}

export type { RowSplitPreset };

interface FormForgeCanvasProps {
  packTheme: BrandTheme;
  page: FormPage;
  pageIndex: number;
  totalPages: number;
  zoom: number;
  selection: SelectedCardTarget | null;
  selectedCardIds: ReadonlySet<string>;
  onChangeZoom: (nextZoom: number) => void;
  onChangePage: (nextIndex: number) => void;
  onSelect: (next: SelectedCardTarget | null, additive?: boolean) => void;
  onUpdatePageMeta: (patch: Partial<Pick<FormPage, 'title' | 'subtitle'>>) => void;
  onAddRow: () => void;
  onAddQuickSection: (presetId: QuickSectionPresetId) => void;
  onInsertRowAt: (index: number) => void;
  onDuplicateRow: (rowIndex: number) => void;
  onMoveRow: (rowIndex: number, direction: -1 | 1) => void;
  onMoveRowToPage: (rowIndex: number, targetPageIndex: number) => void;
  onUpdateRow: (rowIndex: number, updater: (row: GridRow) => GridRow) => void;
  onResizeRowColumns: (rowIndex: number, dividerIndex: number, deltaCols: number) => void;
  onDeleteRow: (rowIndex: number) => void;
  onChangeRowSplit: (rowIndex: number, split: RowSplitPreset) => void;
  onMoveCard: (rowId: string, colIndex: number, cardId: string, direction: -1 | 1) => void;
  onAddCardRelative: (
    rowId: string,
    colIndex: number,
    cardId: string,
    position: 'above' | 'below',
  ) => void;
  onDropCard: (
    from: { rowId: string; colIndex: number; cardId: string },
    to: { rowId: string; colIndex: number; beforeCardId?: string },
  ) => void;
  onDuplicateCard: (rowId: string, colIndex: number, cardId: string) => void;
  onDeleteCard: (rowId: string, colIndex: number, cardId: string) => void;
  onAddBlockToCard: (
    rowId: string,
    colIndex: number,
    cardId: string,
    blockType: FormBlockType,
  ) => void;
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
  onBulkVariant: (variant: SectionCardVariant) => void;
  onBulkMove: (direction: -1 | 1) => void;
  onBulkSplit: (split: RowSplitPreset) => void;
  onBulkAlign: (align: RowVerticalAlign) => void;
  onBulkCopy: () => void;
  onBulkDelete: () => void;
  onClearSelection: () => void;
  snippets: SavedCardSnippet[];
  onInsertSnippet: (snippet: SavedCardSnippet) => void;
  onOpenInspector?: () => void;
}

const COL_SPAN_CLASS: Record<ColSpan, string> = {
  1: 'col-span-1',
  2: 'col-span-2',
  3: 'col-span-3',
  4: 'col-span-4',
  5: 'col-span-5',
  6: 'col-span-6',
  7: 'col-span-7',
  8: 'col-span-8',
  9: 'col-span-9',
  10: 'col-span-10',
  11: 'col-span-11',
  12: 'col-span-12',
};

const SPLIT_OPTIONS: RowSplitPreset[] = [
  '12',
  '6+6',
  '7+5',
  '5+7',
  '8+4',
  '4+8',
  '4+4+4',
  '3+3+3+3',
];

const GAP_PRESETS = [0, 8, 12, 18, 24] as const;

function getRowSplitKey(spans: number[]): string {
  return spans.join('+');
}

export const FormForgeCanvas = memo(function FormForgeCanvas({
  packTheme,
  page,
  pageIndex,
  totalPages,
  zoom,
  selection,
  selectedCardIds,
  onChangeZoom,
  onChangePage,
  onSelect,
  onUpdatePageMeta,
  onAddRow,
  onAddQuickSection,
  onInsertRowAt,
  onDuplicateRow,
  onMoveRow,
  onMoveRowToPage,
  onUpdateRow,
  onResizeRowColumns,
  onDeleteRow,
  onChangeRowSplit,
  onMoveCard,
  onAddCardRelative,
  onDropCard,
  onDuplicateCard,
  onDeleteCard,
  onAddBlockToCard,
  onUpdateCard,
  onUpdateBlock,
  onBulkVariant,
  onBulkMove,
  onBulkSplit,
  onBulkAlign,
  onBulkCopy,
  onBulkDelete,
  onClearSelection,
  snippets,
  onInsertSnippet,
  onOpenInspector,
}: FormForgeCanvasProps) {
  const [openAddMenuCardId, setOpenAddMenuCardId] = useState<string | null>(null);
  const [openRowOptionsId, setOpenRowOptionsId] = useState<string | null>(null);
  const [fillMode, setFillMode] = useState(false);
  const [fillValues, setFillValues] = useState<Record<string, string>>({});
  const [fillChecks, setFillChecks] = useState<Record<string, boolean>>({});
  const hasFillData = Object.keys(fillValues).length > 0 || Object.keys(fillChecks).length > 0;
  const handleSetFillValue = (key: string, value: string) =>
    setFillValues((prev) => recalculatePageFillValues(page, { ...prev, [key]: value }, key));
  const handleToggleFillCheck = (key: string) =>
    setFillChecks((prev) => ({ ...prev, [key]: !prev[key] }));
  const [draggedCard, setDraggedCard] = useState<{
    rowId: string;
    colIndex: number;
    cardId: string;
  } | null>(null);
  const [dropTargetCardId, setDropTargetCardId] = useState<string | null>(null);
  const deskRef = useRef<HTMLDivElement | null>(null);
  const lastObservedWidthRef = useRef<number>(0);
  const dragDividerRef = useRef<{
    rowIndex: number;
    dividerIndex: number;
    startX: number;
    appliedSteps: number;
  } | null>(null);

  const clampZoom = (v: number) => Math.min(1.25, Math.max(0.35, Number(v.toFixed(2))));

  const pageDims = getPageDimensionsPt(page);
  const pageMarginX = getPageMarginXPt(page);
  const pageDensity = getPageDensityScale(page);
  const pageFill = estimatePageFill(page);
  const contentWidthPt = pageDims.widthPt - pageMarginX * 2;

  const fitZoomToViewport = () => {
    const el = deskRef.current;
    if (!el || el.clientWidth <= 0) return;
    const horizontalPad = el.clientWidth < 640 ? 20 : 48;
    const available = Math.max(200, el.clientWidth - horizontalPad);
    const target = clampZoom(Math.min(1, available / pageDims.widthPt));
    onChangeZoom(target);
  };

  useEffect(() => {
    const el = deskRef.current;
    if (!el) return;

    const applyAutoFit = (width: number) => {
      if (width <= 0 || Math.abs(width - lastObservedWidthRef.current) < 8) return;
      lastObservedWidthRef.current = width;
      if (width < pageDims.widthPt + 48) {
        const horizontalPad = width < 640 ? 20 : 40;
        const target = clampZoom(
          Math.min(1, Math.max(200, width - horizontalPad) / pageDims.widthPt),
        );
        onChangeZoom(target);
      }
    };

    lastObservedWidthRef.current = 0;
    applyAutoFit(el.clientWidth);

    if (typeof ResizeObserver === 'undefined') return;
    const observer = new ResizeObserver((entries) => {
      const width = entries[0]?.contentRect.width ?? el.clientWidth;
      applyAutoFit(width);
    });
    observer.observe(el);
    return () => observer.disconnect();
  }, [onChangeZoom, pageDims.widthPt]);

  const startDividerDrag = (
    e: React.PointerEvent<HTMLDivElement>,
    rowIndex: number,
    dividerIndex: number,
  ) => {
    e.preventDefault();
    e.stopPropagation();
    const target = e.currentTarget;
    target.setPointerCapture(e.pointerId);
    dragDividerRef.current = {
      rowIndex,
      dividerIndex,
      startX: e.clientX,
      appliedSteps: 0,
    };
  };

  const moveDividerDrag = (e: React.PointerEvent<HTMLDivElement>) => {
    const state = dragDividerRef.current;
    if (!state) return;
    const colUnitPx = (contentWidthPt * zoom) / 12;
    const totalSteps = Math.round((e.clientX - state.startX) / Math.max(12, colUnitPx));
    const delta = totalSteps - state.appliedSteps;
    if (delta !== 0) {
      onResizeRowColumns(state.rowIndex, state.dividerIndex, delta);
      state.appliedSteps = totalSteps;
    }
  };

  const endDividerDrag = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!dragDividerRef.current) return;
    dragDividerRef.current = null;
    try {
      e.currentTarget.releasePointerCapture(e.pointerId);
    } catch {
      // pointer capture already released
    }
  };

  const theme = resolvePageTheme(packTheme, page);
  const pal = theme.palette;
  const isDark = theme.mode === 'dark';

  const cssVars = {
    '--page-bg': pal.pageBg,
    '--card-bg': pal.cardBg,
    '--card-header-bg': pal.cardHeaderBg,
    '--card-header-text': pal.cardHeaderText,
    '--border': pal.border,
    '--primary-text': pal.primaryText,
    '--muted-text': pal.mutedText,
    '--accent': pal.accent,
    '--input-fill': pal.inputFill,
    '--font-heading': `"${theme.headingFont}", sans-serif`,
    '--font-body': `"${theme.bodyFont}", sans-serif`,
  } as CSSProperties;

  const blockRadius = theme.blockRadius ?? 5;
  const inputRadius = theme.inputRadius ?? 3;
  const fontScale = theme.fontScale === 'compact' ? 0.92 : theme.fontScale === 'large' ? 1.1 : 1;
  const borderPx =
    theme.borderWeight === 'none'
      ? 0
      : theme.borderWeight === 'hairline'
        ? 0.5
        : theme.borderWeight === 'bold'
          ? 1.5
          : 1;

  const inputStyleCss: CSSProperties =
    theme.inputStyle === 'underline'
      ? {
          backgroundColor: 'transparent',
          borderBottom: isDark
            ? '1px solid color-mix(in srgb, var(--primary-text) 34%, var(--border))'
            : '1px solid var(--border)',
        }
      : theme.inputStyle === 'accent_left'
        ? {
            backgroundColor: 'var(--input-fill)',
            border: '1px solid var(--border)',
            borderLeft: '2.5px solid var(--accent)',
            borderRadius: inputRadius,
            ...(isDark ? { boxShadow: 'inset 0 1px 2px rgba(0, 0, 0, 0.28)' } : {}),
          }
        : {
            backgroundColor:
              theme.inputStyle === 'bordered_cell' ? 'var(--page-bg)' : 'var(--input-fill)',
            border: '1px solid var(--border)',
            borderRadius: inputRadius,
            ...(isDark ? { boxShadow: 'inset 0 1px 2px rgba(0, 0, 0, 0.28)' } : {}),
          };

  return (
    <section
      id="canvas-main"
      tabIndex={-1}
      className={`flex-1 min-w-0 h-full flex flex-col focus:outline-none transition-colors ${
        isDark ? 'bg-[#181E27]' : 'bg-[#E5E7EB]'
      }`}
    >
      {/* Compact Responsive Canvas Toolbar: Pagination, Mode, Add Row, Snippets, Fill Meter, Zoom */}
      <div className="min-h-8 px-2.5 py-1 bg-[#F8FAFC] border-b border-slate-200 flex flex-wrap items-center justify-between gap-1.5 shrink-0">
        <div className="flex flex-wrap items-center gap-1.5">
          <div className="flex items-center border border-slate-200 bg-white rounded-sm overflow-hidden">
            <button
              type="button"
              onClick={() => onChangePage(Math.max(0, pageIndex - 1))}
              disabled={pageIndex === 0}
              aria-label="Previous page"
              className="p-1 text-slate-700 hover:bg-slate-100 disabled:opacity-35 cursor-pointer disabled:cursor-not-allowed"
            >
              <ChevronLeft className="w-3.5 h-3.5" strokeWidth={1.75} />
            </button>
            <span className="px-1.5 sm:px-2 text-[11px] tabular-nums text-slate-800 whitespace-nowrap">
              <span className="hidden sm:inline">Page </span>
              {pageIndex + 1}/{totalPages}
            </span>
            <button
              type="button"
              onClick={() => onChangePage(Math.min(totalPages - 1, pageIndex + 1))}
              disabled={pageIndex >= totalPages - 1}
              aria-label="Next page"
              className="p-1 text-slate-700 hover:bg-slate-100 disabled:opacity-35 cursor-pointer disabled:cursor-not-allowed"
            >
              <ChevronRight className="w-3.5 h-3.5" strokeWidth={1.75} />
            </button>
          </div>

          {/* Edit / Fill Test Mode Toggle */}
          <div
            role="group"
            aria-label="Canvas mode"
            className="inline-flex items-center border border-slate-200 bg-white rounded-sm overflow-hidden shrink-0"
          >
            <button
              type="button"
              onClick={() => setFillMode(false)}
              aria-pressed={!fillMode}
              title="Edit form layout and labels"
              className={`inline-flex items-center gap-1 px-2 py-1 text-[11px] font-medium transition-colors cursor-pointer ${
                !fillMode
                  ? 'bg-slate-900 text-white'
                  : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
              }`}
            >
              <Pencil className="w-3 h-3" strokeWidth={1.75} />
              Edit
            </button>
            <button
              type="button"
              onClick={() => {
                setFillMode(true);
                onClearSelection();
                setOpenAddMenuCardId(null);
                setOpenRowOptionsId(null);
              }}
              aria-pressed={fillMode}
              title="Test-fill inputs and checkboxes directly on the page"
              className={`inline-flex items-center gap-1 px-2 py-1 text-[11px] font-medium border-l border-slate-200 transition-colors cursor-pointer ${
                fillMode
                  ? 'bg-emerald-700 text-white'
                  : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
              }`}
            >
              <Play className="w-3 h-3" strokeWidth={1.75} />
              Fill
            </button>
          </div>

          {fillMode ? (
            <>
              <span className="text-[11px] text-emerald-800 bg-emerald-50 border border-emerald-200 px-2 py-0.5 rounded-sm font-medium whitespace-nowrap">
                Test Fill Mode
              </span>
              {hasFillData && (
                <button
                  type="button"
                  onClick={() => {
                    setFillValues({});
                    setFillChecks({});
                  }}
                  className="inline-flex items-center gap-1 px-2 py-1 text-[11px] font-medium bg-white border border-slate-200 rounded-sm text-slate-700 hover:bg-slate-100 cursor-pointer whitespace-nowrap"
                >
                  <RotateCcw className="w-3 h-3" />
                  Clear
                </button>
              )}
            </>
          ) : (
            <>
              <button
                type="button"
                onClick={onAddRow}
                className="inline-flex items-center gap-1 px-2 py-1 text-[11px] font-medium bg-white border border-slate-200 rounded-sm text-slate-800 hover:bg-slate-100 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                <Plus className="w-3 h-3" strokeWidth={2} />
                <span className="hidden xs:inline">Add </span>Row
              </button>

              <select
                aria-label="Quick add section preset"
                value=""
                onChange={(e) => {
                  if (e.target.value) {
                    onAddQuickSection(e.target.value as QuickSectionPresetId);
                  }
                }}
                className="px-1.5 py-1 text-[11px] font-medium bg-white border border-slate-200 rounded-sm text-slate-700 hover:bg-slate-100 cursor-pointer max-w-[116px] sm:max-w-[136px]"
                title="Add a pre-configured section in one click"
              >
                <option value="">+ Section…</option>
                {QUICK_SECTION_PRESETS.map((preset) => (
                  <option key={preset.id} value={preset.id}>
                    {preset.label}
                  </option>
                ))}
              </select>

              <select
                aria-label="Insert saved snippet"
                value=""
                onChange={(e) => {
                  const found = snippets.find((s) => s.id === e.target.value);
                  if (found) onInsertSnippet(found);
                }}
                className="px-1.5 py-1 text-[11px] font-medium bg-white border border-slate-200 rounded-sm text-slate-700 hover:bg-slate-100 cursor-pointer max-w-[108px] sm:max-w-[128px]"
                title="Insert a saved card snippet"
              >
                <option value="">+ Snippet…</option>
                {snippets.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.name}
                  </option>
                ))}
              </select>
            </>
          )}

          {/* Live Page Fill Meter */}
          <span
            className={`inline-flex items-center gap-1 px-1.5 py-0.5 text-[10.5px] font-medium tabular-nums border rounded-sm whitespace-nowrap ${
              pageFill.hitsDensityFloor
                ? 'bg-red-50 text-red-700 border-red-200'
                : pageFill.overflows
                  ? 'bg-amber-50 text-amber-800 border-amber-300'
                  : pageFill.fillPercent >= 88
                    ? 'bg-amber-50/70 text-amber-700 border-amber-200'
                    : 'bg-emerald-50 text-emerald-800 border-emerald-200'
            }`}
            title={
              pageFill.hitsDensityFloor
                ? `Estimated ${pageFill.estimatedBodyHeightPt}pt / ${pageFill.availableBodyHeightPt}pt — exceeds PDF compression floor. Move a row to the next page or add a Page Break Before.`
                : `Estimated ${pageFill.estimatedBodyHeightPt}pt / ${pageFill.availableBodyHeightPt}pt of US Letter body height.`
            }
          >
            <span className="hidden sm:inline">Page </span>
            {pageFill.fillPercent}%<span className="hidden md:inline"> full</span>
          </span>

          <span className="hidden 2xl:inline text-[11px] text-slate-400 ml-0.5 tabular-nums">
            {pageDims.label} · {pageDims.widthPt}×{pageDims.heightPt}pt
          </span>
        </div>

        {/* Zoom 35%–125% + Fit */}
        <div className="flex items-center border border-slate-200 bg-white rounded-sm overflow-hidden shrink-0">
          <button
            type="button"
            onClick={fitZoomToViewport}
            title="Fit page to screen"
            aria-label="Fit page to screen"
            className="p-1 text-slate-600 hover:bg-slate-100 border-r border-slate-200 cursor-pointer"
          >
            <Maximize2 className="w-3 h-3" strokeWidth={1.75} />
          </button>
          <button
            type="button"
            onClick={() => onChangeZoom(clampZoom(zoom - 0.1))}
            disabled={zoom <= 0.35}
            aria-label="Zoom out"
            className="p-1 text-slate-700 hover:bg-slate-100 disabled:opacity-35 cursor-pointer disabled:cursor-not-allowed"
          >
            <Minus className="w-3 h-3" strokeWidth={1.75} />
          </button>
          <button
            type="button"
            onClick={() => onChangeZoom(1)}
            title="Reset zoom to 100%"
            aria-label="Reset zoom to 100%"
            className="px-1.5 py-0.5 text-[11px] font-mono tabular-nums text-slate-800 hover:bg-slate-100 cursor-pointer"
          >
            {Math.round(zoom * 100)}%
          </button>
          <button
            type="button"
            onClick={() => onChangeZoom(clampZoom(zoom + 0.1))}
            disabled={zoom >= 1.25}
            aria-label="Zoom in"
            className="p-1 text-slate-700 hover:bg-slate-100 disabled:opacity-35 cursor-pointer disabled:cursor-not-allowed"
          >
            <Plus className="w-3 h-3" strokeWidth={1.75} />
          </button>
        </div>
      </div>

      {/* Bulk Actions Bar when 2+ cards are multi-selected (Shift+Click) */}
      {!fillMode && selectedCardIds.size > 1 && (
        <div className="px-2.5 sm:px-3 py-1 bg-slate-900 text-white border-b border-slate-800 flex flex-wrap items-center justify-between gap-1.5 text-[11px] shrink-0">
          <div className="flex flex-wrap items-center gap-2">
            <span className="font-semibold text-amber-300 tabular-nums">
              {selectedCardIds.size} cards selected
            </span>
            <select
              aria-label="Bulk change card variant"
              value=""
              onChange={(e) => {
                if (e.target.value) onBulkVariant(e.target.value as SectionCardVariant);
              }}
              className="bg-slate-800 text-white border border-white/15 px-2 py-0.5 text-[11px] cursor-pointer"
            >
              <option value="">Variant…</option>
              <option value="header_bar_card">Header Bar</option>
              <option value="tinted_callout">Tinted Callout</option>
              <option value="frameless">Frameless</option>
              <option value="strip_bar">Strip Bar</option>
            </select>
            <select
              aria-label="Bulk set row column split"
              value=""
              onChange={(e) => {
                if (e.target.value) onBulkSplit(e.target.value as RowSplitPreset);
              }}
              className="bg-slate-800 text-white border border-white/15 px-2 py-0.5 text-[11px] cursor-pointer"
            >
              <option value="">Row Split…</option>
              {SPLIT_OPTIONS.map((sp) => (
                <option key={sp} value={sp}>
                  {sp}
                </option>
              ))}
            </select>
            <select
              aria-label="Bulk set row alignment"
              value=""
              onChange={(e) => {
                if (e.target.value) onBulkAlign(e.target.value as RowVerticalAlign);
              }}
              className="bg-slate-800 text-white border border-white/15 px-2 py-0.5 text-[11px] cursor-pointer"
            >
              <option value="">Align…</option>
              <option value="stretch">Stretch</option>
              <option value="top">Top</option>
            </select>
            <div className="inline-flex items-center border border-white/15">
              <button
                type="button"
                onClick={() => onBulkMove(-1)}
                title="Move selected cards up"
                aria-label="Move selected cards up"
                className="px-1.5 py-0.5 hover:bg-white/10 cursor-pointer"
              >
                <ArrowUp className="w-3 h-3" />
              </button>
              <button
                type="button"
                onClick={() => onBulkMove(1)}
                title="Move selected cards down"
                aria-label="Move selected cards down"
                className="px-1.5 py-0.5 hover:bg-white/10 cursor-pointer border-l border-white/15"
              >
                <ArrowDown className="w-3 h-3" />
              </button>
            </div>
          </div>
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={onBulkCopy}
              className="px-2 py-0.5 text-[11px] border border-white/20 hover:bg-white/10 cursor-pointer"
            >
              Copy
            </button>
            <button
              type="button"
              onClick={onBulkDelete}
              className="px-2 py-0.5 text-[11px] bg-red-600 hover:bg-red-700 text-white cursor-pointer"
            >
              Delete
            </button>
            <button
              type="button"
              onClick={onClearSelection}
              className="px-1.5 py-0.5 text-[11px] text-slate-300 hover:text-white cursor-pointer"
            >
              Clear
            </button>
          </div>
        </div>
      )}

      {/* Scrollable WYSIWYG Desk */}
      <div
        ref={deskRef}
        className="flex-1 overflow-auto p-2.5 sm:p-6 lg:p-8 flex justify-center items-start"
        onClick={() => {
          onSelect(null);
          setOpenAddMenuCardId(null);
          setOpenRowOptionsId(null);
        }}
      >
        <div
          style={{
            width: pageDims.widthPt * zoom,
            minHeight: pageDims.heightPt * zoom,
            flexShrink: 0,
          }}
        >
          <article
            onClick={(e) => e.stopPropagation()}
            style={{
              ...cssVars,
              width: pageDims.widthPt,
              minHeight: pageDims.heightPt,
              transform: `scale(${zoom})`,
              transformOrigin: 'top left',
              backgroundColor: 'var(--page-bg)',
              color: 'var(--primary-text)',
              fontFamily: 'var(--font-body)',
            }}
            className={`relative flex flex-col justify-between overflow-visible ${
              isDark
                ? 'shadow-[0_26px_70px_rgba(0,0,0,0.65)] ring-1 ring-white/10'
                : 'shadow-[0_22px_58px_rgba(15,23,42,0.2)]'
            }`}
          >
            {/* Optional Watermark / Rubber Stamp Overlay */}
            {page.watermark?.trim() &&
              (() => {
                const wmText = page.watermark.trim();
                const ws = page.watermarkStyle;
                const variant = ws?.variant ?? 'diagonal';
                const isStamp = variant === 'stamp_top_right' || variant === 'stamp_bottom_right';
                const wmColor = ws?.color ?? (isStamp ? 'var(--accent)' : 'var(--primary-text)');
                const wmOpacity = ws?.opacity ?? (isStamp ? 0.34 : isDark ? 0.08 : 0.06);
                const wmFramed = ws?.framed ?? isStamp;
                const sizeKey = ws?.size ?? 'md';

                if (variant === 'tiled') {
                  const tileFont = sizeKey === 'sm' ? 16 : sizeKey === 'lg' ? 28 : 22;
                  return (
                    <div
                      aria-hidden="true"
                      className="pointer-events-none select-none absolute inset-0 z-[1] grid grid-cols-3 grid-rows-4 items-center justify-items-center overflow-hidden p-8"
                    >
                      {Array.from({ length: 12 }).map((_, idx) => (
                        <span
                          key={idx}
                          style={{
                            color: wmColor,
                            opacity: wmOpacity,
                            fontFamily: 'var(--font-heading)',
                            transform: 'rotate(-30deg)',
                            fontSize: tileFont,
                            letterSpacing: '0.14em',
                          }}
                          className="font-extrabold uppercase whitespace-nowrap"
                        >
                          {wmText}
                        </span>
                      ))}
                    </div>
                  );
                }

                if (isStamp) {
                  const stampFont = sizeKey === 'sm' ? 15 : sizeKey === 'lg' ? 26 : 20;
                  const posStyle: CSSProperties =
                    variant === 'stamp_top_right'
                      ? {
                          top: HEADER_HEIGHT_PT[page.headerStyle] + 16,
                          right: pageMarginX + 8,
                        }
                      : {
                          bottom: FOOTER_HEIGHT_PT + 18,
                          right: pageMarginX + 8,
                        };
                  return (
                    <div
                      aria-hidden="true"
                      style={{
                        ...posStyle,
                        transform: 'rotate(-12deg)',
                        opacity: wmOpacity,
                        color: wmColor,
                        border: wmFramed ? `2.5px solid ${wmColor}` : undefined,
                        outline: wmFramed ? `1px solid ${wmColor}` : undefined,
                        outlineOffset: wmFramed ? '2px' : undefined,
                        padding: wmFramed ? '3px 12px' : '2px 4px',
                        borderRadius: 3,
                        fontFamily: 'var(--font-heading)',
                        fontSize: stampFont,
                        letterSpacing: '0.14em',
                      }}
                      className="pointer-events-none select-none absolute z-[5] font-extrabold uppercase whitespace-nowrap leading-none"
                    >
                      {wmText}
                    </div>
                  );
                }

                const diagFont =
                  sizeKey === 'sm'
                    ? 44
                    : sizeKey === 'lg'
                      ? pageDims.widthPt > 700
                        ? 88
                        : 78
                      : pageDims.widthPt > 700
                        ? 74
                        : 64;
                return (
                  <div
                    aria-hidden="true"
                    className="pointer-events-none select-none absolute inset-0 z-[1] flex items-center justify-center overflow-hidden"
                  >
                    <span
                      style={{
                        color: wmColor,
                        opacity: wmOpacity,
                        fontFamily: 'var(--font-heading)',
                        transform: 'rotate(-34deg)',
                        fontSize: diagFont,
                        letterSpacing: '0.16em',
                        border: wmFramed ? `3.5px solid ${wmColor}` : undefined,
                        outline: wmFramed ? `1.5px solid ${wmColor}` : undefined,
                        outlineOffset: wmFramed ? '4px' : undefined,
                        padding: wmFramed ? '6px 22px' : undefined,
                        borderRadius: wmFramed ? 5 : undefined,
                      }}
                      className="font-extrabold uppercase whitespace-nowrap leading-none"
                    >
                      {wmText}
                    </span>
                  </div>
                );
              })()}

            {/* Diagonal Ribbons & Page Decorations */}
            {theme.cornerAccent === 'diagonal_ribbons' && (
              <svg
                aria-hidden="true"
                className="pointer-events-none absolute top-0 right-0 z-[2]"
                width={168}
                height={89}
                viewBox="0 0 168 89"
              >
                <polygon points="18,0 168,0 168,74" fill="var(--card-header-bg)" />
                <polygon points="0,0 14,0 168,76 168,89" fill="var(--accent)" />
                <polygon points="66,0 168,0 168,48" fill="var(--accent)" fillOpacity={0.22} />
              </svg>
            )}
            {theme.cornerAccent === 'top_strip' && (
              <div
                aria-hidden="true"
                className="pointer-events-none absolute top-0 left-0 right-0 h-[5px] z-[4]"
                style={{ backgroundColor: 'var(--accent)' }}
              />
            )}
            {theme.cornerAccent === 'left_spine' && (
              <div
                aria-hidden="true"
                className="pointer-events-none absolute top-0 bottom-0 left-0 w-[5px] z-[4]"
                style={{ backgroundColor: 'var(--accent)' }}
              />
            )}
            {theme.cornerAccent === 'page_frame' && (
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-3 z-[4]"
                style={{
                  border: '1.2px solid var(--accent)',
                  outline: '0.5px solid var(--border)',
                  outlineOffset: '-3.5px',
                }}
              />
            )}
            {theme.cornerAccent === 'corner_brackets' && (
              <div aria-hidden="true" className="pointer-events-none absolute inset-3 z-[4]">
                <span
                  className="absolute top-0 left-0 w-3.5 h-3.5"
                  style={{
                    borderTop: '1.6px solid var(--accent)',
                    borderLeft: '1.6px solid var(--accent)',
                  }}
                />
                <span
                  className="absolute top-0 right-0 w-3.5 h-3.5"
                  style={{
                    borderTop: '1.6px solid var(--accent)',
                    borderRight: '1.6px solid var(--accent)',
                  }}
                />
                <span
                  className="absolute bottom-0 left-0 w-3.5 h-3.5"
                  style={{
                    borderBottom: '1.6px solid var(--accent)',
                    borderLeft: '1.6px solid var(--accent)',
                  }}
                />
                <span
                  className="absolute bottom-0 right-0 w-3.5 h-3.5"
                  style={{
                    borderBottom: '1.6px solid var(--accent)',
                    borderRight: '1.6px solid var(--accent)',
                  }}
                />
              </div>
            )}

            {/* Page-height guide (visible if content overflows 1 page) */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute left-0 right-0 border-t border-dashed border-amber-500/70 z-20"
              style={{ top: pageDims.heightPt }}
            />

            <div className="flex-1 flex flex-col">
              <PageHeader
                page={page}
                theme={theme}
                readOnly={fillMode}
                onUpdatePageMeta={onUpdatePageMeta}
              />

              {/* 12-COLUMN GRID ROWS WITH ROW CONTROLS & CARD CONTROLS */}
              <div
                className="flex-1"
                style={{
                  paddingLeft: pageMarginX,
                  paddingRight: pageMarginX,
                  paddingTop: DOCUMENT_LAYOUT.bodyTopGapPt * pageDensity,
                  paddingBottom: DOCUMENT_LAYOUT.bodyTopGapPt * pageDensity,
                  display: 'flex',
                  flexDirection: 'column',
                  justifyContent:
                    page.verticalLayout === 'distribute'
                      ? 'space-between'
                      : page.verticalLayout === 'center'
                        ? 'center'
                        : 'flex-start',
                  gap: page.rowGapPt ?? DOCUMENT_LAYOUT.rowGapPt * pageDensity,
                }}
              >
                {page.rows.map((row, rowIdx) => {
                  const rowHasSelection = selection?.rowId === row.id;
                  const currentSplit = getRowSplitKey(row.columns.map((c) => c.colSpan));
                  const isKnownSplit = SPLIT_OPTIONS.includes(currentSplit as RowSplitPreset);
                  const rowGapPt = row.gapPt ?? DOCUMENT_LAYOUT.colGapPt;
                  const rowAlign: RowVerticalAlign = row.align ?? 'stretch';
                  const optionsOpen = openRowOptionsId === row.id;
                  const isPageStretch = page.verticalLayout === 'stretch';

                  return (
                    <div
                      key={row.id}
                      className={`relative group/row ${isPageStretch ? 'flex-1 flex flex-col' : ''}`}
                    >
                      {/* Visual Page Break Before Indicator */}
                      {row.pageBreakBefore && (
                        <div className="mb-2 flex items-center gap-2 text-[9px] font-semibold uppercase tracking-wider text-amber-700">
                          <span className="flex-1 border-t border-dashed border-amber-500" />
                          <span className="inline-flex items-center gap-1 px-1.5 py-0.5 bg-amber-50 border border-amber-300">
                            <Scissors className="w-2.5 h-2.5" />
                            Page Break Before
                          </span>
                          <span className="flex-1 border-t border-dashed border-amber-500" />
                        </div>
                      )}

                      {/* Row Quick Toolbar (Split, Insert Above/Below, Duplicate, Move, Next Page, Options, Delete) */}
                      {!fillMode && (
                        <div
                          className={`absolute -top-6 right-0 z-20 flex items-center gap-0.5 bg-slate-900 text-white text-[9.5px] shadow-md px-1 py-0.5 transition-opacity ring-1 ring-white/15 ${
                            rowHasSelection || optionsOpen
                              ? 'opacity-100'
                              : 'opacity-0 group-hover/row:opacity-100'
                          }`}
                          onClick={(e) => e.stopPropagation()}
                        >
                          <span className="px-1 text-slate-400 font-mono">R{rowIdx + 1}</span>
                          <select
                            aria-label={`Row ${rowIdx + 1} column layout`}
                            value={isKnownSplit ? currentSplit : '__custom__'}
                            onChange={(e) => {
                              if (e.target.value !== '__custom__') {
                                onChangeRowSplit(rowIdx, e.target.value as RowSplitPreset);
                              }
                            }}
                            className="bg-slate-800 text-amber-300 font-mono text-[9.5px] px-1 py-0.5 border border-white/15 cursor-pointer focus:outline-none"
                            title="Column layout split"
                          >
                            {!isKnownSplit && (
                              <option value="__custom__">{currentSplit} (custom)</option>
                            )}
                            {SPLIT_OPTIONS.map((sp) => (
                              <option key={sp} value={sp} className="bg-slate-900 text-white">
                                {sp}
                              </option>
                            ))}
                          </select>
                          <span className="w-[1px] h-3 bg-white/20 mx-0.5" />
                          <button
                            type="button"
                            onClick={() => onInsertRowAt(rowIdx)}
                            title="Insert row above"
                            aria-label="Insert row above"
                            className="px-1 py-0.5 hover:bg-white/15 cursor-pointer font-mono"
                          >
                            +↑
                          </button>
                          <button
                            type="button"
                            onClick={() => onInsertRowAt(rowIdx + 1)}
                            title="Insert row below"
                            aria-label="Insert row below"
                            className="px-1 py-0.5 hover:bg-white/15 cursor-pointer font-mono"
                          >
                            +↓
                          </button>
                          <button
                            type="button"
                            onClick={() => onDuplicateRow(rowIdx)}
                            title="Duplicate row"
                            aria-label="Duplicate row"
                            className="p-0.5 hover:bg-white/15 cursor-pointer"
                          >
                            <Copy className="w-3 h-3" />
                          </button>
                          <button
                            type="button"
                            onClick={() => onMoveRow(rowIdx, -1)}
                            disabled={rowIdx === 0}
                            title="Move row up"
                            aria-label="Move row up"
                            className="p-0.5 hover:bg-white/15 disabled:opacity-35 cursor-pointer"
                          >
                            <ArrowUp className="w-3 h-3" />
                          </button>
                          <button
                            type="button"
                            onClick={() => onMoveRow(rowIdx, 1)}
                            disabled={rowIdx === page.rows.length - 1}
                            title="Move row down"
                            aria-label="Move row down"
                            className="p-0.5 hover:bg-white/15 disabled:opacity-35 cursor-pointer"
                          >
                            <ArrowDown className="w-3 h-3" />
                          </button>
                          <button
                            type="button"
                            onClick={() => onMoveRowToPage(rowIdx, pageIndex + 1)}
                            title={
                              pageIndex + 1 < totalPages
                                ? `Move row to Page ${pageIndex + 2}`
                                : 'Move row to a new next page'
                            }
                            aria-label="Move row to next page"
                            className="p-0.5 hover:bg-white/15 cursor-pointer"
                          >
                            <ArrowRightToLine className="w-3 h-3" />
                          </button>
                          <button
                            type="button"
                            onClick={() => setOpenRowOptionsId(optionsOpen ? null : row.id)}
                            title="Row options (align, gap, page break)"
                            aria-label="Row options"
                            className={`p-0.5 cursor-pointer ${
                              optionsOpen ||
                              row.align === 'top' ||
                              row.gapPt !== undefined ||
                              row.keepTogether ||
                              row.pageBreakBefore
                                ? 'bg-amber-400 text-slate-950'
                                : 'hover:bg-white/15'
                            }`}
                          >
                            <SlidersHorizontal className="w-3 h-3" />
                          </button>
                          {page.rows.length > 1 && (
                            <button
                              type="button"
                              onClick={() => onDeleteRow(rowIdx)}
                              title="Delete row"
                              aria-label="Delete row"
                              className="p-0.5 hover:bg-red-600 cursor-pointer"
                            >
                              <Trash2 className="w-3 h-3" />
                            </button>
                          )}
                        </div>
                      )}

                      {/* Row Options Popover */}
                      {!fillMode && optionsOpen && (
                        <div
                          onClick={(e) => e.stopPropagation()}
                          className="absolute right-0 top-1 z-30 w-56 bg-white border border-slate-300 shadow-lg p-2.5 text-slate-800 space-y-2.5 text-[11px]"
                        >
                          <div className="flex items-center justify-between border-b border-slate-100 pb-1">
                            <span className="font-semibold text-slate-900">
                              Row {rowIdx + 1} Options
                            </span>
                            <button
                              type="button"
                              onClick={() => setOpenRowOptionsId(null)}
                              className="text-slate-400 hover:text-slate-700 cursor-pointer"
                            >
                              Done
                            </button>
                          </div>

                          <div className="space-y-1">
                            <span className="block text-[10px] text-slate-500">
                              Vertical Alignment
                            </span>
                            <div className="grid grid-cols-2 border border-slate-200 p-0.5 bg-slate-100">
                              {(['stretch', 'top'] as const).map((al) => (
                                <button
                                  key={al}
                                  type="button"
                                  onClick={() =>
                                    onUpdateRow(rowIdx, (r) => ({
                                      ...r,
                                      align: al === 'stretch' ? undefined : al,
                                    }))
                                  }
                                  className={`py-1 text-[10.5px] font-medium capitalize cursor-pointer ${
                                    rowAlign === al
                                      ? 'bg-slate-900 text-white'
                                      : 'text-slate-600 hover:text-slate-900'
                                  }`}
                                >
                                  {al}
                                </button>
                              ))}
                            </div>
                          </div>

                          <div className="space-y-1">
                            <div className="flex items-center justify-between">
                              <span className="text-[10px] text-slate-500">Column Gap</span>
                              <span className="text-[10px] font-mono tabular-nums text-slate-700">
                                {rowGapPt}pt
                              </span>
                            </div>
                            <div className="flex gap-1">
                              {GAP_PRESETS.map((gp) => (
                                <button
                                  key={gp}
                                  type="button"
                                  onClick={() =>
                                    onUpdateRow(rowIdx, (r) => ({
                                      ...r,
                                      gapPt: gp === DOCUMENT_LAYOUT.colGapPt ? undefined : gp,
                                    }))
                                  }
                                  className={`flex-1 py-0.5 text-[10px] border cursor-pointer ${
                                    rowGapPt === gp
                                      ? 'bg-slate-900 text-white border-slate-900'
                                      : 'bg-white text-slate-600 border-slate-200 hover:text-slate-900'
                                  }`}
                                >
                                  {gp}
                                </button>
                              ))}
                            </div>
                          </div>

                          <label className="flex items-center justify-between gap-2 cursor-pointer">
                            <span className="text-[10.5px] text-slate-700">Keep row together</span>
                            <input
                              type="checkbox"
                              checked={Boolean(row.keepTogether)}
                              onChange={(e) =>
                                onUpdateRow(rowIdx, (r) => ({
                                  ...r,
                                  keepTogether: e.target.checked || undefined,
                                }))
                              }
                              className="accent-slate-900 cursor-pointer"
                            />
                          </label>

                          <label className="flex items-center justify-between gap-2 cursor-pointer">
                            <span className="text-[10.5px] text-slate-700">
                              Page break before row
                            </span>
                            <input
                              type="checkbox"
                              checked={Boolean(row.pageBreakBefore)}
                              onChange={(e) =>
                                onUpdateRow(rowIdx, (r) => ({
                                  ...r,
                                  pageBreakBefore: e.target.checked || undefined,
                                }))
                              }
                              className="accent-slate-900 cursor-pointer"
                            />
                          </label>

                          {totalPages > 1 && (
                            <label className="block space-y-1 pt-1 border-t border-slate-100">
                              <span className="block text-[10px] text-slate-500">
                                Move Row to Page
                              </span>
                              <select
                                value=""
                                onChange={(e) => {
                                  if (!e.target.value) return;
                                  setOpenRowOptionsId(null);
                                  onMoveRowToPage(rowIdx, Number(e.target.value));
                                }}
                                className="w-full px-1.5 py-1 text-[10.5px] border border-slate-200 bg-white cursor-pointer"
                              >
                                <option value="">Choose target page…</option>
                                {Array.from({ length: totalPages }).map((_, pI) =>
                                  pI === pageIndex ? null : (
                                    <option key={pI} value={pI}>
                                      Page {pI + 1}
                                    </option>
                                  ),
                                )}
                                <option value={totalPages}>+ New Page {totalPages + 1}</option>
                              </select>
                            </label>
                          )}
                        </div>
                      )}

                      <div
                        className={`relative grid grid-cols-12 ${
                          rowAlign === 'top' ? 'items-start' : 'items-stretch'
                        } ${isPageStretch ? 'flex-1' : ''}`}
                        style={{ gap: rowGapPt }}
                      >
                        {/* Draggable Column Dividers between adjacent columns */}
                        {!fillMode &&
                          row.columns.length >= 2 &&
                          row.columns.slice(0, -1).map((_, divIdx) => {
                            const leftSpans = row.columns
                              .slice(0, divIdx + 1)
                              .reduce((sum, c) => sum + c.colSpan, 0);
                            const leftPct = (leftSpans / 12) * 100;
                            return (
                              <div
                                key={`${row.id}-div-${divIdx}`}
                                role="separator"
                                aria-orientation="vertical"
                                aria-label={`Resize columns ${divIdx + 1} and ${divIdx + 2}`}
                                title="Drag to resize columns"
                                onPointerDown={(e) => startDividerDrag(e, rowIdx, divIdx)}
                                onPointerMove={moveDividerDrag}
                                onPointerUp={endDividerDrag}
                                onPointerCancel={endDividerDrag}
                                onClick={(e) => e.stopPropagation()}
                                style={{ left: `calc(${leftPct}% - 4px)` }}
                                className="absolute top-0 bottom-0 w-2 z-10 cursor-col-resize opacity-0 group-hover/row:opacity-100 flex items-center justify-center transition-opacity"
                              >
                                <span className="w-[2px] h-full bg-amber-400/80 hover:bg-amber-500 rounded-full" />
                              </div>
                            );
                          })}

                        {row.columns.map((col, colIdx) => (
                          <div
                            key={`${row.id}-c${colIdx}`}
                            className={`${COL_SPAN_CLASS[col.colSpan]} flex flex-col`}
                            style={{ gap: DOCUMENT_LAYOUT.cardGapPt }}
                          >
                            {col.cards.map((card, cardIdx) => {
                              const isCardSelected =
                                selection?.rowId === row.id &&
                                selection.colIndex === colIdx &&
                                selection.cardId === card.id;
                              const isMultiSelected = selectedCardIds.has(card.id);
                              const isDropOver =
                                dropTargetCardId === card.id &&
                                draggedCard !== null &&
                                draggedCard.cardId !== card.id;

                              const cardElevationCss: CSSProperties =
                                theme.cardElevation === 'subtle'
                                  ? {
                                      boxShadow: isDark
                                        ? 'inset 0 1px 0 rgba(255, 255, 255, 0.06), 0 6px 18px rgba(0, 0, 0, 0.36)'
                                        : '0 3px 10px rgba(15, 23, 42, 0.08)',
                                    }
                                  : isDark
                                    ? {
                                        boxShadow:
                                          'inset 0 1px 0 rgba(255, 255, 255, 0.06), 0 4px 16px rgba(0, 0, 0, 0.28)',
                                      }
                                    : {};

                              const cardAccent = card.style?.accentColor ?? 'var(--accent)';
                              const cardHeaderBg = card.style?.headerBg ?? 'var(--card-header-bg)';
                              const showBorder = card.style?.showBorder;
                              const cardPadPt = card.style?.paddingPt;
                              const leftAccentCss: CSSProperties =
                                card.variant !== 'frameless' &&
                                theme.cardElevation === 'left_accent'
                                  ? { borderLeft: `3px solid ${cardAccent}` }
                                  : {};

                              const cardSurfaceStyle: CSSProperties =
                                card.variant === 'frameless'
                                  ? {
                                      ...(showBorder === true && borderPx > 0
                                        ? { border: `${borderPx}px solid var(--border)` }
                                        : {}),
                                    }
                                  : card.variant === 'strip_bar'
                                    ? {
                                        backgroundColor: 'var(--card-bg)',
                                        border:
                                          showBorder === false || borderPx === 0
                                            ? 'none'
                                            : `${borderPx}px solid var(--border)`,
                                        ...cardElevationCss,
                                        ...leftAccentCss,
                                      }
                                    : card.variant === 'tinted_callout'
                                      ? {
                                          backgroundColor: isDark
                                            ? `color-mix(in srgb, ${cardAccent} 12%, var(--card-bg))`
                                            : 'var(--card-bg)',
                                          border:
                                            showBorder === false || borderPx === 0
                                              ? 'none'
                                              : `${borderPx}px solid ${cardAccent}`,
                                          ...cardElevationCss,
                                          ...leftAccentCss,
                                        }
                                      : {
                                          backgroundColor: 'var(--card-bg)',
                                          border:
                                            showBorder === false || borderPx === 0
                                              ? 'none'
                                              : `${borderPx}px solid var(--border)`,
                                          ...cardElevationCss,
                                          ...leftAccentCss,
                                        };

                              return (
                                <div
                                  key={card.id}
                                  draggable={!fillMode}
                                  onDragStart={(e) => {
                                    e.stopPropagation();
                                    setDraggedCard({
                                      rowId: row.id,
                                      colIndex: colIdx,
                                      cardId: card.id,
                                    });
                                    e.dataTransfer.effectAllowed = 'move';
                                    e.dataTransfer.setData('text/plain', card.id);
                                  }}
                                  onDragOver={(e) => {
                                    if (!draggedCard || draggedCard.cardId === card.id) return;
                                    e.preventDefault();
                                    e.stopPropagation();
                                    e.dataTransfer.dropEffect = 'move';
                                    if (dropTargetCardId !== card.id) {
                                      setDropTargetCardId(card.id);
                                    }
                                  }}
                                  onDragLeave={() => {
                                    if (dropTargetCardId === card.id) {
                                      setDropTargetCardId(null);
                                    }
                                  }}
                                  onDrop={(e) => {
                                    if (!draggedCard) return;
                                    e.preventDefault();
                                    e.stopPropagation();
                                    onDropCard(draggedCard, {
                                      rowId: row.id,
                                      colIndex: colIdx,
                                      beforeCardId: card.id,
                                    });
                                    setDraggedCard(null);
                                    setDropTargetCardId(null);
                                  }}
                                  onDragEnd={() => {
                                    setDraggedCard(null);
                                    setDropTargetCardId(null);
                                  }}
                                  role="button"
                                  tabIndex={0}
                                  aria-pressed={isCardSelected || isMultiSelected}
                                  aria-label={`Section card: ${card.title || 'Untitled'}. Press Enter to select, Shift+Click to multi-select, drag to reorder, Delete to remove.`}
                                  onKeyDown={(e) => {
                                    if (
                                      e.target === e.currentTarget &&
                                      (e.key === 'Enter' || e.key === ' ')
                                    ) {
                                      e.preventDefault();
                                      onSelect(
                                        {
                                          rowId: row.id,
                                          colIndex: colIdx,
                                          cardId: card.id,
                                          blockIndex: 0,
                                        },
                                        e.shiftKey,
                                      );
                                    }
                                  }}
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    if (fillMode) return;
                                    onSelect(
                                      {
                                        rowId: row.id,
                                        colIndex: colIdx,
                                        cardId: card.id,
                                        blockIndex:
                                          isCardSelected &&
                                          selection.blockIndex < card.blocks.length
                                            ? selection.blockIndex
                                            : 0,
                                      },
                                      e.shiftKey,
                                    );
                                  }}
                                  style={{
                                    ...cardSurfaceStyle,
                                    borderRadius: blockRadius,
                                    outline: fillMode
                                      ? 'none'
                                      : isDropOver
                                        ? '2px dashed var(--accent)'
                                        : isCardSelected || isMultiSelected
                                          ? '1.5px solid var(--accent)'
                                          : '1px solid transparent',
                                    outlineOffset: '2px',
                                  }}
                                  className={`relative flex flex-col transition-shadow ${
                                    rowAlign !== 'top' &&
                                    col.cards.length === 1 &&
                                    card.variant !== 'frameless'
                                      ? 'flex-1'
                                      : ''
                                  } ${card.variant === 'header_bar_card' ? 'overflow-visible' : ''}`}
                                >
                                  {/* Selected Card Mini-Toolbar */}
                                  {!fillMode && isCardSelected && (
                                    <div
                                      className="absolute -bottom-6 left-0 z-30 flex items-center gap-0.5 bg-slate-800 text-white text-[9.5px] px-1 py-0.5 shadow-md ring-1 ring-white/20"
                                      onClick={(e) => e.stopPropagation()}
                                    >
                                      <div className="relative">
                                        <button
                                          type="button"
                                          onClick={() =>
                                            setOpenAddMenuCardId((curr) =>
                                              curr === card.id ? null : card.id,
                                            )
                                          }
                                          className="inline-flex items-center gap-1 px-1.5 py-0.5 bg-amber-400 text-slate-950 font-semibold hover:bg-amber-300 cursor-pointer"
                                        >
                                          <Plus className="w-2.5 h-2.5" strokeWidth={2.5} />
                                          Add Block
                                        </button>

                                        {openAddMenuCardId === card.id && (
                                          <div className="absolute left-0 top-6 w-44 bg-white text-slate-900 border border-slate-200 shadow-lg divide-y divide-slate-100 z-40">
                                            {FORM_BLOCK_CATALOG.map((item) => (
                                              <button
                                                key={item.type}
                                                type="button"
                                                onClick={() => {
                                                  onAddBlockToCard(
                                                    row.id,
                                                    colIdx,
                                                    card.id,
                                                    item.type,
                                                  );
                                                  setOpenAddMenuCardId(null);
                                                }}
                                                className="w-full text-left px-2.5 py-1.5 hover:bg-slate-100 cursor-pointer"
                                              >
                                                <p className="text-[10.5px] font-semibold">
                                                  {item.label}
                                                </p>
                                              </button>
                                            ))}
                                          </div>
                                        )}
                                      </div>

                                      <button
                                        type="button"
                                        onClick={() =>
                                          onAddCardRelative(row.id, colIdx, card.id, 'above')
                                        }
                                        title="Add card above"
                                        aria-label="Add card above"
                                        className="px-1 py-0.5 hover:bg-white/15 cursor-pointer font-mono"
                                      >
                                        +↑
                                      </button>
                                      <button
                                        type="button"
                                        onClick={() =>
                                          onAddCardRelative(row.id, colIdx, card.id, 'below')
                                        }
                                        title="Add card below"
                                        aria-label="Add card below"
                                        className="px-1 py-0.5 hover:bg-white/15 cursor-pointer font-mono"
                                      >
                                        +↓
                                      </button>
                                      <button
                                        type="button"
                                        onClick={() => onMoveCard(row.id, colIdx, card.id, -1)}
                                        disabled={cardIdx === 0}
                                        aria-label="Move card up"
                                        className="p-0.5 hover:bg-white/15 disabled:opacity-35 cursor-pointer"
                                      >
                                        <ArrowUp className="w-3 h-3" />
                                      </button>
                                      <button
                                        type="button"
                                        onClick={() => onMoveCard(row.id, colIdx, card.id, 1)}
                                        disabled={cardIdx === col.cards.length - 1}
                                        aria-label="Move card down"
                                        className="p-0.5 hover:bg-white/15 disabled:opacity-35 cursor-pointer"
                                      >
                                        <ArrowDown className="w-3 h-3" />
                                      </button>
                                      <button
                                        type="button"
                                        onClick={() => onDuplicateCard(row.id, colIdx, card.id)}
                                        aria-label="Duplicate card"
                                        className="p-0.5 hover:bg-white/15 cursor-pointer"
                                      >
                                        <Copy className="w-3 h-3" />
                                      </button>
                                      <button
                                        type="button"
                                        onClick={() => onDeleteCard(row.id, colIdx, card.id)}
                                        aria-label="Delete card"
                                        className="p-0.5 hover:bg-red-600 cursor-pointer"
                                      >
                                        <Trash2 className="w-3 h-3" />
                                      </button>
                                    </div>
                                  )}

                                  {/* Card Header Bar or Strip Bar (auto-hidden when title is blank) */}
                                  {card.variant === 'header_bar_card' &&
                                    Boolean(card.title?.trim()) && (
                                      <div
                                        className="flex items-center"
                                        style={{
                                          minHeight: BLOCK_METRICS_PT.cardHeaderHeightPt,
                                          padding: `4px ${cardPadPt ?? DOCUMENT_LAYOUT.cardPadXPt}px`,
                                          borderTopLeftRadius: Math.max(0, blockRadius - 1),
                                          borderTopRightRadius: Math.max(0, blockRadius - 1),
                                          backgroundColor: cardHeaderBg,
                                          color: 'var(--card-header-text)',
                                          borderBottom: `1.5px solid ${cardAccent}`,
                                        }}
                                      >
                                        {fillMode ? (
                                          <span
                                            className={`w-full font-bold truncate ${
                                              theme.headingCase === 'title'
                                                ? 'tracking-normal'
                                                : 'uppercase tracking-wider'
                                            }`}
                                            style={{
                                              fontSize: 8 * fontScale,
                                              fontFamily: 'var(--font-heading)',
                                              color: 'var(--card-header-text)',
                                            }}
                                          >
                                            {card.title}
                                          </span>
                                        ) : (
                                          <input
                                            type="text"
                                            value={card.title ?? ''}
                                            aria-label="Card title"
                                            onChange={(e) =>
                                              onUpdateCard(row.id, colIdx, card.id, (prev) => ({
                                                ...prev,
                                                title: e.target.value,
                                              }))
                                            }
                                            className={`w-full font-bold bg-transparent focus:outline-none focus:bg-white/10 ${
                                              theme.headingCase === 'title'
                                                ? 'tracking-normal'
                                                : 'uppercase tracking-wider'
                                            }`}
                                            style={{
                                              fontSize: 8 * fontScale,
                                              fontFamily: 'var(--font-heading)',
                                              color: 'var(--card-header-text)',
                                            }}
                                          />
                                        )}
                                      </div>
                                    )}

                                  {card.variant === 'strip_bar' && Boolean(card.title?.trim()) && (
                                    <div
                                      className="flex items-center"
                                      style={{
                                        minHeight: BLOCK_METRICS_PT.stripBarHeaderHeightPt,
                                        padding: `3px ${cardPadPt ?? DOCUMENT_LAYOUT.cardPadXPt}px`,
                                        borderTopLeftRadius: Math.max(0, blockRadius - 1),
                                        borderTopRightRadius: Math.max(0, blockRadius - 1),
                                        backgroundColor: cardAccent,
                                        color: '#0F161B',
                                      }}
                                    >
                                      {fillMode ? (
                                        <span
                                          className="w-full text-[8px] font-bold uppercase tracking-wider truncate"
                                          style={{
                                            fontFamily: 'var(--font-heading)',
                                            color: '#0F161B',
                                          }}
                                        >
                                          {card.title}
                                        </span>
                                      ) : (
                                        <input
                                          type="text"
                                          value={card.title ?? ''}
                                          aria-label="Card title"
                                          onChange={(e) =>
                                            onUpdateCard(row.id, colIdx, card.id, (prev) => ({
                                              ...prev,
                                              title: e.target.value,
                                            }))
                                          }
                                          className="w-full text-[8px] font-bold uppercase tracking-wider bg-transparent focus:outline-none focus:bg-black/10"
                                          style={{
                                            fontFamily: 'var(--font-heading)',
                                            color: '#0F161B',
                                          }}
                                        />
                                      )}
                                    </div>
                                  )}

                                  <div
                                    style={{
                                      padding:
                                        card.variant === 'frameless'
                                          ? cardPadPt !== undefined
                                            ? `${cardPadPt}px`
                                            : '2px 0'
                                          : `${cardPadPt ?? DOCUMENT_LAYOUT.cardPadYPt}px ${cardPadPt ?? DOCUMENT_LAYOUT.cardPadXPt}px`,
                                      display: 'flex',
                                      flexDirection: 'column',
                                      gap: DOCUMENT_LAYOUT.blockGapPt,
                                    }}
                                  >
                                    {card.variant !== 'header_bar_card' &&
                                      card.variant !== 'strip_bar' &&
                                      Boolean(card.title?.trim()) &&
                                      (fillMode ? (
                                        <span
                                          className="block w-full text-[8px] font-bold uppercase tracking-wider pb-1 border-b truncate"
                                          style={{
                                            fontFamily: 'var(--font-heading)',
                                            color: 'var(--primary-text)',
                                            borderColor:
                                              card.variant === 'tinted_callout'
                                                ? cardAccent
                                                : 'var(--border)',
                                          }}
                                        >
                                          {card.title}
                                        </span>
                                      ) : (
                                        <input
                                          type="text"
                                          value={card.title ?? ''}
                                          aria-label="Section title"
                                          onChange={(e) =>
                                            onUpdateCard(row.id, colIdx, card.id, (prev) => ({
                                              ...prev,
                                              title: e.target.value,
                                            }))
                                          }
                                          className="w-full text-[8px] font-bold uppercase tracking-wider pb-1 border-b bg-transparent focus:outline-none focus:bg-amber-200/20"
                                          style={{
                                            fontFamily: 'var(--font-heading)',
                                            color: 'var(--primary-text)',
                                            borderColor:
                                              card.variant === 'tinted_callout'
                                                ? cardAccent
                                                : 'var(--border)',
                                          }}
                                        />
                                      ))}

                                    {card.blocks.map((block, bIdx) => (
                                      <div
                                        key={`${card.id}-b${bIdx}`}
                                        onClick={(e) => {
                                          e.stopPropagation();
                                          if (fillMode) return;
                                          onSelect({
                                            rowId: row.id,
                                            colIndex: colIdx,
                                            cardId: card.id,
                                            blockIndex: bIdx,
                                          });
                                        }}
                                      >
                                        <CanvasBlock
                                          block={block}
                                          theme={theme}
                                          inputStyleCss={inputStyleCss}
                                          onUpdateBlock={(updater) =>
                                            onUpdateBlock(row.id, colIdx, card.id, bIdx, updater)
                                          }
                                          fillMode={fillMode}
                                          blockKey={`${page.id}_${card.id}_b${bIdx}`}
                                          fillValues={fillValues}
                                          fillChecks={fillChecks}
                                          onSetFillValue={handleSetFillValue}
                                          onToggleFillCheck={handleToggleFillCheck}
                                        />
                                      </div>
                                    ))}
                                  </div>
                                </div>
                              );
                            })}
                          </div>
                        ))}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Page Footer (drawn from the same spec as the HTML & PDF exports) */}
            {(() => {
              const footerLayer = buildFooterChrome(page, theme, pageIndex, totalPages);
              return footerLayer ? (
                <ChromeLayerView
                  layer={footerLayer}
                  companyName={theme.companyName}
                  clip={false}
                  zIndex={2}
                />
              ) : null;
            })()}

            {/* Corner Accent: Bottom Bar (matches HTML & PDF) */}
            {theme.cornerAccent === 'bottom_bar' && (
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-x-0 bottom-0 h-[5px] flex"
              >
                <span
                  className="w-[74%] h-full"
                  style={{ backgroundColor: 'var(--card-header-bg)' }}
                />
                <span className="w-[26%] h-full" style={{ backgroundColor: 'var(--accent)' }} />
              </div>
            )}
          </article>
        </div>
      </div>

      {/* Unscaled Touch-Friendly Card Action Bar on Mobile & Tablet (< 1024px) */}
      {!fillMode && selection && selectedCardIds.size <= 1 && (
        <div className="lg:hidden shrink-0 px-2.5 py-1.5 bg-slate-900 text-white border-t border-slate-800 flex items-center justify-between gap-1.5 text-xs">
          <button
            type="button"
            onClick={() => onOpenInspector?.()}
            className="h-8 px-3 rounded-md bg-amber-400 hover:bg-amber-300 text-slate-950 font-semibold inline-flex items-center gap-1.5 cursor-pointer shrink-0"
          >
            <SlidersHorizontal className="w-3.5 h-3.5" />
            Edit Card
          </button>
          <div className="flex items-center gap-1">
            <button
              type="button"
              onClick={() => onMoveCard(selection.rowId, selection.colIndex, selection.cardId, -1)}
              aria-label="Move card up"
              className="h-8 w-8 rounded-md bg-white/10 hover:bg-white/20 inline-flex items-center justify-center cursor-pointer"
            >
              <ArrowUp className="w-3.5 h-3.5" />
            </button>
            <button
              type="button"
              onClick={() => onMoveCard(selection.rowId, selection.colIndex, selection.cardId, 1)}
              aria-label="Move card down"
              className="h-8 w-8 rounded-md bg-white/10 hover:bg-white/20 inline-flex items-center justify-center cursor-pointer"
            >
              <ArrowDown className="w-3.5 h-3.5" />
            </button>
            <button
              type="button"
              onClick={() =>
                onAddCardRelative(selection.rowId, selection.colIndex, selection.cardId, 'below')
              }
              aria-label="Add card below"
              className="h-8 px-2 rounded-md bg-white/10 hover:bg-white/20 inline-flex items-center justify-center font-mono text-[11px] cursor-pointer"
            >
              +↓
            </button>
            <button
              type="button"
              onClick={() => onDuplicateCard(selection.rowId, selection.colIndex, selection.cardId)}
              aria-label="Duplicate card"
              className="h-8 w-8 rounded-md bg-white/10 hover:bg-white/20 inline-flex items-center justify-center cursor-pointer"
            >
              <Copy className="w-3.5 h-3.5" />
            </button>
            <button
              type="button"
              onClick={() => onDeleteCard(selection.rowId, selection.colIndex, selection.cardId)}
              aria-label="Delete card"
              className="h-8 w-8 rounded-md bg-red-600/80 hover:bg-red-600 inline-flex items-center justify-center cursor-pointer"
            >
              <Trash2 className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      )}
    </section>
  );
});
