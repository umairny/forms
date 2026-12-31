import { ArrowDown, ArrowUp, Plus, Trash2 } from 'lucide-react';
import { deriveFieldName, isAutoFieldName } from '../../lib/packOps';
import type {
  CheckboxGroupLayout,
  FieldGridColumnCount,
  FieldGridInputType,
  FormBlock,
} from '../../types/formPack';

interface BlockInspectorProps {
  selectedBlock: FormBlock;
  updateBlock: (updater: (prev: FormBlock) => FormBlock) => void;
  usedFieldNames?: ReadonlySet<string>;
}

function moveItem<T>(items: T[], index: number, delta: -1 | 1): T[] {
  const target = index + delta;
  if (target < 0 || target >= items.length) return items;
  const next = [...items];
  const a = next[index];
  const b = next[target];
  if (a === undefined || b === undefined) return items;
  next[index] = b;
  next[target] = a;
  return next;
}

function ItemReorderButtons({
  index,
  length,
  onMove,
  label,
}: {
  index: number;
  length: number;
  onMove: (delta: -1 | 1) => void;
  label: string;
}) {
  if (length <= 1) return null;
  return (
    <div className="inline-flex items-center gap-0.5">
      <button
        type="button"
        disabled={index === 0}
        onClick={() => onMove(-1)}
        title={`Move ${label} up`}
        aria-label={`Move ${label} up`}
        className="p-0.5 text-slate-400 hover:text-slate-900 disabled:opacity-30 disabled:cursor-not-allowed cursor-pointer"
      >
        <ArrowUp className="w-3 h-3" strokeWidth={1.75} />
      </button>
      <button
        type="button"
        disabled={index >= length - 1}
        onClick={() => onMove(1)}
        title={`Move ${label} down`}
        aria-label={`Move ${label} down`}
        className="p-0.5 text-slate-400 hover:text-slate-900 disabled:opacity-30 disabled:cursor-not-allowed cursor-pointer"
      >
        <ArrowDown className="w-3 h-3" strokeWidth={1.75} />
      </button>
    </div>
  );
}

function normalizeColumnWidths<T extends { widthPct: number }>(cols: T[]): T[] {
  if (cols.length === 0) return cols;
  const total = cols.reduce((sum, c) => sum + Math.max(5, c.widthPct), 0);
  if (total <= 0) {
    const even = Math.floor(100 / cols.length);
    return cols.map((c, idx) => ({
      ...c,
      widthPct: idx === 0 ? 100 - even * (cols.length - 1) : even,
    }));
  }
  const scaled = cols.map((c) => Math.max(5, Math.round((Math.max(5, c.widthPct) / total) * 100)));
  const diff = 100 - scaled.reduce((s, n) => s + n, 0);
  if (scaled[0] !== undefined) {
    scaled[0] = Math.max(5, scaled[0] + diff);
  }
  return cols.map((c, idx) => ({ ...c, widthPct: scaled[idx] ?? c.widthPct }));
}

