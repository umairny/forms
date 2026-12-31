import type { BrandTheme, FormBlock } from '../../../types/formPack';
import { assertNever } from '../../layout/documentLayout';
import { detectTableColumnRole, detectTotalsRowRole, esc } from './renderChromeHtml';

export function renderBlockHtml(block: FormBlock, theme: BrandTheme, prefix: string): string {
  const inputClass =
    theme.inputStyle === 'underline'
      ? 'ff-input is-underline'
      : theme.inputStyle === 'bordered_cell'
        ? 'ff-input is-bordered'
        : theme.inputStyle === 'accent_left'
          ? 'ff-input is-accent-left'
          : 'ff-input is-shaded';

  switch (block.type) {
    case 'field_grid':
      return `<div class="ff-field-grid cols-${block.columns}">
        ${block.fields
          .map((f, idx) => {
            const inputType =
              f.type === 'phone'
                ? 'tel'
                : f.type === 'date' || f.type === 'currency'
                  ? 'text'
                  : f.type;
            const placeholder =
              f.placeholder ??
              (f.type === 'date'
                ? 'MM / DD / YYYY'
                : f.type === 'phone'
                  ? '(555) 000-0000'
                  : f.type === 'currency'
                    ? '$0.00'
                    : '');
            const reqAttr = f.required ? ' required' : '';
            const reqStar = f.required ? ' <span class="ff-req" aria-hidden="true">*</span>' : '';
            const inputMode = f.type === 'currency' ? ' inputmode="decimal"' : '';
            const fieldId = `${prefix}_fg_${idx}_${esc(f.name)}`;
            return f.inlineLabel
              ? `<label class="ff-field-inline" for="${fieldId}">
                  <span>${esc(f.label)}:${reqStar}</span>
                  <input id="${fieldId}" name="${fieldId}" class="${inputClass}" type="${inputType}"${inputMode} placeholder="${esc(placeholder)}"${reqAttr} />
                </label>`
              : `<label class="ff-field-stack" for="${fieldId}">
                  <span>${esc(f.label)}${reqStar}</span>
                  <input id="${fieldId}" name="${fieldId}" class="${inputClass}" type="${inputType}"${inputMode} placeholder="${esc(placeholder)}"${reqAttr} />
                </label>`;
          })
          .join('')}
      </div>`;

    case 'checkbox_group':
      return `<div class="ff-cb-wrap">
        ${block.prompt ? `<p class="ff-cb-prompt">${esc(block.prompt)}</p>` : ''}
        <div class="ff-cb-group layout-${block.layout}">
          ${block.options
            .map(
              (o, idx) => `<label class="ff-cb-item">
                <input type="checkbox" class="ff-checkbox" name="${prefix}_cb_${idx}" />
                <span>${esc(o.label)}</span>
                ${
                  o.hasFillLine
                    ? `<input type="text" class="ff-input is-underline ff-cb-fill" name="${prefix}_cb_${idx}_other" aria-label="${esc(o.label)} details" />`
                    : ''
                }
              </label>`,
            )
            .join('')}
        </div>
      </div>`;

    case 'matrix_checklist':
      return `<table class="ff-matrix">
        <thead>
          <tr>
            <th class="is-left">Checklist / Inspection Item</th>
            ${block.columns.map((c) => `<th class="is-center">${esc(c)}</th>`).join('')}
          </tr>
        </thead>
        <tbody>
          ${block.items
            .map(
              (item, rIdx) => `<tr>
                <td>${esc(item)}</td>
                ${block.columns
                  .map(
                    (_col, cIdx) => `<td class="is-center">
                      <input type="checkbox" class="ff-checkbox" name="${prefix}_mx_r${rIdx}_c${cIdx}" />
                    </td>`,
                  )
                  .join('')}
              </tr>`,
            )
            .join('')}
        </tbody>
      </table>`;

    case 'fillable_table': {
      const colRoles = block.columns.map((c) => detectTableColumnRole(c.header));
      return `<table class="ff-table" data-ff-table="1">
        <thead>
          <tr>
            ${block.columns
              .map(
                (col) =>
                  `<th style="width:${col.widthPct}%;text-align:${col.align ?? 'left'};">${esc(col.header)}</th>`,
              )
              .join('')}
          </tr>
        </thead>
        <tbody>
          ${Array.from({ length: block.rowCount })
            .map((_, rIdx) => {
              return `<tr data-ff-row="${rIdx}">
                ${block.columns
                  .map((col, cIdx) => {
                    const pre = col.prefilledValues?.[rIdx]?.trim() ?? '';
                    const align = col.align ?? 'left';
                    const role = colRoles[cIdx];
                    if (pre) {
                      return `<td style="text-align:${align};"><span class="ff-prefilled">${esc(pre)}</span></td>`;
                    }
                    return `<td>
                      <input
                        type="text"
                        class="ff-table-input"
                        style="text-align:${align};"
                        name="${prefix}_tbl_r${rIdx}_c${cIdx}"
                        ${role ? `data-ff-role="${role}"` : ''}
                      />
                    </td>`;
                  })
                  .join('')}
              </tr>`;
            })
            .join('')}
        </tbody>
      </table>`;
    }

    case 'totals_stack':
      return `<div class="ff-totals" data-ff-totals="1">
        ${block.rows
          .map((row, idx) => {
            const role = detectTotalsRowRole(row.label, row.highlight);
            return `<label class="ff-total-row ${row.highlight ? 'is-highlight' : ''}">
              <span>${esc(row.label)}</span>
              <input
                type="text"
                class="ff-total-input"
                name="${prefix}_tot_${idx}_${esc(row.fieldName)}"
                data-ff-total-role="${role}"
                placeholder="${role === 'tax' ? '0.00 or 8%' : '$0.00'}"
              />
            </label>`;
          })
          .join('')}
      </div>`;

    case 'ruled_notes':
      return `<textarea
        class="ff-notes ${block.mode === 'lined' ? 'is-lined' : ''}"
        rows="${block.lineCount}"
        name="${prefix}_notes_${esc(block.fieldName)}"
        placeholder="Enter notes..."
      ></textarea>`;

    case 'numbered_clauses':
      return `<div class="ff-clauses">
        ${block.introText ? `<p class="ff-clauses-intro">${esc(block.introText)}</p>` : ''}
        ${block.items
          .map(
            (item, idx) => `<div class="ff-clause-item">
              ${
                item.includeCheckbox
                  ? `<input type="checkbox" class="ff-checkbox ff-clause-cb" name="${prefix}_cl_${idx}" />`
                  : ''
              }
              <span class="ff-badge is-${block.badgeStyle}">${esc(item.number)}</span>
              <div class="ff-clause-copy">
                <div class="ff-clause-title">${esc(item.title)}</div>
                <div class="ff-clause-body">${esc(item.body)}</div>
              </div>
            </div>`,
          )
          .join('')}
      </div>`;

    case 'signature_row':
      return `<div class="ff-sigs" style="grid-template-columns:repeat(${Math.max(1, block.signers.length)},minmax(0,1fr));">
        ${block.signers
          .map(
            (signer, idx) => `<div class="ff-sig-pair">
              <label class="ff-sig-field">
                <input type="text" class="ff-sig-input" name="${prefix}_sig_${idx}" />
                <span>${esc(signer.label)}</span>
              </label>
              ${
                signer.includeDate
                  ? `<label class="ff-sig-date">
                      <input type="text" class="ff-sig-input is-date" name="${prefix}_sig_${idx}_date" placeholder="MM/DD/YY" />
                      <span>Date</span>
                    </label>`
                  : ''
              }
            </div>`,
          )
          .join('')}
      </div>`;
    default:
      return assertNever(block);
  }
}
