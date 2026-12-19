import { Plus, Trash2 } from 'lucide-react';
import { FORM_BLOCK_CATALOG } from '../data/formPackPresets';
import { BlockInspector } from './inspector/BlockInspector';
import type { SelectedCardTarget } from './FormForgeCanvas';
import type {
  FormBlock,
  FormBlockType,
  FormPage,
  PageFooterStyle,
  SectionCard,
  SectionCardVariant,
} from '../types/formPack';

interface FormForgeInspectorProps {
  page: FormPage;
  totalPages: number;
  selection: SelectedCardTarget | null;
  onSelect: (next: SelectedCardTarget | null) => void;
  onUpdatePage: (updater: (prev: FormPage) => FormPage) => void;
  onDeletePage: () => void;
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
  onDeleteBlock: (
    rowId: string,
    colIndex: number,
    cardId: string,
    blockIndex: number,
  ) => void;
}

const CARD_VARIANTS: Array<{ value: SectionCardVariant; label: string }> = [
  { value: 'header_bar_card', label: 'Header Bar' },
  { value: 'tinted_callout', label: 'Tinted Callout' },
  { value: 'frameless', label: 'Frameless' },
  { value: 'strip_bar', label: 'Strip Bar' },
];

export function FormForgeInspector({
  page,
  totalPages,
  selection,
  onSelect,
  onUpdatePage,
  onDeletePage,
  onUpdateCard,
  onUpdateBlock,
  onAddBlockToCard,
  onDeleteBlock,
}: FormForgeInspectorProps) {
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
  /*  Page Inspector Fallback (when no card is selected)                      */
  /* ------------------------------------------------------------------------ */
  if (!selection || !selectedCard || !selectedBlock) {
    return (
      <aside className="w-full lg:w-[312px] xl:w-[330px] shrink-0 bg-white border-t lg:border-t-0 lg:border-l border-slate-200 p-4 space-y-5 lg:h-[calc(100vh-56px)] lg:overflow-y-auto">
        <div className="space-y-1">
          <h2 className="text-xs font-semibold text-slate-900">Page Inspector</h2>
          <p className="text-xs text-slate-500 leading-relaxed">
            Click any card or block on the 8.5×11″ canvas to configure its title, variant, table columns, or clauses.
          </p>
        </div>

        <section className="pt-4 border-t border-slate-200 space-y-3">
          <label className="block space-y-1">
            <span className="text-xs text-slate-500">Page Title</span>
            <input
              type="text"
              value={page.title}
              onChange={(e) =>
                onUpdatePage((prev) => ({ ...prev, title: e.target.value }))
              }
              className="w-full px-2.5 py-1.5 text-xs border border-slate-200 bg-white text-slate-900 focus:outline-none focus:border-slate-900"
            />
          </label>

          <label className="block space-y-1">
            <span className="text-xs text-slate-500">Subtitle</span>
            <input
              type="text"
              value={page.subtitle ?? ''}
              onChange={(e) =>
                onUpdatePage((prev) => ({
                  ...prev,
                  subtitle: e.target.value || undefined,
                }))
              }
              className="w-full px-2.5 py-1.5 text-xs border border-slate-200 bg-white text-slate-900 focus:outline-none focus:border-slate-900"
            />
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
              className="w-full px-2.5 py-1.5 text-xs border border-slate-200 bg-white text-slate-900 cursor-pointer"
            >
              <option value="diagonal_wave">Diagonal Wave</option>
              <option value="motif_divider">Motif Divider</option>
              <option value="none">None</option>
            </select>
          </label>

          <label className="flex items-center justify-between gap-2 px-2.5 py-2 border border-slate-200 cursor-pointer">
            <span className="text-xs text-slate-700">Show Hero Photo Banner</span>
            <input
              type="checkbox"
              checked={page.showHeroPhoto}
              onChange={(e) =>
                onUpdatePage((prev) => ({
                  ...prev,
                  showHeroPhoto: e.target.checked,
                }))
              }
              className="accent-slate-900 cursor-pointer"
            />
          </label>
        </section>

        {/* Quick Card Outline */}
        <section className="pt-4 border-t border-slate-200 space-y-2">
          <h3 className="text-xs font-semibold text-slate-900">Cards on Page</h3>
          <div className="divide-y divide-slate-100 border border-slate-200">
            {page.rows.flatMap((row) =>
              row.columns.flatMap((col, cIdx) =>
                col.cards.map((card) => (
                  <button
                    key={card.id}
                    type="button"
                    onClick={() =>
                      onSelect({
                        rowId: row.id,
                        colIndex: cIdx,
                        cardId: card.id,
                        blockIndex: 0,
                      })
                    }
                    className="w-full flex items-center justify-between gap-2 px-2.5 py-2 text-left text-xs text-slate-700 hover:bg-slate-50 cursor-pointer"
                  >
                    <span className="truncate font-medium">
                      {card.title || card.blocks[0]?.type || 'Section Card'}
                    </span>
                    <span className="text-xs font-mono text-slate-400 shrink-0">
                      col-{col.colSpan}
                    </span>
                  </button>
                )),
              ),
            )}
          </div>
        </section>

        {totalPages > 1 && (
          <div className="pt-2">
            <button
              type="button"
              onClick={onDeletePage}
              className="w-full inline-flex items-center justify-center gap-1.5 py-2 text-xs text-red-700 border border-red-200 hover:bg-red-50 transition-colors cursor-pointer"
            >
              <Trash2 className="w-3.5 h-3.5" strokeWidth={1.6} />
              Delete Current Page
            </button>
          </div>
        )}
      </aside>
    );
  }

  /* ------------------------------------------------------------------------ */
  /*  Selected Card & Block Property Inspector                                */
  /* ------------------------------------------------------------------------ */
  const updateCard = (updater: (prev: SectionCard) => SectionCard) =>
    onUpdateCard(selection.rowId, selection.colIndex, selection.cardId, updater);

  const updateBlock = (updater: (prev: FormBlock) => FormBlock) =>
    onUpdateBlock(
      selection.rowId,
      selection.colIndex,
      selection.cardId,
      safeBlockIndex,
      updater,
    );

  return (
    <aside className="w-full lg:w-[312px] xl:w-[330px] shrink-0 bg-white border-t lg:border-t-0 lg:border-l border-slate-200 p-4 space-y-5 lg:h-[calc(100vh-56px)] lg:overflow-y-auto">
      {/* Card Settings */}
      <section className="space-y-3 pb-4 border-b border-slate-200">
        <div className="flex items-center justify-between gap-2">
          <h2 className="text-xs font-semibold text-slate-900">Card Inspector</h2>
          <button
            type="button"
            onClick={() => onSelect(null)}
            className="text-xs text-slate-500 hover:text-slate-900 cursor-pointer"
          >
            Page Settings
          </button>
        </div>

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
            className="w-full px-2.5 py-1.5 text-xs border border-slate-200 bg-white text-slate-900 focus:outline-none focus:border-slate-900"
          />
        </label>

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
                className={`px-2 py-1 text-[10.5px] font-mono border cursor-pointer ${
                  idx === safeBlockIndex
                    ? 'bg-slate-900 text-white border-slate-900'
                    : 'bg-slate-50 text-slate-600 border-slate-200 hover:border-slate-400'
                }`}
              >
                {idx + 1}. {blk.type}
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* Active Block Controls Header */}
      <div className="flex items-center justify-between">
        <span className="text-xs font-semibold text-slate-900 font-mono">
          {selectedBlock.type}
        </span>
        {selectedCard.blocks.length > 1 && (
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
            className="text-xs text-red-700 hover:underline cursor-pointer"
          >
            Remove Block
          </button>
        )}
      </div>

      <BlockInspector selectedBlock={selectedBlock} updateBlock={updateBlock} />
    </aside>
  );
}