export function BlockInspector({
  selectedBlock,
  updateBlock,
  usedFieldNames,
}: BlockInspectorProps) {
  return (
    <>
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
                    selectedBlock.columns === c ? 'bg-slate-900 text-white' : 'text-slate-600'
                  }`}
                >
                  {c} Col
                </button>
              ))}
            </div>
          </div>

          <div className="flex items-center justify-between">
            <span className="text-xs text-slate-500">Fields ({selectedBlock.fields.length})</span>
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
                            name: deriveFieldName('New Field', usedFieldNames),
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
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-mono text-slate-500">Field {idx + 1}</span>
                  <div className="flex items-center gap-1.5">
                    <ItemReorderButtons
                      index={idx}
                      length={selectedBlock.fields.length}
                      label="field"
                      onMove={(delta) =>
                        updateBlock((prev) =>
                          prev.type === 'field_grid'
                            ? { ...prev, fields: moveItem(prev.fields, idx, delta) }
                            : prev,
                        )
                      }
                    />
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
                </div>
                <input
                  type="text"
                  aria-label={`Field ${idx + 1} label`}
                  value={field.label}
                  onChange={(e) => {
                    const nextLabel = e.target.value;
                    updateBlock((prev) =>
                      prev.type === 'field_grid'
                        ? {
                            ...prev,
                            fields: prev.fields.map((f, i) => {
                              if (i !== idx) return f;
                              const nextName = isAutoFieldName(f.name, f.label)
                                ? deriveFieldName(nextLabel, usedFieldNames)
                                : f.name;
                              return { ...f, label: nextLabel, name: nextName };
                            }),
                          }
                        : prev,
                    );
                  }}
                  className="w-full px-2 py-1 text-xs bg-white border border-slate-200"
                />
                <label className="flex items-center gap-1.5">
                  <span className="text-[10px] text-slate-400 shrink-0">PDF ID</span>
                  <input
                    type="text"
                    aria-label={`Field ${idx + 1} PDF name`}
                    value={field.name}
                    onChange={(e) => {
                      const sanitized = e.target.value.replace(/[^a-zA-Z0-9_]/g, '_');
                      updateBlock((prev) =>
                        prev.type === 'field_grid'
                          ? {
                              ...prev,
                              fields: prev.fields.map((f, i) =>
                                i === idx ? { ...f, name: sanitized } : f,
                              ),
                            }
                          : prev,
                      );
                    }}
                    className="flex-1 min-w-0 px-1.5 py-0.5 text-[10.5px] font-mono text-slate-600 bg-white border border-slate-200"
                  />
                </label>
                <div className="grid grid-cols-3 gap-1">
                  <select
                    aria-label={`Field ${idx + 1} type`}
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
                    className="px-1 py-1 text-[11px] bg-white border border-slate-200 cursor-pointer"
                  >
                    <option value="text">Text</option>
                    <option value="date">Date</option>
                    <option value="number">Number</option>
                    <option value="currency">Currency</option>
                    <option value="phone">Phone</option>
                    <option value="email">Email</option>
                  </select>
                  <label className="flex items-center justify-center gap-1 px-1 py-1 bg-white border border-slate-200 text-[11px] cursor-pointer">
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
                  <label className="flex items-center justify-center gap-1 px-1 py-1 bg-white border border-slate-200 text-[11px] cursor-pointer">
                    <input
                      type="checkbox"
                      checked={Boolean(field.required)}
                      onChange={(e) =>
                        updateBlock((prev) =>
                          prev.type === 'field_grid'
                            ? {
                                ...prev,
                                fields: prev.fields.map((f, i) =>
                                  i === idx ? { ...f, required: e.target.checked || undefined } : f,
                                ),
                              }
                            : prev,
                        )
                      }
                      className="accent-slate-900"
                    />
                    Req *
                  </label>
                </div>
                <input
                  type="text"
                  aria-label={`Field ${idx + 1} placeholder`}
                  placeholder="Optional hint / placeholder…"
                  value={field.placeholder ?? ''}
                  onChange={(e) =>
                    updateBlock((prev) =>
                      prev.type === 'field_grid'
                        ? {
                            ...prev,
                            fields: prev.fields.map((f, i) =>
                              i === idx ? { ...f, placeholder: e.target.value || undefined } : f,
                            ),
                          }
                        : prev,
                    )
                  }
                  className="w-full px-1.5 py-0.5 text-[10.5px] bg-white border border-slate-200 text-slate-600 placeholder:text-slate-400"
                />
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

            {(() => {
              const widthTotal = selectedBlock.columns.reduce((sum, c) => sum + c.widthPct, 0);
              const balanced = widthTotal === 100;
              return (
                <div className="flex items-center justify-between gap-2 px-2 py-1 text-[11px] border border-slate-200 bg-slate-50">
                  <span
                    className={
                      balanced ? 'text-emerald-700 font-medium' : 'text-amber-700 font-medium'
                    }
                  >
                    Total width: {widthTotal}%
                  </span>
                  {!balanced && (
                    <button
                      type="button"
                      onClick={() =>
                        updateBlock((prev) =>
                          prev.type === 'fillable_table'
                            ? { ...prev, columns: normalizeColumnWidths(prev.columns) }
                            : prev,
                        )
                      }
                      className="font-medium text-slate-900 underline cursor-pointer"
                    >
                      Auto-fit 100%
                    </button>
                  )}
                </div>
              );
            })()}

            {selectedBlock.columns.map((col, cIdx) => (
              <div key={cIdx} className="p-2.5 bg-slate-50 border border-slate-200 space-y-2">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-mono text-slate-500">Col {cIdx + 1}</span>
                  <div className="flex items-center gap-1.5">
                    <ItemReorderButtons
                      index={cIdx}
                      length={selectedBlock.columns.length}
                      label="column"
                      onMove={(delta) =>
                        updateBlock((prev) =>
                          prev.type === 'fillable_table'
                            ? { ...prev, columns: moveItem(prev.columns, cIdx, delta) }
                            : prev,
                        )
                      }
                    />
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
                </div>
                <div className="grid grid-cols-4 gap-1.5">
                  <input
                    type="text"
                    aria-label={`Column ${cIdx + 1} header`}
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
                    className="px-1.5 py-1 text-xs font-mono tabular-nums bg-white border border-slate-200"
                  />
                  <select
                    aria-label={`Column ${cIdx + 1} alignment`}
                    value={col.align ?? 'left'}
                    onChange={(e) =>
                      updateBlock((prev) =>
                        prev.type === 'fillable_table'
                          ? {
                              ...prev,
                              columns: prev.columns.map((c, i) =>
                                i === cIdx
                                  ? {
                                      ...c,
                                      align: e.target.value as 'left' | 'center' | 'right',
                                    }
                                  : c,
                              ),
                            }
                          : prev,
                      )
                    }
                    className="px-1 py-1 text-xs bg-white border border-slate-200 cursor-pointer"
                  >
                    <option value="left">Left</option>
                    <option value="center">Center</option>
                    <option value="right">Right</option>
                  </select>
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
            <span className="text-xs text-slate-500">Options ({selectedBlock.options.length})</span>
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
                <div className="flex items-center gap-1">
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
                    className="flex-1 min-w-0 px-2 py-1 text-xs bg-white border border-slate-200"
                  />
                  <ItemReorderButtons
                    index={idx}
                    length={selectedBlock.options.length}
                    label="option"
                    onMove={(delta) =>
                      updateBlock((prev) =>
                        prev.type === 'checkbox_group'
                          ? { ...prev, options: moveItem(prev.options, idx, delta) }
                          : prev,
                      )
                    }
                  />
                  {selectedBlock.options.length > 1 && (
                    <button
                      type="button"
                      aria-label={`Remove ${opt.label}`}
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
                              columns: prev.columns.map((c, i) => (i === idx ? e.target.value : c)),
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
                            items: prev.items.map((it, i) => (i === idx ? e.target.value : it)),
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
                            fieldName: deriveFieldName('Additional Fee', usedFieldNames),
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
              <div className="flex items-center gap-1">
                <input
                  type="text"
                  aria-label={`Summary row ${idx + 1} label`}
                  value={row.label}
                  onChange={(e) => {
                    const nextLabel = e.target.value;
                    updateBlock((prev) =>
                      prev.type === 'totals_stack'
                        ? {
                            ...prev,
                            rows: prev.rows.map((r, i) => {
                              if (i !== idx) return r;
                              const nextFieldName = isAutoFieldName(r.fieldName, r.label)
                                ? deriveFieldName(nextLabel, usedFieldNames)
                                : r.fieldName;
                              return { ...r, label: nextLabel, fieldName: nextFieldName };
                            }),
                          }
                        : prev,
                    );
                  }}
                  className="flex-1 min-w-0 px-2 py-1 text-xs bg-white border border-slate-200"
                />
                <ItemReorderButtons
                  index={idx}
                  length={selectedBlock.rows.length}
                  label="summary row"
                  onMove={(delta) =>
                    updateBlock((prev) =>
                      prev.type === 'totals_stack'
                        ? { ...prev, rows: moveItem(prev.rows, idx, delta) }
                        : prev,
                    )
                  }
                />
                {selectedBlock.rows.length > 1 && (
                  <button
                    type="button"
                    aria-label={`Remove ${row.label}`}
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
              <label className="flex items-center gap-1.5">
                <span className="text-[10px] text-slate-400 shrink-0">PDF ID</span>
                <input
                  type="text"
                  aria-label={`Summary row ${idx + 1} PDF name`}
                  value={row.fieldName}
                  onChange={(e) => {
                    const sanitized = e.target.value.replace(/[^a-zA-Z0-9_]/g, '_');
                    updateBlock((prev) =>
                      prev.type === 'totals_stack'
                        ? {
                            ...prev,
                            rows: prev.rows.map((r, i) =>
                              i === idx ? { ...r, fieldName: sanitized } : r,
                            ),
                          }
                        : prev,
                    );
                  }}
                  className="flex-1 min-w-0 px-1.5 py-0.5 text-[10.5px] font-mono text-slate-600 bg-white border border-slate-200"
                />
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
                    selectedBlock.mode === m ? 'bg-slate-900 text-white' : 'text-slate-600'
                  }`}
                >
                  {m === 'lined' ? 'Ruled Lines' : 'Open Box'}
                </button>
              ))}
            </div>
          </div>

          <label className="block space-y-1">
            <span className="text-xs text-slate-500">Line Count ({selectedBlock.lineCount})</span>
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
          <label className="flex items-center gap-1.5">
            <span className="text-[10px] text-slate-400 shrink-0">PDF ID</span>
            <input
              type="text"
              aria-label="Notes field PDF name"
              value={selectedBlock.fieldName}
              onChange={(e) => {
                const sanitized = e.target.value.replace(/[^a-zA-Z0-9_]/g, '_');
                updateBlock((prev) =>
                  prev.type === 'ruled_notes' ? { ...prev, fieldName: sanitized } : prev,
                );
              }}
              className="flex-1 min-w-0 px-1.5 py-0.5 text-[10.5px] font-mono text-slate-600 bg-white border border-slate-200"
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
                      prev.type === 'numbered_clauses' ? { ...prev, badgeStyle: bs } : prev,
                    )
                  }
                  className={`py-1.5 text-xs font-medium cursor-pointer ${
                    selectedBlock.badgeStyle === bs ? 'bg-slate-900 text-white' : 'text-slate-600'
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
            <span className="text-xs text-slate-500">Clauses ({selectedBlock.items.length})</span>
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
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-mono text-slate-500">Clause #{item.number}</span>
                  <div className="flex items-center gap-1.5">
                    <ItemReorderButtons
                      index={idx}
                      length={selectedBlock.items.length}
                      label="clause"
                      onMove={(delta) =>
                        updateBlock((prev) =>
                          prev.type === 'numbered_clauses'
                            ? {
                                ...prev,
                                items: moveItem(prev.items, idx, delta).map((c, i) => ({
                                  ...c,
                                  number: String(i + 1),
                                })),
                              }
                            : prev,
                        )
                      }
                    />
                    {selectedBlock.items.length > 1 && (
                      <button
                        type="button"
                        onClick={() =>
                          updateBlock((prev) =>
                            prev.type === 'numbered_clauses'
                              ? {
                                  ...prev,
                                  items: prev.items
                                    .filter((_, i) => i !== idx)
                                    .map((c, i) => ({ ...c, number: String(i + 1) })),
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
                                i === idx ? { ...it, includeCheckbox: e.target.checked } : it,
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
            <span className="text-xs text-slate-500">Signers ({selectedBlock.signers.length})</span>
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
              <div className="flex items-center gap-1">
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
                  className="flex-1 min-w-0 px-2 py-1 text-xs bg-white border border-slate-200"
                />
                <ItemReorderButtons
                  index={idx}
                  length={selectedBlock.signers.length}
                  label="signer"
                  onMove={(delta) =>
                    updateBlock((prev) =>
                      prev.type === 'signature_row'
                        ? { ...prev, signers: moveItem(prev.signers, idx, delta) }
                        : prev,
                    )
                  }
                />
                {selectedBlock.signers.length > 1 && (
                  <button
                    type="button"
                    aria-label={`Remove ${signer.label}`}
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
    </>
  );
}
