import { Plus, Trash2 } from 'lucide-react';
import { FORM_BLOCK_CATALOG } from '../data/formPackPresets';
import type { SelectedCardTarget } from './FormForgeCanvas';
import type {
  CheckboxGroupLayout,
  FieldGridColumnCount,
  FieldGridInputType,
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

      {/* 1. FIELD GRID */}
      {selectedBlock.type === 'field_grid' && (
        <div className="space-y-3">
          <div className="space-y-1">
            <span className="text-xs text-slate-500">Grid Columns</span>
            <div className="grid grid-cols-3 border border-slate-200 p-0.5 bg-slate-100">
              {([1, 2, 4] as FieldGridColumnCount[]).map((c) => (
                <button
                  key={c}
                  type="button"
                  onClick={() =>
                    updateBlock((prev) =>
                      prev.type === 'field_grid' ? { ...prev, columns: c } : prev,
                    )
                  }
                  className={`py-1 text-xs font-medium cursor-pointer ${
                    selectedBlock.columns === c
                      ? 'bg-slate-900 text-white'
                      : 'text-slate-600'
                  }`}
                >
                  {c} Col
                </button>
              ))}
            </div>
          </div>

          <div className="flex items-center justify-between">
            <span className="text-xs text-slate-500">
              Fields ({selectedBlock.fields.length})
            </span>
            <button
              type="button"
              onClick={() =>
                updateBlock((prev) =>
                  prev.type === 'field_grid'
                    ? {
                        ...prev,
                        fields: [
                          ...prev.fields,
                          {
                            name: `field_${Math.random().toString(36).slice(2, 6)}`,
                            label: 'New Field',
                            type: 'text',
                          },
                        ],
                      }
                    : prev,
                )
              }
              className="inline-flex items-center gap-1 text-xs font-medium text-slate-900 hover:underline cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" /> Add Field
            </button>
          </div>

          <div className="space-y-2.5">
            {selectedBlock.fields.map((field, idx) => (
              <div key={idx} className="p-2.5 bg-slate-50 border border-slate-200 space-y-1.5">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-mono text-slate-500">
                    Field {idx + 1}
                  </span>
                  {selectedBlock.fields.length > 1 && (
                    <button
                      type="button"
                      onClick={() =>
                        updateBlock((prev) =>
                          prev.type === 'field_grid'
                            ? {
                                ...prev,
                                fields: prev.fields.filter((_, i) => i !== idx),
                              }
                            : prev,
                        )
                      }
                      className="text-[10.5px] text-red-700 hover:underline cursor-pointer"
                    >
                      Remove
                    </button>
                  )}
                </div>
                <input
                  type="text"
                  value={field.label}
                  onChange={(e) =>
                    updateBlock((prev) =>
                      prev.type === 'field_grid'
                        ? {
                            ...prev,
                            fields: prev.fields.map((f, i) =>
                              i === idx ? { ...f, label: e.target.value } : f,
                            ),
                          }
                        : prev,
                    )
                  }
                  className="w-full px-2 py-1 text-xs bg-white border border-slate-200"
                />
                <div className="grid grid-cols-2 gap-1.5">
                  <select
                    value={field.type}
                    onChange={(e) =>
                      updateBlock((prev) =>
                        prev.type === 'field_grid'
                          ? {
                              ...prev,
                              fields: prev.fields.map((f, i) =>
                                i === idx
                                  ? { ...f, type: e.target.value as FieldGridInputType }
                                  : f,
                              ),
                            }
                          : prev,
                      )
                    }
                    className="px-1.5 py-1 text-xs bg-white border border-slate-200 cursor-pointer"
                  >
                    <option value="text">Text</option>
                    <option value="date">Date</option>
                    <option value="number">Number</option>
                    <option value="phone">Phone</option>
                    <option value="email">Email</option>
                  </select>
                  <label className="flex items-center justify-center gap-1.5 px-1.5 py-1 bg-white border border-slate-200 text-xs cursor-pointer">
                    <input
                      type="checkbox"
                      checked={Boolean(field.inlineLabel)}
                      onChange={(e) =>
                        updateBlock((prev) =>
                          prev.type === 'field_grid'
                            ? {
                                ...prev,
                                fields: prev.fields.map((f, i) =>
                                  i === idx ? { ...f, inlineLabel: e.target.checked } : f,
                                ),
                              }
                            : prev,
                        )
                      }
                      className="accent-slate-900"
                    />
                    Inline
                  </label>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* 2. FILLABLE TABLE (Add/Remove Columns, Rows, Prefilled Row Labels) */}
      {selectedBlock.type === 'fillable_table' && (
        <div className="space-y-4">
          <div className="flex items-center justify-between gap-2 p-2.5 bg-slate-50 border border-slate-200">
            <span className="text-xs font-medium text-slate-700">Row Count</span>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() =>
                  updateBlock((prev) =>
                    prev.type === 'fillable_table'
                      ? { ...prev, rowCount: Math.max(1, prev.rowCount - 1) }
                      : prev,
                  )
                }
                className="px-2 py-0.5 border border-slate-300 bg-white text-xs font-bold cursor-pointer"
              >
                -
              </button>
              <span className="text-xs font-mono tabular-nums w-6 text-center">
                {selectedBlock.rowCount}
              </span>
              <button
                type="button"
                onClick={() =>
                  updateBlock((prev) =>
                    prev.type === 'fillable_table'
                      ? { ...prev, rowCount: Math.min(24, prev.rowCount + 1) }
                      : prev,
                  )
                }
                className="px-2 py-0.5 border border-slate-300 bg-white text-xs font-bold cursor-pointer"
              >
                +
              </button>
            </div>
          </div>

          {/* Columns */}
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-xs text-slate-500">
                Columns ({selectedBlock.columns.length})
              </span>
              <button
                type="button"
                onClick={() =>
                  updateBlock((prev) =>
                    prev.type === 'fillable_table'
                      ? {
                          ...prev,
                          columns: [
                            ...prev.columns,
                            { header: 'Column', widthPct: 20, align: 'left' },
                          ],
                        }
                      : prev,
                  )
                }
                className="inline-flex items-center gap-1 text-xs font-medium text-slate-900 hover:underline cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" /> Add Column
              </button>
            </div>

            {selectedBlock.columns.map((col, cIdx) => (
              <div key={cIdx} className="p-2.5 bg-slate-50 border border-slate-200 space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-mono text-slate-500">
                    Col {cIdx + 1}
                  </span>
                  {selectedBlock.columns.length > 1 && (
                    <button
                      type="button"
                      onClick={() =>
                        updateBlock((prev) =>
                          prev.type === 'fillable_table'
                            ? {
                                ...prev,
                                columns: prev.columns.filter((_, i) => i !== cIdx),
                              }
                            : prev,
                        )
                      }
                      className="text-[10.5px] text-red-700 hover:underline cursor-pointer"
                    >
                      Remove
                    </button>
                  )}
                </div>
                <div className="grid grid-cols-3 gap-1.5">
                  <input
                    type="text"
                    value={col.header}
                    onChange={(e) =>
                      updateBlock((prev) =>
                        prev.type === 'fillable_table'
                          ? {
                              ...prev,
                              columns: prev.columns.map((c, i) =>
                                i === cIdx ? { ...c, header: e.target.value } : c,
                              ),
                            }
                          : prev,
                      )
                    }
                    className="col-span-2 px-2 py-1 text-xs bg-white border border-slate-200"
                  />
                  <input
                    type="number"
                    min={5}
                    max={90}
                    value={col.widthPct}
                    aria-label="Column width percent"
                    onChange={(e) =>
                      updateBlock((prev) =>
                        prev.type === 'fillable_table'
                          ? {
                              ...prev,
                              columns: prev.columns.map((c, i) =>
                                i === cIdx
                                  ? {
                                      ...c,
                                      widthPct: Math.max(5, Number(e.target.value) || 10),
                                    }
                                  : c,
                              ),
                            }
                          : prev,
                      )
                    }
                    className="px-2 py-1 text-xs font-mono tabular-nums bg-white border border-slate-200"
                  />
                </div>

                {/* Prefilled Row Labels per Column */}
                <label className="block space-y-1">
                  <span className="text-xs text-slate-500">
                    Prefilled Row Labels (one per line, optional)
                  </span>
                  <textarea
                    rows={3}
                    value={(col.prefilledValues ?? []).join('\n')}
                    placeholder="Leave blank for empty fillable cells…"
                    onChange={(e) => {
                      const lines = e.target.value.split('\n');
                      const hasContent = lines.some((l) => l.trim().length > 0);
                      updateBlock((prev) =>
                        prev.type === 'fillable_table'
                          ? {
                              ...prev,
                              columns: prev.columns.map((c, i) =>
                                i === cIdx
                                  ? { ...c, prefilledValues: hasContent ? lines : undefined }
                                  : c,
                              ),
                            }
                          : prev,
                      );
                    }}
                    className="w-full px-2 py-1 text-xs bg-white border border-slate-200 focus:outline-none focus:border-slate-900"
                  />
                </label>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* 3. CHECKBOX GROUP */}
      {selectedBlock.type === 'checkbox_group' && (
        <div className="space-y-3">
          <label className="block space-y-1">
            <span className="text-xs text-slate-500">Prompt (Optional)</span>
            <input
              type="text"
              value={selectedBlock.prompt ?? ''}
              onChange={(e) =>
                updateBlock((prev) =>
                  prev.type === 'checkbox_group'
                    ? { ...prev, prompt: e.target.value || undefined }
                    : prev,
                )
              }
              className="w-full px-2.5 py-1.5 text-xs border border-slate-200 bg-white"
            />
          </label>

          <label className="block space-y-1">
            <span className="text-xs text-slate-500">Layout</span>
            <select
              value={selectedBlock.layout}
              onChange={(e) =>
                updateBlock((prev) =>
                  prev.type === 'checkbox_group'
                    ? { ...prev, layout: e.target.value as CheckboxGroupLayout }
                    : prev,
                )
              }
              className="w-full px-2.5 py-1.5 text-xs border border-slate-200 bg-white cursor-pointer"
            >
              <option value="inline">Inline</option>
              <option value="grid_2">2-Column Grid</option>
              <option value="grid_4">4-Column Grid</option>
              <option value="vertical">Vertical Stack</option>
            </select>
          </label>

          <div className="flex items-center justify-between">
            <span className="text-xs text-slate-500">
              Options ({selectedBlock.options.length})
            </span>
            <button
              type="button"
              onClick={() =>
                updateBlock((prev) =>
                  prev.type === 'checkbox_group'
                    ? { ...prev, options: [...prev.options, { label: 'New Option' }] }
                    : prev,
                )
              }
              className="inline-flex items-center gap-1 text-xs font-medium text-slate-900 hover:underline cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" /> Add Option
            </button>
          </div>

          <div className="space-y-2">
            {selectedBlock.options.map((opt, idx) => (
              <div key={idx} className="p-2 bg-slate-50 border border-slate-200 space-y-1.5">
                <div className="flex items-center gap-1.5">
                  <input
                    type="text"
                    value={opt.label}
                    onChange={(e) =>
                      updateBlock((prev) =>
                        prev.type === 'checkbox_group'
                          ? {
                              ...prev,
                              options: prev.options.map((o, i) =>
                                i === idx ? { ...o, label: e.target.value } : o,
                              ),
                            }
                          : prev,
                      )
                    }
                    className="flex-1 px-2 py-1 text-xs bg-white border border-slate-200"
                  />
                  {selectedBlock.options.length > 1 && (
                    <button
                      type="button"
                      onClick={() =>
                        updateBlock((prev) =>
                          prev.type === 'checkbox_group'
                            ? {
                                ...prev,
                                options: prev.options.filter((_, i) => i !== idx),
                              }
                            : prev,
                        )
                      }
                      className="p-1 text-red-700 hover:bg-red-50 cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>
                <label className="flex items-center gap-1.5 text-xs text-slate-600 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={Boolean(opt.hasFillLine)}
                    onChange={(e) =>
                      updateBlock((prev) =>
                        prev.type === 'checkbox_group'
                          ? {
                              ...prev,
                              options: prev.options.map((o, i) =>
                                i === idx ? { ...o, hasFillLine: e.target.checked } : o,
                              ),
                            }
                          : prev,
                      )
                    }
                    className="accent-slate-900"
                  />
                  Include inline fill-in line
                </label>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* 4. MATRIX CHECKLIST (Add/Remove Items & Columns) */}
      {selectedBlock.type === 'matrix_checklist' && (
        <div className="space-y-4">
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-xs text-slate-500">
                Matrix Columns ({selectedBlock.columns.length})
              </span>
              <button
                type="button"
                onClick={() =>
                  updateBlock((prev) =>
                    prev.type === 'matrix_checklist'
                      ? { ...prev, columns: [...prev.columns, 'Flag'] }
                      : prev,
                  )
                }
                className="inline-flex items-center gap-1 text-xs font-medium text-slate-900 hover:underline cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" /> Add Col
              </button>
            </div>
            <div className="flex flex-wrap gap-1.5">
              {selectedBlock.columns.map((col, idx) => (
                <div key={idx} className="flex items-center border border-slate-200 bg-slate-50">
                  <input
                    type="text"
                    value={col}
                    onChange={(e) =>
                      updateBlock((prev) =>
                        prev.type === 'matrix_checklist'
                          ? {
                              ...prev,
                              columns: prev.columns.map((c, i) =>
                                i === idx ? e.target.value : c,
                              ),
                            }
                          : prev,
                      )
                    }
                    className="w-16 px-2 py-1 text-xs bg-transparent"
                  />
                  {selectedBlock.columns.length > 1 && (
                    <button
                      type="button"
                      onClick={() =>
                        updateBlock((prev) =>
                          prev.type === 'matrix_checklist'
                            ? {
                                ...prev,
                                columns: prev.columns.filter((_, i) => i !== idx),
                              }
                            : prev,
                        )
                      }
                      className="px-1.5 text-red-700 hover:bg-red-50 cursor-pointer"
                    >
                      ×
                    </button>
                  )}
                </div>
              ))}
            </div>
          </div>

          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-xs text-slate-500">
                Checklist Items ({selectedBlock.items.length})
              </span>
              <button
                type="button"
                onClick={() =>
                  updateBlock((prev) =>
                    prev.type === 'matrix_checklist'
                      ? { ...prev, items: [...prev.items, 'New inspection item'] }
                      : prev,
                  )
                }
                className="inline-flex items-center gap-1 text-xs font-medium text-slate-900 hover:underline cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" /> Add Item
              </button>
            </div>
            {selectedBlock.items.map((item, idx) => (
              <div key={idx} className="flex items-start gap-1.5">
                <textarea
                  rows={2}
                  value={item}
                  onChange={(e) =>
                    updateBlock((prev) =>
                      prev.type === 'matrix_checklist'
                        ? {
                            ...prev,
                            items: prev.items.map((it, i) =>
                              i === idx ? e.target.value : it,
                            ),
                          }
                        : prev,
                    )
                  }
                  className="flex-1 px-2 py-1 text-xs bg-white border border-slate-200"
                />
                {selectedBlock.items.length > 1 && (
                  <button
                    type="button"
                    onClick={() =>
                      updateBlock((prev) =>
                        prev.type === 'matrix_checklist'
                          ? {
                              ...prev,
                              items: prev.items.filter((_, i) => i !== idx),
                            }
                          : prev,
                      )
                    }
                    className="p-1 text-red-700 hover:bg-red-50 cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>
            ))}
          </div>
        </div>
      )}

      {/* 5. TOTALS STACK */}
      {selectedBlock.type === 'totals_stack' && (
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-xs text-slate-500">
              Summary Rows ({selectedBlock.rows.length})
            </span>
            <button
              type="button"
              onClick={() =>
                updateBlock((prev) =>
                  prev.type === 'totals_stack'
                    ? {
                        ...prev,
                        rows: [
                          ...prev.rows,
                          {
                            label: 'Additional Fee',
                            fieldName: `fee_${Math.random().toString(36).slice(2, 6)}`,
                          },
                        ],
                      }
                    : prev,
                )
              }
              className="inline-flex items-center gap-1 text-xs font-medium text-slate-900 hover:underline cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" /> Add Row
            </button>
          </div>
          {selectedBlock.rows.map((row, idx) => (
            <div key={idx} className="p-2 bg-slate-50 border border-slate-200 space-y-1.5">
              <div className="flex items-center gap-1.5">
                <input
                  type="text"
                  value={row.label}
                  onChange={(e) =>
                    updateBlock((prev) =>
                      prev.type === 'totals_stack'
                        ? {
                            ...prev,
                            rows: prev.rows.map((r, i) =>
                              i === idx ? { ...r, label: e.target.value } : r,
                            ),
                          }
                        : prev,
                    )
                  }
                  className="flex-1 px-2 py-1 text-xs bg-white border border-slate-200"
                />
                {selectedBlock.rows.length > 1 && (
                  <button
                    type="button"
                    onClick={() =>
                      updateBlock((prev) =>
                        prev.type === 'totals_stack'
                          ? { ...prev, rows: prev.rows.filter((_, i) => i !== idx) }
                          : prev,
                      )
                    }
                    className="p-1 text-red-700 hover:bg-red-50 cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>
              <label className="flex items-center gap-1.5 text-xs text-slate-600 cursor-pointer">
                <input
                  type="checkbox"
                  checked={Boolean(row.highlight)}
                  onChange={(e) =>
                    updateBlock((prev) =>
                      prev.type === 'totals_stack'
                        ? {
                            ...prev,
                            rows: prev.rows.map((r, i) =>
                              i === idx ? { ...r, highlight: e.target.checked } : r,
                            ),
                          }
                        : prev,
                    )
                  }
                  className="accent-slate-900"
                />
                Highlight Total Row
              </label>
            </div>
          ))}
        </div>
      )}

      {/* 6. RULED NOTES */}
      {selectedBlock.type === 'ruled_notes' && (
        <div className="space-y-3">
          <div className="space-y-1">
            <span className="text-xs text-slate-500">Notes Mode</span>
            <div className="grid grid-cols-2 border border-slate-200 p-0.5 bg-slate-100">
              {(['lined', 'open_box'] as const).map((m) => (
                <button
                  key={m}
                  type="button"
                  onClick={() =>
                    updateBlock((prev) =>
                      prev.type === 'ruled_notes' ? { ...prev, mode: m } : prev,
                    )
                  }
                  className={`py-1.5 text-xs font-medium cursor-pointer ${
                    selectedBlock.mode === m
                      ? 'bg-slate-900 text-white'
                      : 'text-slate-600'
                  }`}
                >
                  {m === 'lined' ? 'Ruled Lines' : 'Open Box'}
                </button>
              ))}
            </div>
          </div>

          <label className="block space-y-1">
            <span className="text-xs text-slate-500">
              Line Count ({selectedBlock.lineCount})
            </span>
            <input
              type="range"
              min={2}
              max={12}
              value={selectedBlock.lineCount}
              onChange={(e) =>
                updateBlock((prev) =>
                  prev.type === 'ruled_notes'
                    ? { ...prev, lineCount: Number(e.target.value) }
                    : prev,
                )
              }
              className="w-full accent-slate-900"
            />
          </label>
        </div>
      )}

      {/* 7. NUMBERED CLAUSES (Toggle Checkboxes on Contract Clauses) */}
      {selectedBlock.type === 'numbered_clauses' && (
        <div className="space-y-3">
          <div className="space-y-1">
            <span className="text-xs text-slate-500">Badge Style</span>
            <div className="grid grid-cols-2 border border-slate-200 p-0.5 bg-slate-100">
              {(['circle', 'plain_number'] as const).map((bs) => (
                <button
                  key={bs}
                  type="button"
                  onClick={() =>
                    updateBlock((prev) =>
                      prev.type === 'numbered_clauses'
                        ? { ...prev, badgeStyle: bs }
                        : prev,
                    )
                  }
                  className={`py-1.5 text-xs font-medium cursor-pointer ${
                    selectedBlock.badgeStyle === bs
                      ? 'bg-slate-900 text-white'
                      : 'text-slate-600'
                  }`}
                >
                  {bs === 'circle' ? 'Circle Badge' : 'Plain Number'}
                </button>
              ))}
            </div>
          </div>

          <label className="block space-y-1">
            <span className="text-xs text-slate-500">Intro Statement (Optional)</span>
            <textarea
              rows={2}
              value={selectedBlock.introText ?? ''}
              onChange={(e) =>
                updateBlock((prev) =>
                  prev.type === 'numbered_clauses'
                    ? { ...prev, introText: e.target.value || undefined }
                    : prev,
                )
              }
              className="w-full px-2 py-1.5 text-xs border border-slate-200 bg-white"
            />
          </label>

          <div className="flex items-center justify-between">
            <span className="text-xs text-slate-500">
              Clauses ({selectedBlock.items.length})
            </span>
            <button
              type="button"
              onClick={() =>
                updateBlock((prev) =>
                  prev.type === 'numbered_clauses'
                    ? {
                        ...prev,
                        items: [
                          ...prev.items,
                          {
                            number: String(prev.items.length + 1),
                            title: 'Additional Term',
                            body: 'Describe contract clause obligations and policies here.',
                            includeCheckbox: true,
                          },
                        ],
                      }
                    : prev,
                )
              }
              className="inline-flex items-center gap-1 text-xs font-medium text-slate-900 hover:underline cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" /> Add Clause
            </button>
          </div>

          <div className="space-y-2.5">
            {selectedBlock.items.map((item, idx) => (
              <div key={idx} className="p-2.5 bg-slate-50 border border-slate-200 space-y-1.5">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-mono text-slate-500">
                    Clause #{item.number}
                  </span>
                  {selectedBlock.items.length > 1 && (
                    <button
                      type="button"
                      onClick={() =>
                        updateBlock((prev) =>
                          prev.type === 'numbered_clauses'
                            ? {
                                ...prev,
                                items: prev.items.filter((_, i) => i !== idx),
                              }
                            : prev,
                        )
                      }
                      className="text-[10.5px] text-red-700 hover:underline cursor-pointer"
                    >
                      Remove
                    </button>
                  )}
                </div>
                <input
                  type="text"
                  value={item.title}
                  onChange={(e) =>
                    updateBlock((prev) =>
                      prev.type === 'numbered_clauses'
                        ? {
                            ...prev,
                            items: prev.items.map((it, i) =>
                              i === idx ? { ...it, title: e.target.value } : it,
                            ),
                          }
                        : prev,
                    )
                  }
                  className="w-full px-2 py-1 text-xs font-medium bg-white border border-slate-200"
                />
                <textarea
                  rows={3}
                  value={item.body}
                  onChange={(e) =>
                    updateBlock((prev) =>
                      prev.type === 'numbered_clauses'
                        ? {
                            ...prev,
                            items: prev.items.map((it, i) =>
                              i === idx ? { ...it, body: e.target.value } : it,
                            ),
                          }
                        : prev,
                    )
                  }
                  className="w-full px-2 py-1 text-xs bg-white border border-slate-200"
                />
                <label className="flex items-center gap-1.5 text-xs text-slate-700 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={Boolean(item.includeCheckbox)}
                    onChange={(e) =>
                      updateBlock((prev) =>
                        prev.type === 'numbered_clauses'
                          ? {
                              ...prev,
                              items: prev.items.map((it, i) =>
                                i === idx
                                  ? { ...it, includeCheckbox: e.target.checked }
                                  : it,
                              ),
                            }
                          : prev,
                      )
                    }
                    className="accent-slate-900"
                  />
                  Show acknowledgment checkbox
                </label>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* 8. SIGNATURE ROW */}
      {selectedBlock.type === 'signature_row' && (
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-xs text-slate-500">
              Signers ({selectedBlock.signers.length})
            </span>
            <button
              type="button"
              onClick={() =>
                updateBlock((prev) =>
                  prev.type === 'signature_row'
                    ? {
                        ...prev,
                        signers: [
                          ...prev.signers,
                          { label: 'Additional Signer', includeDate: true },
                        ],
                      }
                    : prev,
                )
              }
              className="inline-flex items-center gap-1 text-xs font-medium text-slate-900 hover:underline cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" /> Add Signer
            </button>
          </div>
          {selectedBlock.signers.map((signer, idx) => (
            <div key={idx} className="p-2 bg-slate-50 border border-slate-200 space-y-1.5">
              <div className="flex items-center gap-1.5">
                <input
                  type="text"
                  value={signer.label}
                  onChange={(e) =>
                    updateBlock((prev) =>
                      prev.type === 'signature_row'
                        ? {
                            ...prev,
                            signers: prev.signers.map((s, i) =>
                              i === idx ? { ...s, label: e.target.value } : s,
                            ),
                          }
                        : prev,
                    )
                  }
                  className="flex-1 px-2 py-1 text-xs bg-white border border-slate-200"
                />
                {selectedBlock.signers.length > 1 && (
                  <button
                    type="button"
                    onClick={() =>
                      updateBlock((prev) =>
                        prev.type === 'signature_row'
                          ? {
                              ...prev,
                              signers: prev.signers.filter((_, i) => i !== idx),
                            }
                          : prev,
                      )
                    }
                    className="p-1 text-red-700 hover:bg-red-50 cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>
              <label className="flex items-center gap-1.5 text-xs text-slate-600 cursor-pointer">
                <input
                  type="checkbox"
                  checked={signer.includeDate}
                  onChange={(e) =>
                    updateBlock((prev) =>
                      prev.type === 'signature_row'
                        ? {
                            ...prev,
                            signers: prev.signers.map((s, i) =>
                              i === idx ? { ...s, includeDate: e.target.checked } : s,
                            ),
                          }
                        : prev,
                    )
                  }
                  className="accent-slate-900"
                />
                Include Date field
              </label>
            </div>
          ))}
        </div>
      )}
    </aside>
  );
}
