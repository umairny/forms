import { memo, useState, type CSSProperties } from 'react';
import {
  ArrowDown,
  ArrowUp,
  ChevronLeft,
  ChevronRight,
  Copy,
  Disc3,
  Hammer,
  Minus,
  Plus,
  Trash2,
} from 'lucide-react';
import { FORM_BLOCK_CATALOG } from '../data/formPackPresets';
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
  onChangeZoom: (nextZoom: number) => void;
  onChangePage: (nextIndex: number) => void;
  onSelect: (next: SelectedCardTarget | null) => void;
  onUpdatePageMeta: (patch: Partial<Pick<FormPage, 'title' | 'subtitle'>>) => void;
  onAddRow: () => void;
  onMoveRow: (rowIndex: number, direction: -1 | 1) => void;
  onDeleteRow: (rowIndex: number) => void;
  onChangeRowSplit: (rowIndex: number, split: RowSplitPreset) => void;
  onMoveCard: (rowId: string, colIndex: number, cardId: string, direction: -1 | 1) => void;
  onDuplicateCard: (rowId: string, colIndex: number, cardId: string) => void;
  onDeleteCard: (rowId: string, colIndex: number, cardId: string) => void;
  onAddBlockToCard: (rowId: string, colIndex: number, cardId: string, blockType: FormBlockType) => void;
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
  onChangeZoom,
  onChangePage,
  onSelect,
  onUpdatePageMeta,
  onAddRow,
  onMoveRow,
  onDeleteRow,
  onChangeRowSplit,
  onMoveCard,
  onDuplicateCard,
  onDeleteCard,
  onAddBlockToCard,
  onUpdateCard,
  onUpdateBlock,
}: FormForgeCanvasProps) {
  const [openAddMenuCardId, setOpenAddMenuCardId] = useState<string | null>(null);

  const theme = resolvePageTheme(packTheme, page);
  const pal = theme.palette;
  const isDjBrand = theme.companyName.toLowerCase().includes('pulse');
  const PlaceholderEmblem = isDjBrand ? Disc3 : Hammer;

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
          borderBottom: '1px solid var(--border)',
        }
      : {
          backgroundColor: 'var(--input-fill)',
          border: '1px solid var(--border)',
          borderRadius: inputRadius,
        };

  const clampZoom = (v: number) => Math.min(1.25, Math.max(0.5, Number(v.toFixed(2))));

  const renderBrandLogo = (sizeClass = 'w-10 h-10') =>
    theme.logoDataUrl ? (
      <img
        src={theme.logoDataUrl}
        alt={`${theme.companyName} logo`}
        className={`${sizeClass} object-contain shrink-0`}
      />
    ) : (
      <div
        className={`${sizeClass} flex items-center justify-center shrink-0 rounded-sm`}
        style={{
          backgroundColor: 'var(--card-header-bg)',
          color: 'var(--accent)',
          border: '1px solid color-mix(in srgb, var(--accent) 40%, transparent)',
        }}
      >
        <PlaceholderEmblem className="w-5 h-5" strokeWidth={1.75} />
      </div>
    );

  const renderEditableBlock = (
    rowId: string,
    colIndex: number,
    cardId: string,
    block: FormBlock,
    blockIndex: number,
  ) => {
    const updateThisBlock = (updater: (prev: FormBlock) => FormBlock) =>
      onUpdateBlock(rowId, colIndex, cardId, blockIndex, updater);

    switch (block.type) {
      case 'field_grid': {
        const colsClass =
          block.columns === 4
            ? 'grid-cols-4'
            : block.columns === 2
              ? 'grid-cols-2'
              : 'grid-cols-1';
        return (
          <div className={`grid ${colsClass} gap-x-3 gap-y-2`}>
            {block.fields.map((field, fIdx) =>
              field.inlineLabel ? (
                <div key={`${field.name}-${fIdx}`} className="flex items-center gap-1.5 min-w-0">
                  <input
                    type="text"
                    value={field.label}
                    aria-label={`Inline label ${field.label}`}
                    onChange={(e) =>
                      updateThisBlock((prev) =>
                        prev.type === 'field_grid'
                          ? {
                              ...prev,
                              fields: prev.fields.map((f, i) =>
                                i === fIdx ? { ...f, label: e.target.value } : f,
                              ),
                            }
                          : prev,
                      )
                    }
                    className="w-16 text-[8.5px] font-semibold bg-transparent focus:outline-none focus:bg-amber-200/20 shrink-0"
                    style={{ color: 'var(--muted-text)' }}
                  />
                  <div className="flex-1 h-5" style={inputStyleCss} />
                </div>
              ) : (
                <div key={`${field.name}-${fIdx}`} className="space-y-0.5 min-w-0">
                  <input
                    type="text"
                    value={field.label}
                    aria-label={`Field label ${field.label}`}
                    onChange={(e) =>
                      updateThisBlock((prev) =>
                        prev.type === 'field_grid'
                          ? {
                              ...prev,
                              fields: prev.fields.map((f, i) =>
                                i === fIdx ? { ...f, label: e.target.value } : f,
                              ),
                            }
                          : prev,
                      )
                    }
                    className="w-full text-[8px] font-semibold bg-transparent focus:outline-none focus:bg-amber-200/20"
                    style={{ color: 'var(--muted-text)' }}
                  />
                  <div className="h-5 w-full" style={inputStyleCss} />
                </div>
              ),
            )}
          </div>
        );
      }

      case 'checkbox_group': {
        const layoutClass =
          block.layout === 'inline'
            ? 'flex flex-wrap items-center gap-x-4 gap-y-1.5'
            : block.layout === 'grid_4'
              ? 'grid grid-cols-4 gap-2'
              : block.layout === 'grid_2'
                ? 'grid grid-cols-2 gap-x-3 gap-y-1.5'
                : 'flex flex-col gap-1.5';

        return (
          <div className="space-y-1.5">
            {block.prompt !== undefined && (
              <input
                type="text"
                value={block.prompt}
                aria-label="Checkbox group prompt"
                onChange={(e) =>
                  updateThisBlock((prev) =>
                    prev.type === 'checkbox_group'
                      ? { ...prev, prompt: e.target.value }
                      : prev,
                  )
                }
                className="w-full text-[8.5px] font-semibold bg-transparent focus:outline-none focus:bg-amber-200/20"
                style={{ color: 'var(--primary-text)' }}
              />
            )}
            <div className={layoutClass}>
              {block.options.map((opt, oIdx) => (
                <div key={oIdx} className="flex items-center gap-1.5 min-w-0">
                  <span
                    className="w-3 h-3 shrink-0 inline-block"
                    style={{
                      backgroundColor: 'var(--input-fill)',
                      border: '1px solid var(--accent)',
                    }}
                  />
                  <input
                    type="text"
                    value={opt.label}
                    aria-label={`Checkbox option ${oIdx + 1}`}
                    onChange={(e) =>
                      updateThisBlock((prev) =>
                        prev.type === 'checkbox_group'
                          ? {
                              ...prev,
                              options: prev.options.map((o, i) =>
                                i === oIdx ? { ...o, label: e.target.value } : o,
                              ),
                            }
                          : prev,
                      )
                    }
                    className="flex-1 min-w-[40px] text-[8.5px] bg-transparent focus:outline-none focus:bg-amber-200/20"
                    style={{ color: 'var(--primary-text)' }}
                  />
                  {opt.hasFillLine && (
                    <span
                      className="w-10 h-3 border-b shrink-0"
                      style={{ borderColor: 'var(--border)' }}
                    />
                  )}
                </div>
              ))}
            </div>
          </div>
        );
      }

      case 'matrix_checklist':
        return (
          <div className="w-full">
            <div
              className="flex items-center justify-between pb-1 mb-1 border-b"
              style={{ borderColor: 'var(--border)' }}
            >
              <span
                className="text-[8px] font-semibold uppercase tracking-wider"
                style={{ color: 'var(--muted-text)' }}
              >
                Inspection Item
              </span>
              <div className="flex items-center gap-3 shrink-0 pr-1">
                {block.columns.map((col, cIdx) => (
                  <input
                    key={cIdx}
                    type="text"
                    value={col}
                    aria-label={`Matrix column ${cIdx + 1}`}
                    onChange={(e) =>
                      updateThisBlock((prev) =>
                        prev.type === 'matrix_checklist'
                          ? {
                              ...prev,
                              columns: prev.columns.map((c, i) =>
                                i === cIdx ? e.target.value : c,
                              ),
                            }
                          : prev,
                      )
                    }
                    className="w-8 text-center text-[8px] font-bold uppercase bg-transparent focus:outline-none focus:bg-amber-200/20"
                    style={{ color: 'var(--primary-text)' }}
                  />
                ))}
              </div>
            </div>

            <div className="divide-y" style={{ borderColor: 'var(--border)' }}>
              {block.items.map((item, iIdx) => (
                <div
                  key={iIdx}
                  className="py-1 flex items-center justify-between gap-2"
                  style={{ borderColor: 'color-mix(in srgb, var(--border) 60%, transparent)' }}
                >
                  <input
                    type="text"
                    value={item}
                    aria-label={`Checklist item ${iIdx + 1}`}
                    onChange={(e) =>
                      updateThisBlock((prev) =>
                        prev.type === 'matrix_checklist'
                          ? {
                              ...prev,
                              items: prev.items.map((it, i) =>
                                i === iIdx ? e.target.value : it,
                              ),
                            }
                          : prev,
                      )
                    }
                    className="flex-1 min-w-0 text-[8.5px] bg-transparent focus:outline-none focus:bg-amber-200/20"
                    style={{ color: 'var(--primary-text)' }}
                  />
                  <div className="flex items-center gap-3 shrink-0 pr-1">
                    {block.columns.map((col) => (
                      <div key={col} className="w-8 flex justify-center">
                        <span
                          className="w-3 h-3 inline-block"
                          style={{
                            backgroundColor: 'var(--input-fill)',
                            border: '1px solid var(--border)',
                          }}
                        />
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </div>
        );

      case 'fillable_table':
        return (
          <table className="w-full border-collapse table-fixed">
            <thead>
              <tr
                style={{
                  backgroundColor:
                    theme.mode === 'dark'
                      ? 'color-mix(in srgb, var(--accent) 18%, transparent)'
                      : 'color-mix(in srgb, var(--card-header-bg) 12%, transparent)',
                }}
              >
                {block.columns.map((col, cIdx) => (
                  <th
                    key={cIdx}
                    style={{
                      width: `${col.widthPct}%`,
                      borderBottom: '1px solid var(--border)',
                    }}
                    className="py-1 px-1"
                  >
                    <input
                      type="text"
                      value={col.header}
                      aria-label={`Table header ${cIdx + 1}`}
                      onChange={(e) =>
                        updateThisBlock((prev) =>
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
                      style={{
                        textAlign: col.align ?? 'left',
                        color: 'var(--primary-text)',
                      }}
                      className="w-full text-[7.8px] font-bold uppercase tracking-wide bg-transparent focus:outline-none focus:bg-amber-200/20"
                    />
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {Array.from({ length: block.rowCount }).map((_, rIdx) => (
                <tr
                  key={rIdx}
                  style={{
                    backgroundColor:
                      rIdx % 2 === 1
                        ? 'color-mix(in srgb, var(--input-fill) 75%, transparent)'
                        : 'transparent',
                  }}
                >
                  {block.columns.map((col, cIdx) => {
                    const preVal = col.prefilledValues?.[rIdx] ?? '';
                    return (
                      <td
                        key={cIdx}
                        style={{
                          borderBottom: '1px solid color-mix(in srgb, var(--border) 75%, transparent)',
                          borderRight:
                            cIdx < block.columns.length - 1
                              ? '1px solid color-mix(in srgb, var(--border) 45%, transparent)'
                              : 'none',
                        }}
                        className="h-[19px] px-1"
                      >
                        <input
                          type="text"
                          value={preVal}
                          placeholder=""
                          aria-label={`Row ${rIdx + 1} ${col.header}`}
                          onChange={(e) => {
                            const val = e.target.value;
                            updateThisBlock((prev) => {
                              if (prev.type !== 'fillable_table') return prev;
                              return {
                                ...prev,
                                columns: prev.columns.map((c, i) => {
                                  if (i !== cIdx) return c;
                                  const nextVals = Array.from(
                                    { length: prev.rowCount },
                                    (__, idx) => c.prefilledValues?.[idx] ?? '',
                                  );
                                  nextVals[rIdx] = val;
                                  const hasAny = nextVals.some((v) => v.length > 0);
                                  return {
                                    ...c,
                                    prefilledValues: hasAny ? nextVals : undefined,
                                  };
                                }),
                              };
                            });
                          }}
                          style={{
                            textAlign: col.align ?? 'left',
                            color: 'var(--primary-text)',
                          }}
                          className="w-full h-full text-[8px] font-medium bg-transparent focus:outline-none focus:bg-amber-200/20"
                        />
                      </td>
                    );
                  })}
                </tr>
              ))}
            </tbody>
          </table>
        );

      case 'totals_stack':
        return (
          <div className="space-y-1">
            {block.rows.map((row, rIdx) => (
              <div
                key={`${row.fieldName}-${rIdx}`}
                className="flex items-center justify-between gap-2 px-2 py-1"
                style={
                  row.highlight
                    ? {
                        backgroundColor: 'var(--card-header-bg)',
                        color: 'var(--card-header-text)',
                      }
                    : {
                        borderBottom: '1px solid color-mix(in srgb, var(--border) 75%, transparent)',
                        color: 'var(--primary-text)',
                      }
                }
              >
                <input
                  type="text"
                  value={row.label}
                  aria-label={`Total row ${rIdx + 1}`}
                  onChange={(e) =>
                    updateThisBlock((prev) =>
                      prev.type === 'totals_stack'
                        ? {
                            ...prev,
                            rows: prev.rows.map((r, i) =>
                              i === rIdx ? { ...r, label: e.target.value } : r,
                            ),
                          }
                        : prev,
                    )
                  }
                  className={`flex-1 bg-transparent text-[8.5px] focus:outline-none ${
                    row.highlight ? 'font-bold uppercase tracking-wide' : 'font-medium'
                  }`}
                  style={row.highlight ? { fontFamily: 'var(--font-heading)' } : undefined}
                />
                <span
                  className="w-16 h-4 shrink-0 inline-block"
                  style={
                    row.highlight
                      ? {
                          backgroundColor: 'color-mix(in srgb, var(--card-header-text) 16%, transparent)',
                          borderBottom: '1px solid var(--accent)',
                        }
                      : inputStyleCss
                  }
                />
              </div>
            ))}
          </div>
        );

      case 'ruled_notes':
        return block.mode === 'open_box' ? (
          <div
            className="w-full"
            style={{
              height: `${Math.max(40, block.lineCount * 15)}px`,
              backgroundColor: 'var(--input-fill)',
              border: '1px solid var(--border)',
            }}
          />
        ) : (
          <div>
            {Array.from({ length: block.lineCount }).map((_, idx) => (
              <div
                key={idx}
                className="h-[17px] border-b"
                style={{ borderColor: 'var(--border)' }}
              />
            ))}
          </div>
        );

      case 'numbered_clauses':
        return (
          <div className="space-y-2">
            {block.introText !== undefined && (
              <textarea
                rows={2}
                value={block.introText}
                aria-label="Contract clauses intro"
                onChange={(e) =>
                  updateThisBlock((prev) =>
                    prev.type === 'numbered_clauses'
                      ? { ...prev, introText: e.target.value }
                      : prev,
                  )
                }
                className="w-full text-[8.5px] font-medium leading-relaxed bg-transparent resize-none focus:outline-none focus:bg-amber-200/20"
                style={{ color: 'var(--primary-text)' }}
              />
            )}
            <div className="space-y-2">
              {block.items.map((item, cIdx) => (
                <div key={cIdx} className="flex items-start gap-2">
                  {item.includeCheckbox && (
                    <span
                      className="w-3 h-3 mt-0.5 shrink-0 inline-block"
                      style={{
                        backgroundColor: 'var(--input-fill)',
                        border: '1px solid var(--accent)',
                      }}
                    />
                  )}
                  {block.badgeStyle === 'circle' ? (
                    <span
                      className="w-4 h-4 rounded-full text-[8px] font-bold flex items-center justify-center shrink-0 mt-0.5"
                      style={{
                        backgroundColor: 'var(--card-header-bg)',
                        color: 'var(--card-header-text)',
                      }}
                    >
                      {item.number}
                    </span>
                  ) : (
                    <span
                      className="text-xs font-bold shrink-0 mt-0.5"
                      style={{ color: 'var(--accent)' }}
                    >
                      {item.number}
                    </span>
                  )}
                  <div className="flex-1 min-w-0 space-y-0.5">
                    <input
                      type="text"
                      value={item.title}
                      aria-label={`Clause ${cIdx + 1} title`}
                      onChange={(e) =>
                        updateThisBlock((prev) =>
                          prev.type === 'numbered_clauses'
                            ? {
                                ...prev,
                                items: prev.items.map((it, i) =>
                                  i === cIdx ? { ...it, title: e.target.value } : it,
                                ),
                              }
                            : prev,
                        )
                      }
                      className="w-full text-[8.5px] font-bold bg-transparent focus:outline-none focus:bg-amber-200/20"
                      style={{
                        color: 'var(--primary-text)',
                        fontFamily: 'var(--font-heading)',
                      }}
                    />
                    <textarea
                      rows={2}
                      value={item.body}
                      aria-label={`Clause ${cIdx + 1} body`}
                      onChange={(e) =>
                        updateThisBlock((prev) =>
                          prev.type === 'numbered_clauses'
                            ? {
                                ...prev,
                                items: prev.items.map((it, i) =>
                                  i === cIdx ? { ...it, body: e.target.value } : it,
                                ),
                              }
                            : prev,
                        )
                      }
                      className="w-full text-[8px] leading-[1.38] bg-transparent resize-none focus:outline-none focus:bg-amber-200/20"
                      style={{ color: 'var(--muted-text)' }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>
        );

      case 'signature_row':
        return (
          <div
            className="grid gap-4 pt-1"
            style={{
              gridTemplateColumns: `repeat(${block.signers.length}, minmax(0, 1fr))`,
            }}
          >
            {block.signers.map((signer, sIdx) => (
              <div key={sIdx} className="flex items-start gap-2">
                <div className="flex-1 min-w-0">
                  <div
                    className="h-6 border-b"
                    style={{
                      borderColor: 'var(--primary-text)',
                      backgroundColor: 'color-mix(in srgb, var(--input-fill) 65%, transparent)',
                    }}
                  />
                  <input
                    type="text"
                    value={signer.label}
                    aria-label={`Signer ${sIdx + 1} label`}
                    onChange={(e) =>
                      updateThisBlock((prev) =>
                        prev.type === 'signature_row'
                          ? {
                              ...prev,
                              signers: prev.signers.map((s, i) =>
                                i === sIdx ? { ...s, label: e.target.value } : s,
                              ),
                            }
                          : prev,
                      )
                    }
                    className="block w-full h-3.5 leading-[14px] text-[8px] font-medium mt-1 p-0 border-0 bg-transparent focus:outline-none focus:bg-amber-200/20"
                    style={{ color: 'var(--muted-text)' }}
                  />
                </div>
                {signer.includeDate && (
                  <div className="w-20 shrink-0">
                    <div
                      className="h-6 border-b"
                      style={{
                        borderColor: 'var(--primary-text)',
                        backgroundColor: 'color-mix(in srgb, var(--input-fill) 65%, transparent)',
                      }}
                    />
                    <p
                      className="h-3.5 leading-[14px] text-[8px] font-medium mt-1"
                      style={{ color: 'var(--muted-text)' }}
                    >
                      Date
                    </p>
                  </div>
                )}
              </div>
            ))}
          </div>
        );
    }
  };

  return (
    <section className="flex-1 min-w-0 bg-[#E5E7EB] flex flex-col lg:h-[calc(100vh-56px)]">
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
            width: 612 * zoom,
            minHeight: 792 * zoom,
            flexShrink: 0,
          }}
        >
          <article
            onClick={(e) => e.stopPropagation()}
            style={{
              ...cssVars,
              width: 612,
              minHeight: 792,
              transform: `scale(${zoom})`,
              transformOrigin: 'top left',
              backgroundColor: 'var(--page-bg)',
              color: 'var(--primary-text)',
              fontFamily: 'var(--font-body)',
            }}
            className="relative shadow-[0_22px_58px_rgba(15,23,42,0.2)] flex flex-col justify-between overflow-visible"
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
              style={{ top: 792 }}
            />

            <div>
              {/* 5 PAGE HEADER STYLES WITH INLINE TITLE/SUBTITLE EDITING */}
              {page.headerStyle === 'logo_split_header' && (
                <header
                  className="px-8 pt-7 pb-4 flex items-center justify-between gap-4 border-b"
                  style={{ borderColor: 'var(--border)' }}
                >
                  <div className="flex items-center gap-3 min-w-0">
                    {renderBrandLogo('w-10 h-10')}
                    <div className="min-w-0">
                      <p
                        className="text-[10px] font-extrabold uppercase tracking-wider truncate"
                        style={{ fontFamily: 'var(--font-heading)' }}
                      >
                        {theme.companyName}
                      </p>
                      <p
                        className="text-[7.8px] truncate mt-0.5"
                        style={{ color: 'var(--muted-text)' }}
                      >
                        {theme.contactLine}
                      </p>
                    </div>
                  </div>
                  <div
                    className="pl-3.5 text-right shrink-0 max-w-[46%]"
                    style={{ borderLeft: '3px solid var(--accent)' }}
                  >
                    <input
                      type="text"
                      value={page.title}
                      aria-label="Page title"
                      onChange={(e) => onUpdatePageMeta({ title: e.target.value })}
                      className="w-full text-right text-[16px] font-extrabold uppercase tracking-tight bg-transparent focus:outline-none focus:bg-amber-200/20"
                      style={{
                        fontFamily: 'var(--font-heading)',
                        color: 'var(--primary-text)',
                      }}
                    />
                    <input
                      type="text"
                      value={page.subtitle ?? ''}
                      placeholder="Add subtitle…"
                      aria-label="Page subtitle"
                      onChange={(e) =>
                        onUpdatePageMeta({
                          subtitle: e.target.value || undefined,
                        })
                      }
                      className="w-full text-right text-[8px] mt-0.5 bg-transparent focus:outline-none focus:bg-amber-200/20"
                      style={{ color: 'var(--muted-text)' }}
                    />
                  </div>
                </header>
              )}

              {page.headerStyle === 'photo_hero_split' && (
                <header
                  className="relative px-8 py-6 overflow-hidden border-b-[3px]"
                  style={{
                    backgroundColor: 'var(--card-header-bg)',
                    color: 'var(--card-header-text)',
                    borderColor: 'var(--accent)',
                  }}
                >
                  {/* Right-side hero photo cleanly gradient-masked into dark left panel */}
                  <div
                    aria-hidden="true"
                    className="absolute inset-y-0 right-0 w-[56%] bg-cover bg-center"
                    style={
                      page.showHeroPhoto && theme.heroPhotoDataUrl
                        ? {
                            backgroundImage: `linear-gradient(90deg, var(--card-header-bg) 4%, color-mix(in srgb, var(--card-header-bg) 42%, transparent) 45%, rgba(0,0,0,0.18) 100%), url("${theme.heroPhotoDataUrl}")`,
                          }
                        : {
                            backgroundImage:
                              'linear-gradient(110deg, var(--card-header-bg) 18%, color-mix(in srgb, var(--accent) 42%, var(--card-header-bg)) 100%)',
                          }
                    }
                  />
                  <div className="relative z-10 flex items-center gap-3.5 max-w-[74%]">
                    {renderBrandLogo('w-11 h-11')}
                    <div className="min-w-0 flex-1 space-y-0.5">
                      <p
                        className="text-[8.5px] font-bold uppercase tracking-[0.18em]"
                        style={{ color: 'var(--accent)' }}
                      >
                        {theme.companyName}
                      </p>
                      <input
                        type="text"
                        value={page.title}
                        aria-label="Page title"
                        onChange={(e) => onUpdatePageMeta({ title: e.target.value })}
                        className="w-full text-[19px] font-bold tracking-tight leading-tight bg-transparent focus:outline-none focus:bg-white/10"
                        style={{
                          fontFamily: 'var(--font-heading)',
                          color: 'var(--card-header-text)',
                        }}
                      />
                      <input
                        type="text"
                        value={page.subtitle ?? ''}
                        placeholder="Add subtitle…"
                        aria-label="Page subtitle"
                        onChange={(e) =>
                          onUpdatePageMeta({
                            subtitle: e.target.value || undefined,
                          })
                        }
                        className="w-full text-[8.5px] opacity-85 bg-transparent focus:outline-none focus:bg-white/10"
                        style={{ color: 'var(--card-header-text)' }}
                      />
                      <p className="text-[7.5px] opacity-70 pt-0.5">{theme.contactLine}</p>
                    </div>
                  </div>
                </header>
              )}

              {page.headerStyle === 'dark_emblem_hero' && (
                <header
                  className="relative px-8 py-6 border-b-2 overflow-hidden flex items-center justify-between gap-4"
                  style={{
                    backgroundColor: '#0B1115',
                    borderColor: 'var(--accent)',
                    color: '#F4EFE8',
                  }}
                >
                  {page.showHeroPhoto && theme.heroPhotoDataUrl && (
                    <div
                      aria-hidden="true"
                      className="absolute inset-y-0 right-0 w-[48%] bg-cover bg-center"
                      style={{
                        backgroundImage: `linear-gradient(90deg, #0B1115 6%, rgba(11,17,21,0.45) 55%, rgba(11,17,21,0.2) 100%), url("${theme.heroPhotoDataUrl}")`,
                      }}
                    />
                  )}
                  <div className="relative z-10 flex items-center gap-3.5 flex-1 min-w-0 max-w-[78%]">
                    <div
                      className="w-11 h-11 rounded-full border-2 flex items-center justify-center shrink-0 overflow-hidden"
                      style={{ borderColor: 'var(--accent)', color: 'var(--accent)' }}
                    >
                      {theme.logoDataUrl ? (
                        <img
                          src={theme.logoDataUrl}
                          alt="Emblem"
                          className="w-8 h-8 object-contain"
                        />
                      ) : (
                        <PlaceholderEmblem className="w-5 h-5" strokeWidth={1.6} />
                      )}
                    </div>
                    <div className="min-w-0 flex-1">
                      <p
                        className="text-[8px] font-bold uppercase tracking-[0.2em]"
                        style={{ color: 'var(--accent)' }}
                      >
                        {theme.companyName}
                      </p>
                      <input
                        type="text"
                        value={page.title}
                        aria-label="Page title"
                        onChange={(e) => onUpdatePageMeta({ title: e.target.value })}
                        className="w-full text-[18px] font-bold tracking-tight bg-transparent text-[#F4EFE8] focus:outline-none focus:bg-white/10"
                        style={{ fontFamily: 'var(--font-heading)' }}
                      />
                      <input
                        type="text"
                        value={page.subtitle ?? ''}
                        placeholder="Add subtitle…"
                        aria-label="Page subtitle"
                        onChange={(e) =>
                          onUpdatePageMeta({
                            subtitle: e.target.value || undefined,
                          })
                        }
                        className="w-full text-[8px] text-[#9AA8B3] bg-transparent focus:outline-none focus:bg-white/10"
                      />
                    </div>
                  </div>
                </header>
              )}

              {page.headerStyle === 'compact_banner' && (
                <header className="px-8 pt-6 pb-2 text-center space-y-1">
                  <p
                    className="text-[8px] font-bold uppercase tracking-[0.2em]"
                    style={{ color: 'var(--muted-text)' }}
                  >
                    {theme.companyName}
                  </p>
                  <input
                    type="text"
                    value={page.title}
                    aria-label="Page title"
                    onChange={(e) => onUpdatePageMeta({ title: e.target.value })}
                    className="w-full text-center text-[18px] font-bold tracking-tight bg-transparent focus:outline-none focus:bg-amber-200/20"
                    style={{
                      fontFamily: 'var(--font-heading)',
                      color: 'var(--primary-text)',
                    }}
                  />
                  <input
                    type="text"
                    value={page.subtitle ?? ''}
                    placeholder="Add subtitle…"
                    aria-label="Page subtitle"
                    onChange={(e) =>
                      onUpdatePageMeta({ subtitle: e.target.value || undefined })
                    }
                    className="w-full text-center text-[8px] bg-transparent focus:outline-none focus:bg-amber-200/20"
                    style={{ color: 'var(--muted-text)' }}
                  />
                  <div className="flex items-center gap-3 pt-1">
                    <div
                      className="flex-1 h-[1px]"
                      style={{ backgroundColor: 'var(--border)' }}
                    />
                    <PlaceholderEmblem
                      className="w-3.5 h-3.5 shrink-0"
                      style={{ color: 'var(--accent)' }}
                      strokeWidth={1.75}
                    />
                    <div
                      className="flex-1 h-[1px]"
                      style={{ backgroundColor: 'var(--border)' }}
                    />
                  </div>
                </header>
              )}

              {page.headerStyle === 'ribbon_title_bar' && (
                <header className="pt-6 pb-2">
                  <div className="px-8 pb-2.5 flex items-center gap-2.5">
                    {renderBrandLogo('w-8 h-8')}
                    <div>
                      <p
                        className="text-xs font-extrabold uppercase tracking-wider"
                        style={{ fontFamily: 'var(--font-heading)' }}
                      >
                        {theme.companyName}
                      </p>
                      <p
                        className="text-[7.5px]"
                        style={{ color: 'var(--muted-text)' }}
                      >
                        {theme.contactLine}
                      </p>
                    </div>
                  </div>
                  <div
                    className="mx-8 px-4 py-2 flex items-center justify-between gap-3 border-b-[3px]"
                    style={{
                      backgroundColor: 'var(--card-header-bg)',
                      color: 'var(--card-header-text)',
                      borderColor: 'var(--accent)',
                    }}
                  >
                    <input
                      type="text"
                      value={page.title}
                      aria-label="Page title"
                      onChange={(e) => onUpdatePageMeta({ title: e.target.value })}
                      className="flex-1 text-[13.5px] font-extrabold uppercase tracking-wider bg-transparent focus:outline-none focus:bg-white/10"
                      style={{
                        fontFamily: 'var(--font-heading)',
                        color: 'var(--card-header-text)',
                      }}
                    />
                  </div>
                </header>
              )}

              {/* 12-COLUMN GRID ROWS WITH ROW CONTROLS & CARD CONTROLS */}
              <div className="px-8 py-4 space-y-3.5">
                {page.rows.map((row, rowIdx) => {
                  const rowHasSelection = selection?.rowId === row.id;
                  const currentSplit = getRowSplitKey(
                    row.columns.map((c) => c.colSpan),
                  );

                  return (
                    <div
                      key={row.id}
                      className="relative group/row"
                    >
                      {/* Row Quick Toolbar (Move Up/Down, Split Ratio 12 / 6+6 / 7+5 / 8+4, Delete) */}
                      <div
                        className={`absolute -top-6 right-0 z-20 flex items-center gap-0.5 bg-slate-900 text-white text-[9.5px] shadow-md px-1 py-0.5 transition-opacity ${
                          rowHasSelection
                            ? 'opacity-100'
                            : 'opacity-0 group-hover/row:opacity-100'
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

                      <div className="grid grid-cols-12 gap-3 items-start">
                        {row.columns.map((col, colIdx) => (
                          <div
                            key={`${row.id}-c${colIdx}`}
                            className={`${COL_SPAN_CLASS[col.colSpan]} space-y-3`}
                          >
                            {col.cards.map((card, cardIdx) => {
                              const isCardSelected =
                                selection?.rowId === row.id &&
                                selection.colIndex === colIdx &&
                                selection.cardId === card.id;

                              const cardSurfaceStyle: CSSProperties =
                                card.variant === 'frameless'
                                  ? {}
                                  : card.variant === 'strip_bar'
                                    ? {
                                        backgroundColor: 'var(--card-bg)',
                                        border: '1px solid var(--border)',
                                        borderTop: '2px solid var(--accent)',
                                      }
                                    : card.variant === 'tinted_callout'
                                      ? {
                                          backgroundColor:
                                            theme.mode === 'dark'
                                              ? 'color-mix(in srgb, var(--accent) 12%, var(--card-bg))'
                                              : 'var(--card-bg)',
                                          border: '1px solid var(--border)',
                                        }
                                      : {
                                          backgroundColor: 'var(--card-bg)',
                                          border: '1px solid var(--border)',
                                        };

                              return (
                                <div
                                  key={card.id}
                                  role="button"
                                  tabIndex={0}
                                  aria-pressed={isCardSelected}
                                  aria-label={`Section card: ${card.title || 'Untitled'}. Press Enter to select, Delete to remove, Alt+Arrow to reorder.`}
                                  onKeyDown={(e) => {
                                    if (
                                      e.target === e.currentTarget &&
                                      (e.key === 'Enter' || e.key === ' ')
                                    ) {
                                      e.preventDefault();
                                      onSelect({
                                        rowId: row.id,
                                        colIndex: colIdx,
                                        cardId: card.id,
                                        blockIndex: 0,
                                      });
                                    }
                                  }}
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    onSelect({
                                      rowId: row.id,
                                      colIndex: colIdx,
                                      cardId: card.id,
                                      blockIndex:
                                        isCardSelected &&
                                        selection.blockIndex < card.blocks.length
                                          ? selection.blockIndex
                                          : 0,
                                    });
                                  }}
                                  style={{
                                    ...cardSurfaceStyle,
                                    borderRadius: blockRadius,
                                    outline: isCardSelected
                                      ? '1.5px solid var(--accent)'
                                      : '1px solid transparent',
                                    outlineOffset: '2px',
                                  }}
                                  className={`relative transition-shadow ${
                                    card.variant === 'header_bar_card' ? 'overflow-visible' : ''
                                  }`}
                                >
                                  {/* Selected Card Mini-Toolbar */}
                                  {isCardSelected && (
                                    <div
                                      className="absolute -bottom-6 left-0 z-30 flex items-center gap-0.5 bg-slate-800 text-white text-[9.5px] px-1 py-0.5 shadow-md"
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
                                          onMoveCard(row.id, colIdx, card.id, -1)
                                        }
                                        disabled={cardIdx === 0}
                                        aria-label="Move card up"
                                        className="p-0.5 hover:bg-white/15 disabled:opacity-35 cursor-pointer"
                                      >
                                        <ArrowUp className="w-3 h-3" />
                                      </button>
                                      <button
                                        type="button"
                                        onClick={() =>
                                          onMoveCard(row.id, colIdx, card.id, 1)
                                        }
                                        disabled={cardIdx === col.cards.length - 1}
                                        aria-label="Move card down"
                                        className="p-0.5 hover:bg-white/15 disabled:opacity-35 cursor-pointer"
                                      >
                                        <ArrowDown className="w-3 h-3" />
                                      </button>
                                      <button
                                        type="button"
                                        onClick={() =>
                                          onDuplicateCard(row.id, colIdx, card.id)
                                        }
                                        aria-label="Duplicate card"
                                        className="p-0.5 hover:bg-white/15 cursor-pointer"
                                      >
                                        <Copy className="w-3 h-3" />
                                      </button>
                                      <button
                                        type="button"
                                        onClick={() =>
                                          onDeleteCard(row.id, colIdx, card.id)
                                        }
                                        aria-label="Delete card"
                                        className="p-0.5 hover:bg-red-600 cursor-pointer"
                                      >
                                        <Trash2 className="w-3 h-3" />
                                      </button>
                                    </div>
                                  )}

                                  {/* Card Header Bar or Title */}
                                  {card.variant === 'header_bar_card' && card.title !== undefined && (
                                    <div
                                      className="px-2.5 py-1.5"
                                      style={{
                                        borderTopLeftRadius: Math.max(0, blockRadius - 1),
                                        borderTopRightRadius: Math.max(0, blockRadius - 1),
                                        backgroundColor: 'var(--card-header-bg)',
                                        color: 'var(--card-header-text)',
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
                                        className="w-full text-[9px] font-bold uppercase tracking-wider bg-transparent focus:outline-none focus:bg-white/10"
                                        style={{
                                          fontFamily: 'var(--font-heading)',
                                          color: 'var(--card-header-text)',
                                        }}
                                      />
                                    </div>
                                  )}

                                  <div
                                    className={
                                      card.variant === 'frameless'
                                        ? 'space-y-2'
                                        : 'p-2.5 space-y-2'
                                    }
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
                                          className="w-full text-[9px] font-bold uppercase tracking-wider pb-1 border-b bg-transparent focus:outline-none focus:bg-amber-200/20"
                                          style={{
                                            fontFamily: 'var(--font-heading)',
                                            color: 'var(--primary-text)',
                                            borderColor: 'var(--border)',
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
                                        {renderEditableBlock(
                                          row.id,
                                          colIdx,
                                          card.id,
                                          block,
                                          bIdx,
                                        )}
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

            {/* Page Footer */}
            {page.footerStyle !== 'none' && (
              <footer className="relative px-8 py-3 mt-auto">
                {page.footerStyle === 'motif_divider' && (
                  <div className="flex items-center gap-3">
                    <div
                      className="flex-1 h-[1px]"
                      style={{ backgroundColor: 'var(--border)' }}
                    />
                    <span
                      className="text-[7.5px] font-semibold uppercase tracking-[0.16em] whitespace-nowrap"
                      style={{ color: 'var(--muted-text)' }}
                    >
                      {theme.companyName} · Page {pageIndex + 1} of {totalPages}
                    </span>
                    <div
                      className="flex-1 h-[1px]"
                      style={{ backgroundColor: 'var(--border)' }}
                    />
                  </div>
                )}

                {page.footerStyle === 'diagonal_wave' && (
                  <div
                    className="flex items-center justify-between pt-2 border-t"
                    style={{ borderColor: 'var(--border)' }}
                  >
                    <span
                      className="text-[7.5px] font-medium"
                      style={{ color: 'var(--muted-text)' }}
                    >
                      {theme.companyName} · {theme.tagline}
                    </span>
                    <span
                      className="text-[7.5px] font-bold tabular-nums"
                      style={{ color: 'var(--primary-text)' }}
                    >
                      Page {pageIndex + 1} / {totalPages}
                    </span>
                    <div
                      aria-hidden="true"
                      className="pointer-events-none absolute bottom-0 right-0 w-36 h-2"
                      style={{ backgroundColor: 'var(--card-header-bg)' }}
                    />
                  </div>
                )}
              </footer>
            )}
          </article>
        </div>
      </div>
    </section>
  );
});
