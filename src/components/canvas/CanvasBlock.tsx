import { memo, type CSSProperties } from 'react';
import type { BrandTheme, FormBlock } from '../../types/formPack';
import { assertNever } from '../../lib/layout/documentLayout';

interface CanvasBlockProps {
  block: FormBlock;
  theme: BrandTheme;
  inputStyleCss: CSSProperties;
  onUpdateBlock: (updater: (prev: FormBlock) => FormBlock) => void;
}

export const CanvasBlock = memo(function CanvasBlock({
  block,
  theme,
  inputStyleCss,
  onUpdateBlock: updateThisBlock,
}: CanvasBlockProps) {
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
      default:
        return assertNever(block);
    }
});
