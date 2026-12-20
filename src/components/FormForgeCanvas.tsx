import { memo, useState, type CSSProperties } from 'react';
import {
  ArrowDown,
  ArrowUp,
  ChevronLeft,
  ChevronRight,
  Copy,
  Minus,
  Plus,
  Trash2,
} from 'lucide-react';
import { FORM_BLOCK_CATALOG } from '../data/formPackPresets';
import { BLOCK_METRICS_PT, DOCUMENT_LAYOUT } from '../lib/layout/documentLayout';
import { CanvasBlock } from './canvas/CanvasBlock';
import { PageHeader } from './canvas/PageHeader';
import {
  resolvePageTheme,
  type BrandTheme,
  type ColSpan,
  type FormBlock,
  type FormBlockType,
  type FormPage,
  type SectionCard,
} from '../types/formPack';

export interface SelectedCardTarget {
  rowId: string;
  colIndex: number;
  cardId: string;
  blockIndex: number;
}

export type RowSplitPreset = '12' | '6+6' | '7+5' | '8+4';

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
  onMoveRow: (rowIndex: number, direction: -1 | 1) => void;
  onDeleteRow: (rowIndex: number) => void;
  onChangeRowSplit: (rowIndex: number, split: RowSplitPreset) => void;
  onMoveCard: (rowId: string, colIndex: number, cardId: string, direction: -1 | 1) => void;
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

