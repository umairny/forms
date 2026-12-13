import {
  ArrowDown,
  ArrowUp,
  Copy,
  Plus,
  Trash2,
} from 'lucide-react';
import {
  DOCUMENT_DIMENSIONS,
  type DocumentSize,
  type FieldInputType,
  type KitDocument,
  type PageBlock,
  type SignatureFieldType,
} from '../types/kit';

interface RightInspectorProps {
  document: KitDocument;
  pageIndex: number;
  selectedBlockIndex: number | null;
  onSelectBlock: (blockIndex: number | null) => void;
  onUpdateDocument: (updater: (prev: KitDocument) => KitDocument) => void;
  onUpdateBlock: (blockIndex: number, updater: (prev: PageBlock) => PageBlock) => void;
  onMoveBlock: (blockIndex: number, direction: -1 | 1) => void;
  onDuplicateBlock: (blockIndex: number) => void;
  onDeleteBlock: (blockIndex: number) => void;
  onDeletePage: (pageIndex: number) => void;
}

const BLOCK_TITLES: Record<PageBlock['type'], string> = {
  header: 'Header Block',
  field_row: 'Text Input Row',
  yes_no_checklist: 'Yes/No Checklist',
  clause_list: 'Legal Clause List',
  checkbox_choice: 'Checkbox Choice',
  signature_block: 'Signature Block',
  info_card: 'Care & Info Card',
  menu_section: 'Menu Category',
  button_links: 'Delivery Link Buttons',
};

const ALL_SIGNATURE_FIELDS: Array<{ id: SignatureFieldType; label: string }> = [
  { id: 'client_signature', label: 'Client Signature' },
  { id: 'date', label: 'Date Line' },
  { id: 'guardian_signature', label: 'Guardian Signature (Under 18)' },
];

