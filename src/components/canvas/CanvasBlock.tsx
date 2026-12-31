import { memo, type CSSProperties } from 'react';
import type { BrandTheme, FormBlock } from '../../types/formPack';
import { assertNever, BLOCK_METRICS_PT } from '../../lib/layout/documentLayout';

interface CanvasBlockProps {
  block: FormBlock;
  theme: BrandTheme;
  inputStyleCss: CSSProperties;
  onUpdateBlock: (updater: (prev: FormBlock) => FormBlock) => void;
  fillMode?: boolean;
  blockKey?: string;
  fillValues?: Record<string, string>;
  fillChecks?: Record<string, boolean>;
  onSetFillValue?: (key: string, value: string) => void;
  onToggleFillCheck?: (key: string) => void;
}

export const CanvasBlock = memo(function CanvasBlock({
  block,
  theme,
  inputStyleCss,
  onUpdateBlock: updateThisBlock,
  fillMode = false,
  blockKey = 'blk',
  fillValues,
  fillChecks,
  onSetFillValue,
  onToggleFillCheck,
}: CanvasBlockProps) {
  const getVal = (k: string, fallback = '') => fillValues?.[k] ?? fallback;
  const getChk = (k: string) => Boolean(fillChecks?.[k]);
  const fontScale = theme.fontScale === 'compact' ? 0.92 : theme.fontScale === 'large' ? 1.1 : 1;
  const isCleanLabel = theme.labelStyle === 'clean';
  const isUpperMutedLabel = theme.labelStyle === 'uppercase_muted';
  const labelColor = isCleanLabel ? 'var(--primary-text)' : 'var(--muted-text)';

  switch (block.type) {
    case 'field_grid': {
      const colsClass =
        block.columns === 4 ? 'grid-cols-4' : block.columns === 2 ? 'grid-cols-2' : 'grid-cols-1';
      return (
        <div
          className={`grid ${colsClass}`}
          style={{
            columnGap: BLOCK_METRICS_PT.fieldGridGapXPt,
            rowGap: BLOCK_METRICS_PT.fieldGridGapYPt,
          }}
        >
          {block.fields.map((field, fIdx) => {
            const valKey = `${blockKey}_f_${fIdx}`;
            return field.inlineLabel ? (
              <div key={`${field.name}-${fIdx}`} className="flex items-center gap-1.5 min-w-0">
                {fillMode ? (
                  <span
                    className="w-16 text-[7.5px] font-bold shrink-0 truncate"
                    style={{ color: 'var(--muted-text)' }}
                  >
                    {field.label}
                    {field.required && <span style={{ color: 'var(--accent)' }}> *</span>}
                  </span>
                ) : (
                  <div className="w-16 shrink-0 flex items-center gap-0.5">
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
                      className="w-full text-[7.5px] font-bold bg-transparent focus:outline-none focus:bg-amber-200/20"
                      style={{ color: 'var(--muted-text)' }}
                    />
                    {field.required && (
                      <span className="text-[7.5px] font-bold" style={{ color: 'var(--accent)' }}>
                        *
                      </span>
                    )}
                  </div>
                )}
                {fillMode ? (
                  <input
                    type="text"
                    aria-label={field.label}
                    placeholder={
                      field.placeholder ??
                      (field.type === 'date'
                        ? 'MM/DD/YYYY'
                        : field.type === 'currency'
                          ? '$0.00'
                          : '')
                    }
                    value={getVal(valKey)}
                    onChange={(e) => onSetFillValue?.(valKey, e.target.value)}
                    className="flex-1 min-w-0 px-1.5 text-[8.5px] focus:outline-none focus:ring-1 focus:ring-amber-500"
                    style={{
                      ...inputStyleCss,
                      height: BLOCK_METRICS_PT.inputHeightPt,
                      color: 'var(--primary-text)',
                    }}
                  />
                ) : (
                  <div
                    className="flex-1"
                    style={{ ...inputStyleCss, height: BLOCK_METRICS_PT.inputHeightPt }}
                  />
                )}
              </div>
            ) : (
              <div
                key={`${field.name}-${fIdx}`}
                className="flex flex-col min-w-0"
                style={{ gap: BLOCK_METRICS_PT.fieldLabelGapPt }}
              >
                {fillMode ? (
                  <span
                    className={`w-full leading-[1.15] truncate ${
                      isCleanLabel
                        ? 'font-medium'
                        : isUpperMutedLabel
                          ? 'font-semibold uppercase tracking-[0.07em]'
                          : 'font-bold uppercase tracking-[0.04em]'
                    }`}
                    style={{ color: labelColor, fontSize: 6.6 * fontScale }}
                  >
                    {field.label}
                    {field.required && <span style={{ color: 'var(--accent)' }}> *</span>}
                  </span>
                ) : (
                  <div className="flex items-center gap-0.5">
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
                      className={`flex-1 min-w-0 leading-[1.15] bg-transparent focus:outline-none focus:bg-amber-200/20 ${
                        isCleanLabel
                          ? 'font-medium'
                          : isUpperMutedLabel
                            ? 'font-semibold uppercase tracking-[0.07em]'
                            : 'font-bold uppercase tracking-[0.04em]'
                      }`}
                      style={{ color: labelColor, fontSize: 6.6 * fontScale }}
                    />
                    {field.required && (
                      <span
                        className="text-[7px] font-bold leading-none shrink-0"
                        style={{ color: 'var(--accent)' }}
                      >
                        *
                      </span>
                    )}
                  </div>
                )}
                {fillMode ? (
                  <input
                    type="text"
                    aria-label={field.label}
                    placeholder={
                      field.placeholder ??
                      (field.type === 'date'
                        ? 'MM / DD / YYYY'
                        : field.type === 'currency'
                          ? '$0.00'
                          : '')
                    }
                    value={getVal(valKey)}
                    onChange={(e) => onSetFillValue?.(valKey, e.target.value)}
                    className="w-full px-1.5 text-[8.5px] focus:outline-none focus:ring-1 focus:ring-amber-500"
                    style={{
                      ...inputStyleCss,
                      height: BLOCK_METRICS_PT.inputHeightPt,
                      color: 'var(--primary-text)',
                    }}
                  />
                ) : (
                  <div
                    className="w-full"
                    style={{ ...inputStyleCss, height: BLOCK_METRICS_PT.inputHeightPt }}
                  />
                )}
              </div>
            );
          })}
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
          {block.prompt !== undefined &&
            (fillMode ? (
              <p
                className="w-full text-[8.5px] font-semibold"
                style={{ color: 'var(--primary-text)' }}
              >
                {block.prompt}
              </p>
            ) : (
              <input
                type="text"
                value={block.prompt}
                aria-label="Checkbox group prompt"
                onChange={(e) =>
                  updateThisBlock((prev) =>
                    prev.type === 'checkbox_group' ? { ...prev, prompt: e.target.value } : prev,
                  )
                }
                className="w-full text-[8.5px] font-semibold bg-transparent focus:outline-none focus:bg-amber-200/20"
                style={{ color: 'var(--primary-text)' }}
              />
            ))}
          <div className={layoutClass}>
            {block.options.map((opt, oIdx) => {
              const chkKey = `${blockKey}_c_${oIdx}`;
              const fillLineKey = `${blockKey}_cl_${oIdx}`;
              const checked = getChk(chkKey);
              return (
                <div key={oIdx} className="flex items-center gap-1.5 min-w-0">
                  {fillMode ? (
                    <button
                      type="button"
                      role="checkbox"
                      aria-checked={checked}
                      aria-label={opt.label}
                      onClick={() => onToggleFillCheck?.(chkKey)}
                      className="shrink-0 inline-flex items-center justify-center text-[8px] font-bold leading-none cursor-pointer focus:outline-none focus:ring-1 focus:ring-amber-500"
                      style={{
                        width: BLOCK_METRICS_PT.checkboxSizePt,
                        height: BLOCK_METRICS_PT.checkboxSizePt,
                        backgroundColor: checked ? 'var(--accent)' : 'var(--input-fill)',
                        border: '0.75px solid var(--primary-text)',
                        color: '#FFFFFF',
                      }}
                    >
                      {checked ? '✓' : ''}
                    </button>
                  ) : (
                    <span
                      className="shrink-0 inline-block"
                      style={{
                        width: BLOCK_METRICS_PT.checkboxSizePt,
                        height: BLOCK_METRICS_PT.checkboxSizePt,
                        backgroundColor: 'var(--input-fill)',
                        border: '0.75px solid var(--primary-text)',
                      }}
                    />
                  )}
                  {fillMode ? (
                    <span
                      onClick={() => onToggleFillCheck?.(chkKey)}
                      className="flex-1 min-w-[40px] text-[8.5px] cursor-pointer select-none"
                      style={{ color: 'var(--primary-text)' }}
                    >
                      {opt.label}
                    </span>
                  ) : (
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
                  )}
                  {opt.hasFillLine &&
                    (fillMode ? (
                      <input
                        type="text"
                        aria-label={`${opt.label} details`}
                        value={getVal(fillLineKey)}
                        onChange={(e) => onSetFillValue?.(fillLineKey, e.target.value)}
                        className="w-12 h-3.5 text-[8px] border-b bg-transparent shrink-0 focus:outline-none focus:border-amber-500"
                        style={{ borderColor: 'var(--border)', color: 'var(--primary-text)' }}
                      />
                    ) : (
                      <span
                        className="w-10 h-3 border-b shrink-0"
                        style={{ borderColor: 'var(--border)' }}
                      />
                    ))}
                </div>
              );
            })}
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
              {block.columns.map((col, cIdx) =>
                fillMode ? (
                  <span
                    key={cIdx}
                    className="w-8 text-center text-[8px] font-bold uppercase"
                    style={{ color: 'var(--primary-text)' }}
                  >
                    {col}
                  </span>
                ) : (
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
                ),
              )}
            </div>
          </div>

          <div className="divide-y" style={{ borderColor: 'var(--border)' }}>
            {block.items.map((item, iIdx) => (
              <div
                key={iIdx}
                className="py-1 flex items-center justify-between gap-2"
                style={{ borderColor: 'color-mix(in srgb, var(--border) 60%, transparent)' }}
              >
                {fillMode ? (
                  <span
                    className="flex-1 min-w-0 text-[8.5px]"
                    style={{ color: 'var(--primary-text)' }}
                  >
                    {item}
                  </span>
                ) : (
                  <input
                    type="text"
                    value={item}
                    aria-label={`Checklist item ${iIdx + 1}`}
                    onChange={(e) =>
                      updateThisBlock((prev) =>
                        prev.type === 'matrix_checklist'
                          ? {
                              ...prev,
                              items: prev.items.map((it, i) => (i === iIdx ? e.target.value : it)),
                            }
                          : prev,
                      )
                    }
                    className="flex-1 min-w-0 text-[8.5px] bg-transparent focus:outline-none focus:bg-amber-200/20"
                    style={{ color: 'var(--primary-text)' }}
                  />
                )}
                <div className="flex items-center gap-3 shrink-0 pr-1">
                  {block.columns.map((col, cIdx) => {
                    const mKey = `${blockKey}_m_${iIdx}_${cIdx}`;
                    const checked = getChk(mKey);
                    return (
                      <div key={col} className="w-8 flex justify-center">
                        {fillMode ? (
                          <button
                            type="button"
                            role="checkbox"
                            aria-checked={checked}
                            aria-label={`${item} — ${col}`}
                            onClick={() => onToggleFillCheck?.(mKey)}
                            className="w-3 h-3 inline-flex items-center justify-center text-[8px] font-bold leading-none cursor-pointer focus:outline-none focus:ring-1 focus:ring-amber-500"
                            style={{
                              backgroundColor: checked ? 'var(--accent)' : 'var(--input-fill)',
                              border: '1px solid var(--border)',
                              color: '#FFFFFF',
                            }}
                          >
                            {checked ? '✓' : ''}
                          </button>
                        ) : (
                          <span
                            className="w-3 h-3 inline-block"
                            style={{
                              backgroundColor: 'var(--input-fill)',
                              border: '1px solid var(--border)',
                            }}
                          />
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>
            ))}
          </div>
        </div>
      );

    case 'fillable_table': {
      const tableStriped = theme.tableStriped !== false;
      const gridStyle = theme.tableGridStyle ?? 'full';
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
                    height: BLOCK_METRICS_PT.tableHeaderHeightPt,
                    backgroundColor:
                      theme.mode === 'dark' ? 'var(--input-fill)' : 'var(--card-header-bg)',
                    border:
                      gridStyle === 'minimal'
                        ? 'none'
                        : gridStyle === 'horizontal'
                          ? 'none'
                          : '0.6px solid var(--border)',
                    borderBottom:
                      gridStyle === 'minimal'
                        ? '1px solid var(--accent)'
                        : '0.6px solid var(--border)',
                  }}
                  className="px-1.5"
                >
                  {fillMode ? (
                    <span
                      style={{
                        textAlign: col.align ?? 'left',
                        fontFamily: 'var(--font-heading)',
                        fontSize: 6.8 * fontScale,
                        color: theme.mode === 'dark' ? 'var(--accent)' : 'var(--card-header-text)',
                      }}
                      className="block w-full font-bold uppercase tracking-wide truncate"
                    >
                      {col.header}
                    </span>
                  ) : (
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
                        fontFamily: 'var(--font-heading)',
                        fontSize: 6.8 * fontScale,
                        color: theme.mode === 'dark' ? 'var(--accent)' : 'var(--card-header-text)',
                      }}
                      className="w-full font-bold uppercase tracking-wide bg-transparent focus:outline-none focus:bg-white/10"
                    />
                  )}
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
                    tableStriped && rIdx % 2 === 1
                      ? 'color-mix(in srgb, var(--input-fill) 75%, transparent)'
                      : 'transparent',
                }}
              >
                {block.columns.map((col, cIdx) => {
                  const preVal = col.prefilledValues?.[rIdx] ?? '';
                  const cellKey = `${blockKey}_t_${rIdx}_${cIdx}`;
                  return (
                    <td
                      key={cIdx}
                      style={{
                        borderBottom:
                          '1px solid color-mix(in srgb, var(--border) 75%, transparent)',
                        borderRight:
                          gridStyle === 'full' && cIdx < block.columns.length - 1
                            ? '1px solid color-mix(in srgb, var(--border) 45%, transparent)'
                            : 'none',
                      }}
                      className="h-[19px] px-1"
                    >
                      <input
                        type="text"
                        value={fillMode ? getVal(cellKey, preVal) : preVal}
                        placeholder=""
                        aria-label={`Row ${rIdx + 1} ${col.header}`}
                        onChange={(e) => {
                          const val = e.target.value;
                          if (fillMode) {
                            onSetFillValue?.(cellKey, val);
                            return;
                          }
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
    }

    case 'totals_stack': {
      const inputR = theme.inputRadius ?? 3;
      return (
        <div className="space-y-1">
          {block.rows.map((row, rIdx) => {
            const tKey = `${blockKey}_tot_${rIdx}`;
            return (
              <div
                key={`${row.fieldName}-${rIdx}`}
                className="flex items-center justify-between gap-2"
                style={
                  row.highlight
                    ? {
                        padding: '3px 6px',
                        backgroundColor: 'var(--input-fill)',
                        border: '1px solid var(--accent)',
                        borderRadius: inputR,
                        color: 'var(--primary-text)',
                      }
                    : {
                        padding: '2px 4px',
                        color: 'var(--muted-text)',
                      }
                }
              >
                {fillMode ? (
                  <span
                    className={`flex-1 min-w-0 truncate ${
                      row.highlight ? 'text-[8.2px] font-extrabold' : 'text-[7.8px] font-semibold'
                    }`}
                    style={row.highlight ? { fontFamily: 'var(--font-heading)' } : undefined}
                  >
                    {row.label}
                  </span>
                ) : (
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
                    className={`flex-1 min-w-0 bg-transparent focus:outline-none ${
                      row.highlight ? 'text-[8.2px] font-extrabold' : 'text-[7.8px] font-semibold'
                    }`}
                    style={row.highlight ? { fontFamily: 'var(--font-heading)' } : undefined}
                  />
                )}
                {fillMode ? (
                  <input
                    type="text"
                    aria-label={row.label}
                    value={getVal(tKey)}
                    onChange={(e) => onSetFillValue?.(tKey, e.target.value)}
                    className="w-[42%] max-w-[92px] min-w-[56px] shrink-0 px-1.5 text-right text-[8.5px] font-semibold tabular-nums focus:outline-none focus:ring-1 focus:ring-amber-500"
                    style={{
                      height: BLOCK_METRICS_PT.totalsInputHeightPt,
                      backgroundColor:
                        theme.inputStyle === 'bordered_cell'
                          ? 'var(--page-bg)'
                          : 'var(--input-fill)',
                      border: row.highlight
                        ? '1px solid var(--accent)'
                        : '0.7px solid var(--border)',
                      borderRadius: inputR,
                      color: 'var(--primary-text)',
                    }}
                  />
                ) : (
                  <span
                    className="w-[42%] max-w-[92px] min-w-[56px] shrink-0 inline-block"
                    style={{
                      height: BLOCK_METRICS_PT.totalsInputHeightPt,
                      backgroundColor:
                        theme.inputStyle === 'bordered_cell'
                          ? 'var(--page-bg)'
                          : 'var(--input-fill)',
                      border: row.highlight
                        ? '1px solid var(--accent)'
                        : '0.7px solid var(--border)',
                      borderRadius: inputR,
                    }}
                  />
                )}
              </div>
            );
          })}
        </div>
      );
    }

    case 'ruled_notes': {
      const lineH = BLOCK_METRICS_PT.notesLineHeightPt;
      const boxH = Math.max(BLOCK_METRICS_PT.notesMinHeightPt, block.lineCount * lineH + 6);
      const inputR = theme.inputRadius ?? 3;
      const nKey = `${blockKey}_notes`;
      const baseStyle: CSSProperties = {
        height: `${boxH}px`,
        backgroundColor: 'var(--input-fill)',
        border: '0.65px solid var(--border)',
        borderRadius: inputR,
        ...(block.mode === 'lined'
          ? {
              backgroundImage: `repeating-linear-gradient(transparent, transparent ${lineH - 0.6}px, var(--border) ${lineH}px)`,
              backgroundPosition: '0 3px',
            }
          : {}),
      };
      if (fillMode) {
        return (
          <textarea
            aria-label={block.fieldName || 'Notes'}
            value={getVal(nKey)}
            onChange={(e) => onSetFillValue?.(nKey, e.target.value)}
            className="w-full px-1.5 py-0.5 text-[8.5px] resize-none focus:outline-none focus:ring-1 focus:ring-amber-500"
            style={{ ...baseStyle, lineHeight: `${lineH}px`, color: 'var(--primary-text)' }}
          />
        );
      }
      return <div className="w-full" style={baseStyle} />;
    }

    case 'numbered_clauses':
      return (
        <div className="space-y-2">
          {block.introText !== undefined &&
            (fillMode ? (
              <p
                className="w-full text-[8.5px] font-medium leading-relaxed"
                style={{ color: 'var(--primary-text)' }}
              >
                {block.introText}
              </p>
            ) : (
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
            ))}
          <div className="space-y-2">
            {block.items.map((item, cIdx) => {
              const cKey = `${blockKey}_cl_${cIdx}`;
              const checked = getChk(cKey);
              return (
                <div key={cIdx} className="flex items-start gap-2">
                  {item.includeCheckbox &&
                    (fillMode ? (
                      <button
                        type="button"
                        role="checkbox"
                        aria-checked={checked}
                        aria-label={`Acknowledge ${item.title}`}
                        onClick={() => onToggleFillCheck?.(cKey)}
                        className="w-3 h-3 mt-0.5 shrink-0 inline-flex items-center justify-center text-[8px] font-bold leading-none cursor-pointer focus:outline-none focus:ring-1 focus:ring-amber-500"
                        style={{
                          backgroundColor: checked ? 'var(--accent)' : 'var(--input-fill)',
                          border: '1px solid var(--accent)',
                          color: '#FFFFFF',
                        }}
                      >
                        {checked ? '✓' : ''}
                      </button>
                    ) : (
                      <span
                        className="w-3 h-3 mt-0.5 shrink-0 inline-block"
                        style={{
                          backgroundColor: 'var(--input-fill)',
                          border: '1px solid var(--accent)',
                        }}
                      />
                    ))}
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
                    {fillMode ? (
                      <>
                        <p
                          className="w-full text-[8.5px] font-bold"
                          style={{
                            color: 'var(--primary-text)',
                            fontFamily: 'var(--font-heading)',
                          }}
                        >
                          {item.title}
                        </p>
                        <p
                          className="w-full text-[8px] leading-[1.38]"
                          style={{ color: 'var(--muted-text)' }}
                        >
                          {item.body}
                        </p>
                      </>
                    ) : (
                      <>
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
                      </>
                    )}
                  </div>
                </div>
              );
            })}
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
          {block.signers.map((signer, sIdx) => {
            const sigKey = `${blockKey}_sig_${sIdx}`;
            const dateKey = `${blockKey}_sigd_${sIdx}`;
            return (
              <div key={sIdx} className="flex items-start gap-2">
                <div className="flex-1 min-w-0">
                  {fillMode ? (
                    <input
                      type="text"
                      aria-label={signer.label}
                      placeholder="Type signature…"
                      value={getVal(sigKey)}
                      onChange={(e) => onSetFillValue?.(sigKey, e.target.value)}
                      className="w-full border-b bg-transparent px-1 text-[10px] italic focus:outline-none focus:border-amber-500"
                      style={{
                        height: BLOCK_METRICS_PT.signatureFieldHeightPt,
                        borderColor: 'var(--primary-text)',
                        color: 'var(--primary-text)',
                      }}
                    />
                  ) : (
                    <div
                      className="border-b"
                      style={{
                        height: BLOCK_METRICS_PT.signatureFieldHeightPt,
                        borderColor: 'var(--primary-text)',
                      }}
                    />
                  )}
                  {fillMode ? (
                    <p
                      className="h-3.5 leading-[14px] text-[7.3px] font-semibold mt-1 truncate"
                      style={{ color: 'var(--muted-text)' }}
                    >
                      {signer.label}
                    </p>
                  ) : (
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
                      className="block w-full h-3.5 leading-[14px] text-[7.3px] font-semibold mt-1 p-0 border-0 bg-transparent focus:outline-none focus:bg-amber-200/20"
                      style={{ color: 'var(--muted-text)' }}
                    />
                  )}
                </div>
                {signer.includeDate && (
                  <div className="w-20 shrink-0">
                    {fillMode ? (
                      <input
                        type="text"
                        aria-label={`${signer.label} date`}
                        placeholder="MM/DD/YY"
                        value={getVal(dateKey)}
                        onChange={(e) => onSetFillValue?.(dateKey, e.target.value)}
                        className="w-full border-b bg-transparent px-1 text-[8.5px] focus:outline-none focus:border-amber-500"
                        style={{
                          height: BLOCK_METRICS_PT.signatureFieldHeightPt,
                          borderColor: 'var(--primary-text)',
                          color: 'var(--primary-text)',
                        }}
                      />
                    ) : (
                      <div
                        className="border-b"
                        style={{
                          height: BLOCK_METRICS_PT.signatureFieldHeightPt,
                          borderColor: 'var(--primary-text)',
                        }}
                      />
                    )}
                    <p
                      className="h-3.5 leading-[14px] text-[7.3px] font-semibold mt-1"
                      style={{ color: 'var(--muted-text)' }}
                    >
                      Date
                    </p>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      );
    default:
      return assertNever(block);
  }
});