const SPLIT_OPTIONS: RowSplitPreset[] = ['12', '6+6', '7+5', '8+4'];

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
  onMoveRow,
  onDeleteRow,
  onChangeRowSplit,
  onMoveCard,
  onDropCard,
  onDuplicateCard,
  onDeleteCard,
  onAddBlockToCard,
  onUpdateCard,
  onUpdateBlock,
}: FormForgeCanvasProps) {
  const [openAddMenuCardId, setOpenAddMenuCardId] = useState<string | null>(null);
  const [draggedCard, setDraggedCard] = useState<{
    rowId: string;
    colIndex: number;
    cardId: string;
  } | null>(null);
  const [dropTargetCardId, setDropTargetCardId] = useState<string | null>(null);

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

  const inputStyleCss: CSSProperties =
    theme.inputStyle === 'underline'
      ? {
          backgroundColor: 'transparent',
          borderBottom: isDark
            ? '1px solid color-mix(in srgb, var(--primary-text) 34%, var(--border))'
            : '1px solid var(--border)',
        }
      : {
          backgroundColor:
            theme.inputStyle === 'bordered_cell' ? 'var(--page-bg)' : 'var(--input-fill)',
          border: '1px solid var(--border)',
          borderRadius: inputRadius,
          ...(isDark ? { boxShadow: 'inset 0 1px 2px rgba(0, 0, 0, 0.28)' } : {}),
        };

  const clampZoom = (v: number) => Math.min(1.25, Math.max(0.5, Number(v.toFixed(2))));
  return (
    <section
      id="canvas-main"
      tabIndex={-1}
      className={`flex-1 min-w-0 flex flex-col lg:h-[calc(100vh-56px)] focus:outline-none transition-colors ${
        isDark ? 'bg-[#181E27]' : 'bg-[#E5E7EB]'
      }`}
    >
      {/* Canvas Toolbar: Pagination, Add Row, Zoom */}
      <div className="h-11 px-4 bg-[#F8FAFC] border-b border-slate-200 flex items-center justify-between gap-4 shrink-0">
        <div className="flex items-center gap-2">
          <div className="flex items-center border border-slate-200 bg-white">
            <button
              type="button"
              onClick={() => onChangePage(Math.max(0, pageIndex - 1))}
              disabled={pageIndex === 0}
              aria-label="Previous page"
              className="p-1.5 text-slate-700 hover:bg-slate-100 disabled:opacity-35 cursor-pointer disabled:cursor-not-allowed"
            >
              <ChevronLeft className="w-3.5 h-3.5" strokeWidth={1.75} />
            </button>
            <span className="px-2.5 text-xs tabular-nums text-slate-800 whitespace-nowrap">
              Page {pageIndex + 1} / {totalPages}
            </span>
            <button
              type="button"
              onClick={() => onChangePage(Math.min(totalPages - 1, pageIndex + 1))}
              disabled={pageIndex >= totalPages - 1}
              aria-label="Next page"
              className="p-1.5 text-slate-700 hover:bg-slate-100 disabled:opacity-35 cursor-pointer disabled:cursor-not-allowed"
            >
              <ChevronRight className="w-3.5 h-3.5" strokeWidth={1.75} />
            </button>
          </div>

          <button
            type="button"
            onClick={onAddRow}
            className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium bg-white border border-slate-200 text-slate-800 hover:bg-slate-100 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" strokeWidth={1.75} />
            Add Row
          </button>

          <span className="hidden xl:inline text-xs text-slate-500 ml-1 tabular-nums">
            US Letter · 8.5 × 11 in (612 × 792 pt)
          </span>
        </div>

        {/* Zoom 50%–125% */}
        <div className="flex items-center border border-slate-200 bg-white shrink-0">
          <button
            type="button"
            onClick={() => onChangeZoom(clampZoom(zoom - 0.1))}
            disabled={zoom <= 0.5}
            aria-label="Zoom out"
            className="p-1.5 text-slate-700 hover:bg-slate-100 disabled:opacity-35 cursor-pointer disabled:cursor-not-allowed"
          >
            <Minus className="w-3.5 h-3.5" strokeWidth={1.75} />
          </button>
          <button
            type="button"
            onClick={() => onChangeZoom(1)}
            title="Reset zoom to 100%"
            aria-label="Reset zoom to 100%"
            className="px-2.5 py-1 text-xs font-mono tabular-nums text-slate-800 hover:bg-slate-100 cursor-pointer"
          >
            {Math.round(zoom * 100)}%
          </button>
          <button
            type="button"
            onClick={() => onChangeZoom(clampZoom(zoom + 0.1))}
            disabled={zoom >= 1.25}
            aria-label="Zoom in"
            className="p-1.5 text-slate-700 hover:bg-slate-100 disabled:opacity-35 cursor-pointer disabled:cursor-not-allowed"
          >
            <Plus className="w-3.5 h-3.5" strokeWidth={1.75} />
          </button>
        </div>
      </div>

      {/* Scrollable WYSIWYG Desk */}
      <div
        className="flex-1 overflow-auto p-6 sm:p-10 flex justify-center items-start"
        onClick={() => {
          onSelect(null);
          setOpenAddMenuCardId(null);
        }}
      >
        <div
          style={{
            width: DOCUMENT_LAYOUT.pageWidthPt * zoom,
            minHeight: DOCUMENT_LAYOUT.pageHeightPt * zoom,
            flexShrink: 0,
          }}
        >
          <article
            onClick={(e) => e.stopPropagation()}
            style={{
              ...cssVars,
              width: DOCUMENT_LAYOUT.pageWidthPt,
              minHeight: DOCUMENT_LAYOUT.pageHeightPt,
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
            {/* Diagonal Ribbons SVG Corner Accents (Top-Right & Bottom-Left/Right) */}
            {theme.cornerAccent === 'diagonal_ribbons' && (
              <>
                <svg
                  aria-hidden="true"
                  className="pointer-events-none absolute top-0 right-0 w-28 h-28 z-10"
                  viewBox="0 0 112 112"
                >
                  <polygon points="32,0 112,0 112,80" fill="var(--card-header-bg)" />
                  <polygon points="18,0 32,0 112,80 112,94" fill="var(--accent)" />
                </svg>
                <svg
                  aria-hidden="true"
                  className="pointer-events-none absolute bottom-0 left-0 w-24 h-12 z-10"
                  viewBox="0 0 96 48"
                >
                  <polygon points="0,48 0,20 74,48" fill="var(--accent)" />
                  <polygon points="0,48 0,34 46,48" fill="var(--card-header-bg)" />
                </svg>
              </>
            )}

            {/* US Letter 792pt page-height guide (visible if content overflows 1 page) */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute left-0 right-0 border-t border-dashed border-amber-500/70 z-20"
              style={{ top: DOCUMENT_LAYOUT.pageHeightPt }}
            />

            <div>
              <PageHeader page={page} theme={theme} onUpdatePageMeta={onUpdatePageMeta} />

              {/* 12-COLUMN GRID ROWS WITH ROW CONTROLS & CARD CONTROLS */}
              <div
                style={{
                  paddingLeft: DOCUMENT_LAYOUT.marginXPt,
                  paddingRight: DOCUMENT_LAYOUT.marginXPt,
                  paddingTop: DOCUMENT_LAYOUT.bodyTopGapPt,
                  paddingBottom: DOCUMENT_LAYOUT.bodyTopGapPt,
                  display: 'flex',
                  flexDirection: 'column',
                  gap: DOCUMENT_LAYOUT.rowGapPt,
                }}
              >
                {page.rows.map((row, rowIdx) => {
                  const rowHasSelection = selection?.rowId === row.id;
                  const currentSplit = getRowSplitKey(row.columns.map((c) => c.colSpan));

                  return (
                    <div key={row.id} className="relative group/row">
                      {/* Row Quick Toolbar (Move Up/Down, Split Ratio 12 / 6+6 / 7+5 / 8+4, Delete) */}
                      <div
                        className={`absolute -top-6 right-0 z-20 flex items-center gap-0.5 bg-slate-900 text-white text-[9.5px] shadow-md px-1 py-0.5 transition-opacity ring-1 ring-white/15 ${
                          rowHasSelection ? 'opacity-100' : 'opacity-0 group-hover/row:opacity-100'
                        }`}
                        onClick={(e) => e.stopPropagation()}
                      >
                        <span className="px-1 text-slate-400 font-mono">Row {rowIdx + 1}</span>
                        {SPLIT_OPTIONS.map((sp) => (
                          <button
                            key={sp}
                            type="button"
                            onClick={() => onChangeRowSplit(rowIdx, sp)}
                            className={`px-1.5 py-0.5 font-mono transition-colors cursor-pointer ${
                              currentSplit === sp
                                ? 'bg-amber-400 text-slate-950 font-bold'
                                : 'text-slate-200 hover:bg-white/15'
                            }`}
                            title={`Split columns ${sp}`}
                            aria-label={`Split columns ${sp}`}
                          >
                            {sp}
                          </button>
                        ))}
                        <span className="w-[1px] h-3 bg-white/20 mx-0.5" />
                        <button
                          type="button"
                          onClick={() => onMoveRow(rowIdx, -1)}
                          disabled={rowIdx === 0}
                          aria-label="Move row up"
                          className="p-0.5 hover:bg-white/15 disabled:opacity-35 cursor-pointer"
                        >
                          <ArrowUp className="w-3 h-3" />
                        </button>
                        <button
                          type="button"
                          onClick={() => onMoveRow(rowIdx, 1)}
                          disabled={rowIdx === page.rows.length - 1}
                          aria-label="Move row down"
                          className="p-0.5 hover:bg-white/15 disabled:opacity-35 cursor-pointer"
                        >
                          <ArrowDown className="w-3 h-3" />
                        </button>
                        {page.rows.length > 1 && (
                          <button
                            type="button"
                            onClick={() => onDeleteRow(rowIdx)}
                            aria-label="Delete row"
                            className="p-0.5 hover:bg-red-600 cursor-pointer"
                          >
                            <Trash2 className="w-3 h-3" />
                          </button>
                        )}
                      </div>

                      <div
                        className="grid grid-cols-12 items-stretch"
                        style={{ gap: DOCUMENT_LAYOUT.colGapPt }}
                      >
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

                              const darkCardElevation: CSSProperties = isDark
                                ? {
                                    boxShadow:
                                      'inset 0 1px 0 rgba(255, 255, 255, 0.06), 0 4px 16px rgba(0, 0, 0, 0.28)',
                                  }
                                : {};

                              const cardSurfaceStyle: CSSProperties =
                                card.variant === 'frameless'
                                  ? {}
                                  : card.variant === 'strip_bar'
                                    ? {
                                        backgroundColor: 'var(--card-bg)',
                                        border: '1px solid var(--border)',
                                        ...darkCardElevation,
                                      }
                                    : card.variant === 'tinted_callout'
                                      ? {
                                          backgroundColor: isDark
                                            ? 'color-mix(in srgb, var(--accent) 12%, var(--card-bg))'
                                            : 'var(--card-bg)',
                                          border: '1px solid var(--accent)',
                                          ...darkCardElevation,
                                        }
                                      : {
                                          backgroundColor: 'var(--card-bg)',
                                          border: '1px solid var(--border)',
                                          ...darkCardElevation,
                                        };

                              return (
                                <div
                                  key={card.id}
                                  draggable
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
                                    outline: isDropOver
                                      ? '2px dashed var(--accent)'
                                      : isCardSelected || isMultiSelected
                                        ? '1.5px solid var(--accent)'
                                        : '1px solid transparent',
                                    outlineOffset: '2px',
                                  }}
                                  className={`relative flex flex-col transition-shadow ${
                                    col.cards.length === 1 && card.variant !== 'frameless'
                                      ? 'flex-1'
                                      : ''
                                  } ${card.variant === 'header_bar_card' ? 'overflow-visible' : ''}`}
                                >
                                  {/* Selected Card Mini-Toolbar */}
                                  {isCardSelected && (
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

                                  {/* Card Header Bar or Strip Bar */}
                                  {card.variant === 'header_bar_card' &&
                                    card.title !== undefined && (
                                      <div
                                        className="flex items-center"
                                        style={{
                                          minHeight: BLOCK_METRICS_PT.cardHeaderHeightPt,
                                          padding: `4px ${DOCUMENT_LAYOUT.cardPadXPt}px`,
                                          borderTopLeftRadius: Math.max(0, blockRadius - 1),
                                          borderTopRightRadius: Math.max(0, blockRadius - 1),
                                          backgroundColor: 'var(--card-header-bg)',
                                          color: 'var(--card-header-text)',
                                          borderBottom: '1.5px solid var(--accent)',
                                        }}
                                      >
                                        <input
                                          type="text"
                                          value={card.title}
                                          aria-label="Card title"
                                          onChange={(e) =>
                                            onUpdateCard(row.id, colIdx, card.id, (prev) => ({
                                              ...prev,
                                              title: e.target.value,
                                            }))
                                          }
                                          className="w-full text-[8px] font-bold uppercase tracking-wider bg-transparent focus:outline-none focus:bg-white/10"
                                          style={{
                                            fontFamily: 'var(--font-heading)',
                                            color: 'var(--card-header-text)',
                                          }}
                                        />
                                      </div>
                                    )}

                                  {card.variant === 'strip_bar' && card.title !== undefined && (
                                    <div
                                      className="flex items-center"
                                      style={{
                                        minHeight: BLOCK_METRICS_PT.stripBarHeaderHeightPt,
                                        padding: `3px ${DOCUMENT_LAYOUT.cardPadXPt}px`,
                                        borderTopLeftRadius: Math.max(0, blockRadius - 1),
                                        borderTopRightRadius: Math.max(0, blockRadius - 1),
                                        backgroundColor: 'var(--accent)',
                                        color: '#0F161B',
                                      }}
                                    >
                                      <input
                                        type="text"
                                        value={card.title}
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
                                    </div>
                                  )}

                                  <div
                                    style={{
                                      padding:
                                        card.variant === 'frameless'
                                          ? '2px 0'
                                          : `${DOCUMENT_LAYOUT.cardPadYPt}px ${DOCUMENT_LAYOUT.cardPadXPt}px`,
                                      display: 'flex',
                                      flexDirection: 'column',
                                      gap: DOCUMENT_LAYOUT.blockGapPt,
                                    }}
                                  >
                                    {card.variant !== 'header_bar_card' &&
                                      card.variant !== 'strip_bar' &&
                                      card.title && (
                                        <input
                                          type="text"
                                          value={card.title}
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
                                                ? 'var(--accent)'
                                                : 'var(--border)',
                                          }}
                                        />
                                      )}

                                    {card.blocks.map((block, bIdx) => (
                                      <div
                                        key={`${card.id}-b${bIdx}`}
                                        onClick={(e) => {
                                          e.stopPropagation();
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

            {/* Page Footer (matches HTML & PDF) */}
            {page.footerStyle !== 'none' && (
              <footer
                className="relative mt-auto flex items-center justify-between border-t"
                style={{
                  padding: `7px ${DOCUMENT_LAYOUT.marginXPt}px 10px`,
                  borderColor: 'var(--border)',
                  fontSize: '6.8px',
                  color: 'var(--muted-text)',
                }}
              >
                {page.footerStyle === 'motif_divider' && (
                  <span
                    aria-hidden="true"
                    className="pointer-events-none absolute left-1/2 -top-[3.5px] w-[6px] h-[6px] -translate-x-1/2 rotate-45"
                    style={{ backgroundColor: 'var(--accent)' }}
                  />
                )}
                <span>
                  {theme.companyName} &nbsp;|&nbsp; {theme.tagline}
                </span>
                <span className="font-bold tabular-nums" style={{ color: 'var(--primary-text)' }}>
                  Page {pageIndex + 1} of {totalPages}
                </span>
                {(page.footerStyle === 'diagonal_wave' ||
                  theme.cornerAccent === 'diagonal_ribbons') && (
                  <>
                    <div
                      aria-hidden="true"
                      className="pointer-events-none absolute bottom-0 left-0 w-36 h-2"
                      style={{
                        backgroundColor: 'var(--accent)',
                        clipPath: 'polygon(0 0, 90% 0, 100% 100%, 0 100%)',
                      }}
                    />
                    <div
                      aria-hidden="true"
                      className="pointer-events-none absolute bottom-0 right-0 w-44 h-2.5"
                      style={{
                        backgroundColor: 'var(--card-header-bg)',
                        clipPath: 'polygon(10% 0, 100% 0, 100% 100%, 0 100%)',
                      }}
                    />
                  </>
                )}
              </footer>
            )}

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
    </section>
  );
});
