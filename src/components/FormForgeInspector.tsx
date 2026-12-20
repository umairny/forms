import { useState } from 'react';
import {
  ArrowDown,
  ArrowUp,
  ChevronLeft,
  Copy,
  Layers,
  Plus,
  SlidersHorizontal,
  Trash2,
} from 'lucide-react';
import { FORM_BLOCK_CATALOG } from '../data/formPackPresets';
import { BlockInspector } from './inspector/BlockInspector';
import type { SelectedCardTarget } from './FormForgeCanvas';
import type {
  FormBlock,
  FormBlockType,
  FormPage,
  PageFooterStyle,
  PageHeaderStyle,
  SectionCard,
  SectionCardVariant,
} from '../types/formPack';

interface FormForgeInspectorProps {
  page: FormPage;
  totalPages: number;
  selection: SelectedCardTarget | null;
  onSelect: (next: SelectedCardTarget | null) => void;
  onUpdatePage: (updater: (prev: FormPage) => FormPage) => void;
  onDuplicatePage: () => void;
  onDeletePage: () => void;
  onAddRow: () => void;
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

const CARD_VARIANTS: Array<{ value: SectionCardVariant; label: string }> = [
  { value: 'header_bar_card', label: 'Header Bar' },
  { value: 'tinted_callout', label: 'Tinted Callout' },
  { value: 'frameless', label: 'Frameless' },
  { value: 'strip_bar', label: 'Strip Bar' },
];

const HEADER_STYLE_OPTIONS: Array<{ value: PageHeaderStyle; label: string }> = [
  { value: 'logo_split_header', label: 'Logo Split' },
  { value: 'photo_hero_split', label: 'Photo Hero' },
  { value: 'dark_emblem_hero', label: 'Dark Emblem' },
  { value: 'compact_banner', label: 'Compact Banner' },
  { value: 'ribbon_title_bar', label: 'Ribbon Title' },
];

const FOOTER_STYLE_OPTIONS: Array<{ value: PageFooterStyle; label: string }> = [
  { value: 'motif_divider', label: 'Motif Divider' },
  { value: 'diagonal_wave', label: 'Diagonal Wave' },
  { value: 'none', label: 'None' },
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
  page,
  totalPages,
  selection,
  onSelect,
  onUpdatePage,
  onDuplicatePage,
  onDeletePage,
  onAddRow,
  onDuplicateCard,
  onDeleteCard,
  onUpdateCard,
  onUpdateBlock,
  onAddBlockToCard,
  onDeleteBlock,
}: FormForgeInspectorProps) {
  const [confirmingDeletePage, setConfirmingDeletePage] = useState(false);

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
      <aside className="w-full lg:w-[312px] xl:w-[330px] shrink-0 bg-white border-t lg:border-t-0 lg:border-l border-slate-200 flex flex-col lg:h-[calc(100vh-56px)]">
        {/* Sticky Inspector Header */}
        <div className="shrink-0 px-4 py-2.5 border-b border-slate-200 bg-slate-50 flex items-center justify-between gap-2">
          <div className="flex items-center gap-1.5 min-w-0">
            <SlidersHorizontal
              className="w-3.5 h-3.5 text-slate-600 shrink-0"
              strokeWidth={1.75}
              aria-hidden="true"
            />
            <h2 className="text-xs font-semibold text-slate-900 truncate">Page Inspector</h2>
          </div>
          <span className="text-[11px] text-slate-500 tabular-nums shrink-0">
            {page.rows.length} {page.rows.length === 1 ? 'row' : 'rows'} · {cardsOnPage.length}{' '}
            {cardsOnPage.length === 1 ? 'card' : 'cards'}
          </span>
        </div>

        {/* Scrollable Body */}
        <div className="flex-1 lg:overflow-y-auto p-4 space-y-5">
          <p className="text-xs text-slate-500 leading-relaxed">
            Click any card on the canvas or in the outline below to edit its title, style, or
            fields.
          </p>

          {/* Page Metadata & Chrome */}
          <section className="space-y-3">
            <label className="block space-y-1">
              <span className="text-xs text-slate-500">Page Title</span>
              <input
                type="text"
                value={page.title}
                placeholder="e.g. Client Intake Form"
                onChange={(e) => onUpdatePage((prev) => ({ ...prev, title: e.target.value }))}
                className="w-full px-2.5 py-1.5 text-xs border border-slate-200 bg-white text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-slate-900"
              />
            </label>

            <label className="block space-y-1">
              <span className="text-xs text-slate-500">Subtitle</span>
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
                className="w-full px-2.5 py-1.5 text-xs border border-slate-200 bg-white text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-slate-900"
              />
            </label>

            <div className="grid grid-cols-2 gap-2">
              <label className="block space-y-1">
                <span className="text-xs text-slate-500">Header Style</span>
                <select
                  value={page.headerStyle}
                  onChange={(e) =>
                    onUpdatePage((prev) => ({
                      ...prev,
                      headerStyle: e.target.value as PageHeaderStyle,
                    }))
                  }
                  className="w-full px-2 py-1.5 text-xs border border-slate-200 bg-white text-slate-900 focus:outline-none focus:border-slate-900 cursor-pointer"
                >
                  {HEADER_STYLE_OPTIONS.map((opt) => (
                    <option key={opt.value} value={opt.value}>
                      {opt.label}
                    </option>
                  ))}
                </select>
              </label>

              <label className="block space-y-1">
                <span className="text-xs text-slate-500">Footer Style</span>
                <select
                  value={page.footerStyle}
                  onChange={(e) =>
                    onUpdatePage((prev) => ({
                      ...prev,
                      footerStyle: e.target.value as PageFooterStyle,
                    }))
                  }
                  className="w-full px-2 py-1.5 text-xs border border-slate-200 bg-white text-slate-900 focus:outline-none focus:border-slate-900 cursor-pointer"
                >
                  {FOOTER_STYLE_OPTIONS.map((opt) => (
                    <option key={opt.value} value={opt.value}>
                      {opt.label}
                    </option>
                  ))}
                </select>
              </label>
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
                <p className="text-[11px] text-slate-400">
                  Available on Photo Hero and Dark Emblem headers.
                </p>
              )}
            </div>
          </section>

          {/* Quick Card Outline */}
          <section className="pt-4 border-t border-slate-200 space-y-2">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-1.5">
                <Layers className="w-3.5 h-3.5 text-slate-500" strokeWidth={1.75} />
                <h3 className="text-xs font-semibold text-slate-900">Cards on Page</h3>
              </div>
              <button
                type="button"
                onClick={onAddRow}
                className="inline-flex items-center gap-1 px-2 py-1 text-[11px] font-medium bg-slate-900 text-white hover:bg-slate-800 transition-colors cursor-pointer"
              >
                <Plus className="w-3 h-3" strokeWidth={2} />
                Add Row
              </button>
            </div>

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
          </section>
        </div>

        {/* Pinned Page Actions Footer */}
        <div className="shrink-0 p-3 border-t border-slate-200 bg-slate-50/80">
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
    <aside className="w-full lg:w-[312px] xl:w-[330px] shrink-0 bg-white border-t lg:border-t-0 lg:border-l border-slate-200 flex flex-col lg:h-[calc(100vh-56px)]">
      {/* Sticky Card Inspector Header */}
      <div className="shrink-0 px-3 py-2.5 border-b border-slate-200 bg-slate-50 flex items-center justify-between gap-2">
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
      <div className="flex-1 lg:overflow-y-auto p-4 space-y-5">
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
                <p className="text-[11px] text-amber-700">
                  Add a title or switch to Frameless / Tinted Callout so the header bar isn&apos;t
                  blank.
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
          {selectedCard.blocks.length > 1 && (
            <div className="flex items-center gap-1">
              <button
                type="button"
                disabled={safeBlockIndex === 0}
                onClick={() => {
                  const targetIdx = safeBlockIndex - 1;
                  updateCard((prev) => {
                    const next = [...prev.blocks];
                    const item = next[safeBlockIndex];
                    const swap = next[targetIdx];
                    if (!item || !swap) return prev;
                    next[safeBlockIndex] = swap;
                    next[targetIdx] = item;
                    return { ...prev, blocks: next };
                  });
                  onSelect({ ...selection, blockIndex: targetIdx });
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
                  const targetIdx = safeBlockIndex + 1;
                  updateCard((prev) => {
                    const next = [...prev.blocks];
                    const item = next[safeBlockIndex];
                    const swap = next[targetIdx];
                    if (!item || !swap) return prev;
                    next[safeBlockIndex] = swap;
                    next[targetIdx] = item;
                    return { ...prev, blocks: next };
                  });
                  onSelect({ ...selection, blockIndex: targetIdx });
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
            </div>
          )}
        </div>

        <BlockInspector selectedBlock={selectedBlock} updateBlock={updateBlock} />
      </div>
    </aside>
  );
}