export function RightInspector({
  document,
  pageIndex,
  selectedBlockIndex,
  onSelectBlock,
  onUpdateDocument,
  onUpdateBlock,
  onMoveBlock,
  onDuplicateBlock,
  onDeleteBlock,
  onDeletePage,
}: RightInspectorProps) {
  const activePage = document.pages[pageIndex] ?? document.pages[0];
  const selectedBlock =
    selectedBlockIndex !== null ? activePage.blocks[selectedBlockIndex] ?? null : null;

  /* ------------------------------------------------------------------------ */
  /*  Page & Document Settings when no block is selected                      */
  /* ------------------------------------------------------------------------ */
  if (selectedBlock === null || selectedBlockIndex === null) {
    return (
      <aside className="w-full lg:w-[310px] xl:w-[328px] shrink-0 bg-[#FBF9F6] border-t lg:border-t-0 lg:border-l border-[#2B2420]/12 lg:h-[calc(100vh-56px)] lg:overflow-y-auto p-5 space-y-6">
        <div className="space-y-1">
          <h2 className="text-xs font-medium text-[#2B2420]">Page Inspector</h2>
          <p className="text-xs text-[#7A6F68] leading-relaxed">
            Click any block on the canvas to edit its properties, or configure document settings below.
          </p>
        </div>

        {/* Document Title & Size */}
        <section className="pt-4 border-t border-[#2B2420]/12 space-y-3.5">
          <div className="space-y-1">
            <label htmlFor="doc-title-input" className="block text-xs text-[#7A6F68]">
              Document Title
            </label>
            <input
              id="doc-title-input"
              type="text"
              value={document.title}
              onChange={(e) =>
                onUpdateDocument((prev) => ({ ...prev, title: e.target.value }))
              }
              className="w-full px-2.5 py-2 text-xs bg-white border border-[#2B2420]/18 text-[#2B2420] focus:outline-none focus:border-[#2B2420]"
            />
          </div>

          <div className="space-y-1">
            <label htmlFor="doc-size-select" className="block text-xs text-[#7A6F68]">
              Paper / Card Dimensions
            </label>
            <select
              id="doc-size-select"
              value={document.size}
              onChange={(e) =>
                onUpdateDocument((prev) => ({
                  ...prev,
                  size: e.target.value as DocumentSize,
                }))
              }
              className="w-full px-2.5 py-2 text-xs bg-white border border-[#2B2420]/18 text-[#2B2420] focus:outline-none focus:border-[#2B2420] cursor-pointer"
            >
              {(Object.keys(DOCUMENT_DIMENSIONS) as DocumentSize[]).map((sizeKey) => (
                <option key={sizeKey} value={sizeKey}>
                  {DOCUMENT_DIMENSIONS[sizeKey].label}
                </option>
              ))}
            </select>
          </div>

          <div className="space-y-1">
            <label htmlFor="page-label-input" className="block text-xs text-[#7A6F68]">
              Active Page Label
            </label>
            <input
              id="page-label-input"
              type="text"
              value={activePage.pageLabel ?? ''}
              placeholder={`Page ${pageIndex + 1}`}
              onChange={(e) =>
                onUpdateDocument((prev) => ({
                  ...prev,
                  pages: prev.pages.map((p, idx) =>
                    idx === pageIndex ? { ...p, pageLabel: e.target.value } : p,
                  ),
                }))
              }
              className="w-full px-2.5 py-2 text-xs bg-white border border-[#2B2420]/18 text-[#2B2420] focus:outline-none focus:border-[#2B2420]"
            />
          </div>
        </section>

        {/* Page Blocks Outline */}
        <section className="pt-4 border-t border-[#2B2420]/12 space-y-2.5">
          <div className="flex items-baseline justify-between">
            <h3 className="text-xs font-medium text-[#2B2420]">Blocks on Page</h3>
            <span className="text-xs text-[#7A6F68] tabular-nums">
              {activePage.blocks.length}
            </span>
          </div>
          <div className="divide-y divide-[#2B2420]/10 border-t border-b border-[#2B2420]/10">
            {activePage.blocks.map((block, idx) => (
              <button
                key={`${activePage.id}-outline-${idx}`}
                type="button"
                onClick={() => onSelectBlock(idx)}
                className="w-full flex items-center justify-between gap-2 py-2 px-2 text-left text-xs text-[#2B2420] hover:bg-[#EFEAE2]/70 transition-colors cursor-pointer"
              >
                <span className="truncate">
                  {String(idx + 1).padStart(2, '0')}. {BLOCK_TITLES[block.type]}
                </span>
                <span className="text-xs font-mono text-[#7A6F68] shrink-0">
                  {block.type}
                </span>
              </button>
            ))}
          </div>
        </section>

        {document.pages.length > 1 && (
          <div className="pt-2">
            <button
              type="button"
              onClick={() => onDeletePage(pageIndex)}
              className="w-full inline-flex items-center justify-center gap-1.5 px-3 py-2 text-xs text-red-800 border border-red-800/25 hover:bg-red-50 transition-colors cursor-pointer"
            >
              <Trash2 className="w-3.5 h-3.5" strokeWidth={1.6} />
              Remove Page {pageIndex + 1}
            </button>
          </div>
        )}
      </aside>
    );
  }

  /* ------------------------------------------------------------------------ */
  /*  Selected Block Inspector                                                */
  /* ------------------------------------------------------------------------ */
  return (
    <aside className="w-full lg:w-[310px] xl:w-[328px] shrink-0 bg-[#FBF9F6] border-t lg:border-t-0 lg:border-l border-[#2B2420]/12 lg:h-[calc(100vh-56px)] lg:overflow-y-auto p-5 space-y-5">
      {/* Inspector Header & Quick Actions */}
      <div className="flex items-start justify-between gap-2 pb-4 border-b border-[#2B2420]/12">
        <div className="min-w-0">
          <p className="text-xs font-mono text-[#7A6F68]">
            Block {selectedBlockIndex + 1} Â· {selectedBlock.type}
          </p>
          <h2 className="text-sm font-medium text-[#2B2420] mt-0.5">
            {BLOCK_TITLES[selectedBlock.type]}
          </h2>
        </div>
        <div className="flex items-center border border-[#2B2420]/15 bg-white shrink-0">
          <button
            type="button"
            onClick={() => onMoveBlock(selectedBlockIndex, -1)}
            disabled={selectedBlockIndex === 0}
            aria-label="Move block up"
            className="p-1.5 text-[#2B2420] hover:bg-[#EFEAE2] disabled:opacity-35 cursor-pointer disabled:cursor-not-allowed"
          >
            <ArrowUp className="w-3.5 h-3.5" strokeWidth={1.6} />
          </button>
          <button
            type="button"
            onClick={() => onMoveBlock(selectedBlockIndex, 1)}
            disabled={selectedBlockIndex === activePage.blocks.length - 1}
            aria-label="Move block down"
            className="p-1.5 text-[#2B2420] hover:bg-[#EFEAE2] disabled:opacity-35 cursor-pointer disabled:cursor-not-allowed"
          >
            <ArrowDown className="w-3.5 h-3.5" strokeWidth={1.6} />
          </button>
          <button
            type="button"
            onClick={() => onDuplicateBlock(selectedBlockIndex)}
            aria-label="Duplicate block"
            className="p-1.5 text-[#2B2420] hover:bg-[#EFEAE2] cursor-pointer"
          >
            <Copy className="w-3.5 h-3.5" strokeWidth={1.6} />
          </button>
          <button
            type="button"
            onClick={() => onDeleteBlock(selectedBlockIndex)}
            aria-label="Delete block"
            className="p-1.5 text-red-800 hover:bg-red-50 cursor-pointer"
          >
            <Trash2 className="w-3.5 h-3.5" strokeWidth={1.6} />
          </button>
        </div>
      </div>

      {/* Block-Specific Property Forms */}
      {selectedBlock.type === 'header' && (
        <div className="space-y-3.5">
          <div className="space-y-1">
            <label className="block text-xs text-[#7A6F68]">Eyebrow</label>
            <input
              type="text"
              value={selectedBlock.eyebrow}
              onChange={(e) =>
                onUpdateBlock(selectedBlockIndex, (prev) =>
                  prev.type === 'header' ? { ...prev, eyebrow: e.target.value } : prev,
                )
              }
              className="w-full px-2.5 py-2 text-xs bg-white border border-[#2B2420]/18 text-[#2B2420] focus:outline-none focus:border-[#2B2420]"
            />
          </div>
          <div className="space-y-1">
            <label className="block text-xs text-[#7A6F68]">Display Title</label>
            <input
              type="text"
              value={selectedBlock.title}
              onChange={(e) =>
                onUpdateBlock(selectedBlockIndex, (prev) =>
                  prev.type === 'header' ? { ...prev, title: e.target.value } : prev,
                )
              }
              className="w-full px-2.5 py-2 text-xs bg-white border border-[#2B2420]/18 text-[#2B2420] focus:outline-none focus:border-[#2B2420]"
            />
          </div>
          <div className="space-y-1">
            <label className="block text-xs text-[#7A6F68]">Subtitle</label>
            <textarea
              rows={3}
              value={selectedBlock.subtitle}
              onChange={(e) =>
                onUpdateBlock(selectedBlockIndex, (prev) =>
                  prev.type === 'header' ? { ...prev, subtitle: e.target.value } : prev,
                )
              }
              className="w-full px-2.5 py-2 text-xs bg-white border border-[#2B2420]/18 text-[#2B2420] focus:outline-none focus:border-[#2B2420]"
            />
          </div>
        </div>
      )}

      {selectedBlock.type === 'field_row' && (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <span className="text-xs text-[#7A6F68]">
              Columns ({selectedBlock.columns.length} / 3)
            </span>
            {selectedBlock.columns.length < 3 && (
              <button
                type="button"
                onClick={() =>
                  onUpdateBlock(selectedBlockIndex, (prev) => {
                    if (prev.type !== 'field_row') return prev;
                    const suffix = Math.random().toString(36).slice(2, 6);
                    return {
                      ...prev,
                      columns: [
                        ...prev.columns,
                        {
                          label: 'New Field',
                          fieldName: `field_${suffix}`,
                          type: 'text',
                        },
                      ],
                    };
                  })
                }
                className="inline-flex items-center gap-1 text-xs font-medium text-[#2B2420] hover:underline cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" strokeWidth={1.75} />
                Add Column
              </button>
            )}
          </div>

          <div className="space-y-4 divide-y divide-[#2B2420]/10">
            {selectedBlock.columns.map((col, colIdx) => (
              <div key={colIdx} className="pt-3 first:pt-0 space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-medium text-[#2B2420]">
                    Column {colIdx + 1}
                  </span>
                  {selectedBlock.columns.length > 1 && (
                    <button
                      type="button"
                      onClick={() =>
                        onUpdateBlock(selectedBlockIndex, (prev) =>
                          prev.type === 'field_row'
                            ? {
                                ...prev,
                                columns: prev.columns.filter((_, i) => i !== colIdx),
                              }
                            : prev,
                        )
                      }
                      className="text-xs text-red-800 hover:underline cursor-pointer"
                    >
                      Remove
                    </button>
                  )}
                </div>
                <input
                  type="text"
                  value={col.label}
                  placeholder="Field label"
                  onChange={(e) =>
                    onUpdateBlock(selectedBlockIndex, (prev) =>
                      prev.type === 'field_row'
                        ? {
                            ...prev,
                            columns: prev.columns.map((c, i) =>
                              i === colIdx ? { ...c, label: e.target.value } : c,
                            ),
                          }
                        : prev,
                    )
                  }
                  className="w-full px-2.5 py-1.5 text-xs bg-white border border-[#2B2420]/18 text-[#2B2420] focus:outline-none focus:border-[#2B2420]"
                />
                <div className="grid grid-cols-2 gap-2">
                  <input
                    type="text"
                    value={col.fieldName}
                    placeholder="acroform_id"
                    onChange={(e) =>
                      onUpdateBlock(selectedBlockIndex, (prev) =>
                        prev.type === 'field_row'
                          ? {
                              ...prev,
                              columns: prev.columns.map((c, i) =>
                                i === colIdx
                                  ? {
                                      ...c,
                                      fieldName: e.target.value.replace(/[^a-zA-Z0-9_.-]/g, '_'),
                                    }
                                  : c,
                              ),
                            }
                          : prev,
                      )
                    }
                    className="w-full px-2 py-1.5 text-xs font-mono bg-white border border-[#2B2420]/18 text-[#2B2420] focus:outline-none focus:border-[#2B2420]"
                  />
                  <select
                    value={col.type}
                    onChange={(e) =>
                      onUpdateBlock(selectedBlockIndex, (prev) =>
                        prev.type === 'field_row'
                          ? {
                              ...prev,
                              columns: prev.columns.map((c, i) =>
                                i === colIdx
                                  ? { ...c, type: e.target.value as FieldInputType }
                                  : c,
                              ),
                            }
                          : prev,
                      )
                    }
                    className="w-full px-2 py-1.5 text-xs bg-white border border-[#2B2420]/18 text-[#2B2420] focus:outline-none focus:border-[#2B2420] cursor-pointer"
                  >
                    <option value="text">Text</option>
                    <option value="date">Date</option>
                    <option value="phone">Phone</option>
                    <option value="email">Email</option>
                  </select>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {selectedBlock.type === 'yes_no_checklist' && (
        <div className="space-y-4">
          <div className="space-y-1">
            <label className="block text-xs text-[#7A6F68]">Section Title</label>
            <input
              type="text"
              value={selectedBlock.sectionTitle}
              onChange={(e) =>
                onUpdateBlock(selectedBlockIndex, (prev) =>
                  prev.type === 'yes_no_checklist'
                    ? { ...prev, sectionTitle: e.target.value }
                    : prev,
                )
              }
              className="w-full px-2.5 py-2 text-xs bg-white border border-[#2B2420]/18 text-[#2B2420] focus:outline-none focus:border-[#2B2420]"
            />
          </div>

          <div className="space-y-2.5">
            <div className="flex items-center justify-between">
              <span className="text-xs text-[#7A6F68]">
                Questions ({selectedBlock.items.length})
              </span>
              <button
                type="button"
                onClick={() =>
                  onUpdateBlock(selectedBlockIndex, (prev) => {
                    if (prev.type !== 'yes_no_checklist') return prev;
                    return {
                      ...prev,
                      items: [
                        ...prev.items,
                        {
                          id: `q_${Math.random().toString(36).slice(2, 7)}`,
                          question: 'New client screening question?',
                        },
                      ],
                    };
                  })
                }
                className="inline-flex items-center gap-1 text-xs font-medium text-[#2B2420] hover:underline cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" strokeWidth={1.75} />
                Add Question
              </button>
            </div>

            <div className="space-y-2.5">
              {selectedBlock.items.map((item, idx) => (
                <div key={item.id} className="space-y-1 pb-2.5 border-b border-[#2B2420]/10">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-mono text-[#7A6F68]">
                      #{idx + 1} Â· {item.id}
                    </span>
                    {selectedBlock.items.length > 1 && (
                      <button
                        type="button"
                        onClick={() =>
                          onUpdateBlock(selectedBlockIndex, (prev) =>
                            prev.type === 'yes_no_checklist'
                              ? {
                                  ...prev,
                                  items: prev.items.filter((_, i) => i !== idx),
                                }
                              : prev,
                          )
                        }
                        className="text-xs text-red-800 hover:underline cursor-pointer"
                      >
                        Remove
                      </button>
                    )}
                  </div>
                  <textarea
                    rows={2}
                    value={item.question}
                    onChange={(e) =>
                      onUpdateBlock(selectedBlockIndex, (prev) =>
                        prev.type === 'yes_no_checklist'
                          ? {
                              ...prev,
                              items: prev.items.map((it, i) =>
                                i === idx ? { ...it, question: e.target.value } : it,
                              ),
                            }
                          : prev,
                      )
                    }
                    className="w-full px-2.5 py-1.5 text-xs bg-white border border-[#2B2420]/18 text-[#2B2420] focus:outline-none focus:border-[#2B2420]"
                  />
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {selectedBlock.type === 'clause_list' && (
        <div className="space-y-4">
          <div className="space-y-1">
            <label className="block text-xs text-[#7A6F68]">Section Title</label>
            <input
              type="text"
              value={selectedBlock.sectionTitle}
              onChange={(e) =>
                onUpdateBlock(selectedBlockIndex, (prev) =>
                  prev.type === 'clause_list'
                    ? { ...prev, sectionTitle: e.target.value }
                    : prev,
                )
              }
              className="w-full px-2.5 py-2 text-xs bg-white border border-[#2B2420]/18 text-[#2B2420] focus:outline-none focus:border-[#2B2420]"
            />
          </div>

          <div className="space-y-2.5">
            <div className="flex items-center justify-between">
              <span className="text-xs text-[#7A6F68]">
                Clauses ({selectedBlock.clauses.length})
              </span>
              <button
                type="button"
                onClick={() =>
                  onUpdateBlock(selectedBlockIndex, (prev) =>
                    prev.type === 'clause_list'
                      ? {
                          ...prev,
                          clauses: [
                            ...prev.clauses,
                            'New studio policy or consent disclosure clause.',
                          ],
                        }
                      : prev,
                  )
                }
                className="inline-flex items-center gap-1 text-xs font-medium text-[#2B2420] hover:underline cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" strokeWidth={1.75} />
                Add Clause
              </button>
            </div>

            {selectedBlock.clauses.map((clause, idx) => (
              <div key={idx} className="space-y-1 pb-2.5 border-b border-[#2B2420]/10">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-mono text-[#7A6F68]">
                    Clause {String(idx + 1).padStart(2, '0')}
                  </span>
                  {selectedBlock.clauses.length > 1 && (
                    <button
                      type="button"
                      onClick={() =>
                        onUpdateBlock(selectedBlockIndex, (prev) =>
                          prev.type === 'clause_list'
                            ? {
                                ...prev,
                                clauses: prev.clauses.filter((_, i) => i !== idx),
                              }
                            : prev,
                        )
                      }
                      className="text-xs text-red-800 hover:underline cursor-pointer"
                    >
                      Remove
                    </button>
                  )}
                </div>
                <textarea
                  rows={3}
                  value={clause}
                  onChange={(e) =>
                    onUpdateBlock(selectedBlockIndex, (prev) =>
                      prev.type === 'clause_list'
                        ? {
                            ...prev,
                            clauses: prev.clauses.map((c, i) =>
                              i === idx ? e.target.value : c,
                            ),
                          }
                        : prev,
                    )
                  }
                  className="w-full px-2.5 py-1.5 text-xs bg-white border border-[#2B2420]/18 text-[#2B2420] focus:outline-none focus:border-[#2B2420]"
                />
              </div>
            ))}
          </div>
        </div>
      )}

      {selectedBlock.type === 'checkbox_choice' && (
        <div className="space-y-4">
          <div className="space-y-1">
            <label className="block text-xs text-[#7A6F68]">Prompt</label>
            <input
              type="text"
              value={selectedBlock.prompt}
              onChange={(e) =>
                onUpdateBlock(selectedBlockIndex, (prev) =>
                  prev.type === 'checkbox_choice'
                    ? { ...prev, prompt: e.target.value }
                    : prev,
                )
              }
              className="w-full px-2.5 py-2 text-xs bg-white border border-[#2B2420]/18 text-[#2B2420] focus:outline-none focus:border-[#2B2420]"
            />
          </div>

          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-xs text-[#7A6F68]">
                Options ({selectedBlock.options.length})
              </span>
              <button
                type="button"
                onClick={() =>
                  onUpdateBlock(selectedBlockIndex, (prev) =>
                    prev.type === 'checkbox_choice'
                      ? { ...prev, options: [...prev.options, 'New Choice Option'] }
                      : prev,
                  )
                }
                className="inline-flex items-center gap-1 text-xs font-medium text-[#2B2420] hover:underline cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" strokeWidth={1.75} />
                Add Option
              </button>
            </div>

            {selectedBlock.options.map((opt, idx) => (
              <div key={idx} className="flex items-center gap-2">
                <input
                  type="text"
                  value={opt}
                  onChange={(e) =>
                    onUpdateBlock(selectedBlockIndex, (prev) =>
                      prev.type === 'checkbox_choice'
                        ? {
                            ...prev,
                            options: prev.options.map((o, i) =>
                              i === idx ? e.target.value : o,
                            ),
                          }
                        : prev,
                    )
                  }
                  className="flex-1 px-2.5 py-1.5 text-xs bg-white border border-[#2B2420]/18 text-[#2B2420] focus:outline-none focus:border-[#2B2420]"
                />
                {selectedBlock.options.length > 1 && (
                  <button
                    type="button"
                    aria-label="Remove option"
                    onClick={() =>
                      onUpdateBlock(selectedBlockIndex, (prev) =>
                        prev.type === 'checkbox_choice'
                          ? {
                              ...prev,
                              options: prev.options.filter((_, i) => i !== idx),
                            }
                          : prev,
                      )
                    }
                    className="p-1.5 text-red-800 hover:bg-red-50 cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" strokeWidth={1.6} />
                  </button>
                )}
              </div>
            ))}
          </div>
        </div>
      )}

      {selectedBlock.type === 'signature_block' && (
        <div className="space-y-3">
          <p className="text-xs text-[#7A6F68]">
            Toggle which signature and date fields appear on this signature line.
          </p>
          <div className="space-y-2">
            {ALL_SIGNATURE_FIELDS.map((sigField) => {
              const checked = selectedBlock.fields.includes(sigField.id);
              return (
                <label
                  key={sigField.id}
                  className="flex items-center justify-between gap-3 px-3 py-2.5 bg-white border border-[#2B2420]/15 cursor-pointer"
                >
                  <span className="text-xs text-[#2B2420]">{sigField.label}</span>
                  <input
                    type="checkbox"
                    checked={checked}
                    onChange={() =>
                      onUpdateBlock(selectedBlockIndex, (prev) => {
                        if (prev.type !== 'signature_block') return prev;
                        if (prev.fields.includes(sigField.id)) {
                          if (prev.fields.length === 1) return prev;
                          return {
                            ...prev,
                            fields: prev.fields.filter((f) => f !== sigField.id),
                          };
                        }
                        return {
                          ...prev,
                          fields: [...prev.fields, sigField.id],
                        };
                      })
                    }
                    className="accent-[#2B2420] w-3.5 h-3.5 cursor-pointer"
                  />
                </label>
              );
            })}
          </div>
        </div>
      )}

      {selectedBlock.type === 'info_card' && (
        <div className="space-y-4">
          <div className="space-y-1">
            <label className="block text-xs text-[#7A6F68]">Card Headline</label>
            <input
              type="text"
              value={selectedBlock.headline}
              onChange={(e) =>
                onUpdateBlock(selectedBlockIndex, (prev) =>
                  prev.type === 'info_card' ? { ...prev, headline: e.target.value } : prev,
                )
              }
              className="w-full px-2.5 py-2 text-xs bg-white border border-[#2B2420]/18 text-[#2B2420] focus:outline-none focus:border-[#2B2420]"
            />
          </div>

          <label className="flex items-center justify-between gap-3 px-3 py-2.5 bg-white border border-[#2B2420]/15 cursor-pointer">
            <div>
              <span className="block text-xs font-medium text-[#2B2420]">
                QR Code Placeholder
              </span>
              <span className="block text-xs text-[#7A6F68]">
                Show booking / review QR slot
              </span>
            </div>
            <input
              type="checkbox"
              checked={Boolean(selectedBlock.showQrPlaceholder)}
              onChange={(e) =>
                onUpdateBlock(selectedBlockIndex, (prev) =>
                  prev.type === 'info_card'
                    ? { ...prev, showQrPlaceholder: e.target.checked }
                    : prev,
                )
              }
              className="accent-[#2B2420] w-4 h-4 cursor-pointer"
            />
          </label>

          <div className="space-y-2.5">
            <div className="flex items-center justify-between">
              <span className="text-xs text-[#7A6F68]">
                Bullet Points ({selectedBlock.bullets.length})
              </span>
              <button
                type="button"
                onClick={() =>
                  onUpdateBlock(selectedBlockIndex, (prev) =>
                    prev.type === 'info_card'
                      ? {
                          ...prev,
                          bullets: [...prev.bullets, 'Add an aftercare or studio tip here.'],
                        }
                      : prev,
                  )
                }
                className="inline-flex items-center gap-1 text-xs font-medium text-[#2B2420] hover:underline cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" strokeWidth={1.75} />
                Add Bullet
              </button>
            </div>

            {selectedBlock.bullets.map((bullet, idx) => (
              <div key={idx} className="space-y-1 pb-2 border-b border-[#2B2420]/10">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-mono text-[#7A6F68]">
                    Bullet {idx + 1}
                  </span>
                  {selectedBlock.bullets.length > 1 && (
                    <button
                      type="button"
                      onClick={() =>
                        onUpdateBlock(selectedBlockIndex, (prev) =>
                          prev.type === 'info_card'
                            ? {
                                ...prev,
                                bullets: prev.bullets.filter((_, i) => i !== idx),
                              }
                            : prev,
                        )
                      }
                      className="text-xs text-red-800 hover:underline cursor-pointer"
                    >
                      Remove
                    </button>
                  )}
                </div>
                <textarea
                  rows={2}
                  value={bullet}
                  onChange={(e) =>
                    onUpdateBlock(selectedBlockIndex, (prev) =>
                      prev.type === 'info_card'
                        ? {
                            ...prev,
                            bullets: prev.bullets.map((b, i) =>
                              i === idx ? e.target.value : b,
                            ),
                          }
                        : prev,
                    )
                  }
                  className="w-full px-2.5 py-1.5 text-xs bg-white border border-[#2B2420]/18 text-[#2B2420] focus:outline-none focus:border-[#2B2420]"
                />
              </div>
            ))}
          </div>
        </div>
      )}

      {selectedBlock.type === 'menu_section' && (
        <div className="space-y-4">
          <div className="space-y-1">
            <label className="block text-xs text-[#7A6F68]">Category Title</label>
            <input
              type="text"
              value={selectedBlock.category}
              onChange={(e) =>
                onUpdateBlock(selectedBlockIndex, (prev) =>
                  prev.type === 'menu_section'
                    ? { ...prev, category: e.target.value }
                    : prev,
                )
              }
              className="w-full px-2.5 py-2 text-xs bg-white border border-[#2B2420]/18 text-[#2B2420] focus:outline-none focus:border-[#2B2420]"
            />
          </div>

          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-xs text-[#7A6F68]">
                Services ({selectedBlock.items.length})
              </span>
              <button
                type="button"
                onClick={() =>
                  onUpdateBlock(selectedBlockIndex, (prev) =>
                    prev.type === 'menu_section'
                      ? {
                          ...prev,
                          items: [
                            ...prev.items,
                            {
                              name: 'New Studio Service',
                              price: '$95',
                              note: '60 min Â· Description and duration.',
                            },
                          ],
                        }
                      : prev,
                  )
                }
                className="inline-flex items-center gap-1 text-xs font-medium text-[#2B2420] hover:underline cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" strokeWidth={1.75} />
                Add Service
              </button>
            </div>

            {selectedBlock.items.map((item, idx) => (
              <div key={idx} className="space-y-2 pb-3 border-b border-[#2B2420]/10">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-mono text-[#7A6F68]">
                    Service {idx + 1}
                  </span>
                  {selectedBlock.items.length > 1 && (
                    <button
                      type="button"
                      onClick={() =>
                        onUpdateBlock(selectedBlockIndex, (prev) =>
                          prev.type === 'menu_section'
                            ? {
                                ...prev,
                                items: prev.items.filter((_, i) => i !== idx),
                              }
                            : prev,
                        )
                      }
                      className="text-xs text-red-800 hover:underline cursor-pointer"
                    >
                      Remove
                    </button>
                  )}
                </div>
                <div className="grid grid-cols-3 gap-2">
                  <input
                    type="text"
                    value={item.name}
                    placeholder="Service name"
                    onChange={(e) =>
                      onUpdateBlock(selectedBlockIndex, (prev) =>
                        prev.type === 'menu_section'
                          ? {
                              ...prev,
                              items: prev.items.map((it, i) =>
                                i === idx ? { ...it, name: e.target.value } : it,
                              ),
                            }
                          : prev,
                      )
                    }
                    className="col-span-2 px-2.5 py-1.5 text-xs bg-white border border-[#2B2420]/18 text-[#2B2420] focus:outline-none focus:border-[#2B2420]"
                  />
                  <input
                    type="text"
                    value={item.price}
                    placeholder="$0"
                    onChange={(e) =>
                      onUpdateBlock(selectedBlockIndex, (prev) =>
                        prev.type === 'menu_section'
                          ? {
                              ...prev,
                              items: prev.items.map((it, i) =>
                                i === idx ? { ...it, price: e.target.value } : it,
                              ),
                            }
                          : prev,
                      )
                    }
                    className="px-2 py-1.5 text-xs tabular-nums bg-white border border-[#2B2420]/18 text-[#2B2420] focus:outline-none focus:border-[#2B2420]"
                  />
                </div>
                <input
                  type="text"
                  value={item.note ?? ''}
                  placeholder="Optional duration or treatment note"
                  onChange={(e) =>
                    onUpdateBlock(selectedBlockIndex, (prev) =>
                      prev.type === 'menu_section'
                        ? {
                            ...prev,
                            items: prev.items.map((it, i) =>
                              i === idx
                                ? { ...it, note: e.target.value || undefined }
                                : it,
                            ),
                          }
                        : prev,
                    )
                  }
                  className="w-full px-2.5 py-1.5 text-xs bg-white border border-[#2B2420]/18 text-[#7A6F68] focus:text-[#2B2420] focus:outline-none focus:border-[#2B2420]"
                />
              </div>
            ))}
          </div>
        </div>
      )}

      {selectedBlock.type === 'button_links' && (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <span className="text-xs text-[#7A6F68]">
              Template Buttons ({selectedBlock.buttons.length})
            </span>
            <button
              type="button"
              onClick={() =>
                onUpdateBlock(selectedBlockIndex, (prev) =>
                  prev.type === 'button_links'
                    ? {
                        ...prev,
                        buttons: [
                          ...prev.buttons,
                          {
                            label: 'Open Template Link',
                            url: 'https://studiokit.example.com/template',
                          },
                        ],
                      }
                    : prev,
                )
              }
              className="inline-flex items-center gap-1 text-xs font-medium text-[#2B2420] hover:underline cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" strokeWidth={1.75} />
              Add Button
            </button>
          </div>

          {selectedBlock.buttons.map((btn, idx) => (
            <div key={idx} className="space-y-2 pb-3 border-b border-[#2B2420]/10">
              <div className="flex items-center justify-between">
                <span className="text-xs font-mono text-[#7A6F68]">
                  Button {idx + 1}
                </span>
                {selectedBlock.buttons.length > 1 && (
                  <button
                    type="button"
                    onClick={() =>
                      onUpdateBlock(selectedBlockIndex, (prev) =>
                        prev.type === 'button_links'
                          ? {
                              ...prev,
                              buttons: prev.buttons.filter((_, i) => i !== idx),
                            }
                          : prev,
                      )
                    }
                    className="text-xs text-red-800 hover:underline cursor-pointer"
                  >
                    Remove
                  </button>
                )}
              </div>
              <input
                type="text"
                value={btn.label}
                placeholder="Button label"
                onChange={(e) =>
                  onUpdateBlock(selectedBlockIndex, (prev) =>
                    prev.type === 'button_links'
                      ? {
                          ...prev,
                          buttons: prev.buttons.map((b, i) =>
                            i === idx ? { ...b, label: e.target.value } : b,
                          ),
                        }
                      : prev,
                  )
                }
                className="w-full px-2.5 py-1.5 text-xs bg-white border border-[#2B2420]/18 text-[#2B2420] focus:outline-none focus:border-[#2B2420]"
              />
              <input
                type="url"
                value={btn.url}
                placeholder="https://..."
                onChange={(e) =>
                  onUpdateBlock(selectedBlockIndex, (prev) =>
                    prev.type === 'button_links'
                      ? {
                          ...prev,
                          buttons: prev.buttons.map((b, i) =>
                            i === idx ? { ...b, url: e.target.value } : b,
                          ),
                        }
                      : prev,
                  )
                }
                className="w-full px-2.5 py-1.5 text-xs font-mono bg-white border border-[#2B2420]/18 text-[#7A6F68] focus:text-[#2B2420] focus:outline-none focus:border-[#2B2420]"
              />
            </div>
          ))}
        </div>
      )}
    </aside>
  );
}
