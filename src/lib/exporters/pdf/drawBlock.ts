import { TextAlignment, type PDFFont, type PDFForm, type PDFPage } from 'pdf-lib';
import { getThemeFontScaleFactor, type BrandTheme, type FormBlock } from '../../../types/formPack';
import { assertNever, BLOCK_METRICS_PT } from '../../layout/documentLayout';
import { detectTableColumnRole, detectTotalsRowRole } from '../html/renderChromeHtml';
import {
  FieldNameRegistry,
  hexToRgb,
  pdfRadius,
  roundedRectPath,
  sanitizePdfText,
  wrapTextLines,
  type EmbeddedFontSet,
} from './utils';

export interface PdfTableRowCalc {
  qtyField?: string;
  rateField?: string;
  amountField?: string;
}

export interface PdfTotalsFieldRef {
  fieldName: string;
  role: 'subtotal' | 'tax' | 'discount' | 'deposit' | 'grand_total' | 'other';
}

export interface PageCalcContext {
  tableRows: PdfTableRowCalc[];
  totals: PdfTotalsFieldRef[];
}

export function createStyledTextField(
  page: PDFPage,
  form: PDFForm,
  registry: FieldNameRegistry,
  rawName: string,
  opts: {
    x: number;
    y: number;
    width: number;
    height: number;
    theme: BrandTheme;
    bodyFont: PDFFont;
    fontSize?: number;
    alignment?: TextAlignment;
    multiline?: boolean;
    forceBorder?: boolean;
    highlightBorder?: boolean;
    transparentFill?: boolean;
    borderless?: boolean;
    required?: boolean;
  },
) {
  const fieldName = registry.next(rawName);
  const tf = form.createTextField(fieldName);
  const isBorderless = Boolean(opts.borderless);
  const isUnderline = !isBorderless && opts.theme.inputStyle === 'underline' && !opts.forceBorder;

  if (opts.multiline) {
    tf.enableMultiline();
  }
  if (opts.required) {
    tf.enableRequired();
  }
  if (opts.alignment !== undefined) {
    tf.setAlignment(opts.alignment);
  }

  const textRgb = hexToRgb(opts.theme.palette.primaryText);
  const borderRgb = opts.highlightBorder
    ? hexToRgb(opts.theme.palette.accent)
    : hexToRgb(opts.theme.palette.border);
  const fillRgb =
    opts.theme.inputStyle === 'bordered_cell'
      ? hexToRgb(opts.theme.palette.pageBg)
      : hexToRgb(opts.theme.palette.inputFill);

  const fieldW = Math.max(12, opts.width);
  const fieldH = Math.max(10, opts.height);
  const skipRoundedChrome =
    isBorderless || isUnderline || (Boolean(opts.transparentFill) && !opts.forceBorder);
  const fieldR = skipRoundedChrome ? 0 : pdfRadius(opts.theme.inputRadius ?? 3, fieldW, fieldH);
  const roundedBox = fieldR > 0;
  const bw = opts.highlightBorder ? 1.1 : 0.65;

  if (roundedBox) {
    // AcroForm widgets cannot have rounded corners, so draw a rounded box
    // underneath and make the widget itself transparent and borderless.
    page.drawSvgPath(roundedRectPath(fieldW, fieldH, fieldR, fieldR, fieldR, fieldR), {
      x: opts.x,
      y: opts.y + fieldH,
      color: opts.transparentFill ? undefined : fillRgb,
      borderColor: borderRgb,
      borderWidth: bw,
    });
  }

  const widgetOpts: Parameters<typeof tf.addToPage>[1] = {
    x: opts.x,
    y: opts.y,
    width: fieldW,
    height: fieldH,
    textColor: textRgb,
    borderWidth: isBorderless || isUnderline || roundedBox ? 0 : bw,
    borderColor: isBorderless || isUnderline || roundedBox ? undefined : borderRgb,
    backgroundColor:
      isBorderless || opts.transparentFill || isUnderline || roundedBox ? undefined : fillRgb,
  };

  tf.addToPage(page, widgetOpts);
  // The /DA entry only exists once the widget is added, so size must be set after.
  tf.setFontSize(opts.fontSize ?? 8.2);
  tf.updateAppearances(opts.bodyFont);

  if (isUnderline) {
    page.drawLine({
      start: { x: opts.x, y: opts.y },
      end: { x: opts.x + Math.max(12, opts.width), y: opts.y },
      thickness: 0.75,
      color: borderRgb,
    });
  } else if (!isBorderless && opts.theme.inputStyle === 'accent_left' && !opts.transparentFill) {
    page.drawRectangle({
      x: opts.x,
      y: opts.y,
      width: 2.5,
      height: fieldH,
      color: hexToRgb(opts.theme.palette.accent),
    });
  }

  return tf;
}

export function createStyledCheckBox(
  page: PDFPage,
  form: PDFForm,
  registry: FieldNameRegistry,
  rawName: string,
  opts: {
    x: number;
    y: number;
    size: number;
    theme: BrandTheme;
  },
) {
  const fieldName = registry.next(rawName);
  const cb = form.createCheckBox(fieldName);
  cb.addToPage(page, {
    x: opts.x,
    y: opts.y,
    width: opts.size,
    height: opts.size,
    textColor: hexToRgb(opts.theme.palette.primaryText),
    backgroundColor: hexToRgb(opts.theme.palette.inputFill),
    borderColor: hexToRgb(opts.theme.palette.primaryText),
    borderWidth: 0.75,
  });
  cb.updateAppearances();
  return cb;
}

/* -------------------------------------------------------------------------- */
/*  Vector Block + AcroForm Drawing Engine                                    */
/* -------------------------------------------------------------------------- */

export function drawBlock(
  page: PDFPage,
  form: PDFForm,
  registry: FieldNameRegistry,
  block: FormBlock,
  prefix: string,
  x: number,
  topY: number,
  width: number,
  theme: BrandTheme,
  fonts: EmbeddedFontSet,
  density: number,
  calcCtx?: PageCalcContext,
): number {
  const s = (n: number) => n * density;
  const fontScale = getThemeFontScaleFactor(theme);
  const textRgb = hexToRgb(theme.palette.primaryText);
  const mutedRgb = hexToRgb(theme.palette.mutedText);
  const borderRgb = hexToRgb(theme.palette.border);
  const accentRgb = hexToRgb(theme.palette.accent);
  const headerBgRgb = hexToRgb(theme.palette.cardHeaderBg);
  const headerTextRgb = hexToRgb(theme.palette.cardHeaderText);
  const cardBgRgb = hexToRgb(theme.palette.cardBg);
  const inputFillRgb = hexToRgb(theme.palette.inputFill);

  switch (block.type) {
    case 'field_grid': {
      const cols = block.columns;
      const gap = BLOCK_METRICS_PT.fieldGridGapXPt;
      const colW = (width - gap * (cols - 1)) / cols;
      const anyInline = block.fields.some((f) => f.inlineLabel);
      const rowH = anyInline
        ? s(BLOCK_METRICS_PT.fieldRowInlinePt)
        : s(BLOCK_METRICS_PT.fieldRowStackedPt);
      let cursorY = topY;

      for (let i = 0; i < block.fields.length; i += cols) {
        const rowFields = block.fields.slice(i, i + cols);
        for (let c = 0; c < rowFields.length; c += 1) {
          const field = rowFields[c];
          if (!field) continue;
          const fx = x + c * (colW + gap);
          const labelStr = sanitizePdfText(field.label);
          const reqSuffix = field.required ? ' *' : '';
          const fieldAlign =
            field.type === 'currency' || field.type === 'number' ? TextAlignment.Right : undefined;
          const fIdx = i + c;

          if (field.inlineLabel) {
            const fullLabel =
              theme.labelStyle === 'uppercase_muted'
                ? `${labelStr.toUpperCase()}:${reqSuffix}`
                : `${labelStr}:${reqSuffix}`;
            const labelFont = theme.labelStyle === 'clean' ? fonts.bodyRegular : fonts.bodyBold;
            const labelColor = theme.labelStyle === 'clean' ? textRgb : mutedRgb;
            const labelSize = 7.5 * fontScale;
            const labelW = Math.min(
              colW * 0.44,
              labelFont.widthOfTextAtSize(fullLabel, labelSize) + 5,
            );
            page.drawText(fullLabel, {
              x: fx,
              y: cursorY - s(13.5),
              size: labelSize,
              font: labelFont,
              color: labelColor,
            });
            createStyledTextField(page, form, registry, `${prefix}_fg_${fIdx}_${field.name}`, {
              x: fx + labelW,
              y: cursorY - s(17.5),
              width: Math.max(24, colW - labelW),
              height: s(15),
              theme,
              bodyFont: fonts.bodyRegular,
              fontSize: 8.2 * fontScale,
              alignment: fieldAlign,
              required: field.required,
            });
          } else {
            const stackedLabel =
              theme.labelStyle === 'clean'
                ? `${labelStr}${reqSuffix}`
                : `${labelStr.toUpperCase()}${reqSuffix}`;
            page.drawText(stackedLabel, {
              x: fx,
              y: cursorY - s(8),
              size: 6.6 * fontScale,
              font: theme.labelStyle === 'clean' ? fonts.bodyRegular : fonts.bodyBold,
              color: theme.labelStyle === 'clean' ? textRgb : mutedRgb,
            });
            createStyledTextField(page, form, registry, `${prefix}_fg_${fIdx}_${field.name}`, {
              x: fx,
              y: cursorY - s(26.5),
              width: colW,
              height: s(BLOCK_METRICS_PT.inputHeightPt),
              theme,
              bodyFont: fonts.bodyRegular,
              fontSize: 8.2 * fontScale,
              alignment: fieldAlign,
              required: field.required,
            });
          }
        }
        cursorY -= rowH;
      }

      return cursorY - s(2);
    }

    case 'checkbox_group': {
      let cursorY = topY;
      if (block.prompt) {
        page.drawText(sanitizePdfText(block.prompt), {
          x,
          y: cursorY - s(9),
          size: 7.6,
          font: fonts.bodyBold,
          color: textRgb,
        });
        cursorY -= s(13);
      }

      const cbSize = BLOCK_METRICS_PT.checkboxSizePt;
      const cols =
        block.layout === 'vertical'
          ? 1
          : block.layout === 'grid_2'
            ? 2
            : block.layout === 'grid_4'
              ? 4
              : Math.max(2, Math.floor(width / 108));
      const colGap = 6;
      const colW = (width - colGap * (cols - 1)) / cols;
      const stepY = s(16.5);

      for (let i = 0; i < block.options.length; i += 1) {
        const opt = block.options[i];
        if (!opt) continue;
        const col = i % cols;
        const row = Math.floor(i / cols);
        const ox = x + col * (colW + colGap);
        const oy = cursorY - row * stepY;

        createStyledCheckBox(page, form, registry, `${prefix}_cb_${i}`, {
          x: ox,
          y: oy - cbSize - 1,
          size: cbSize,
          theme,
        });

        const labelSafe = sanitizePdfText(opt.label);
        const labelX = ox + cbSize + 5;
        page.drawText(labelSafe, {
          x: labelX,
          y: oy - cbSize + 1.2,
          size: 7.6,
          font: fonts.bodyRegular,
          color: textRgb,
        });

        if (opt.hasFillLine) {
          const textW = fonts.bodyRegular.widthOfTextAtSize(labelSafe, 7.6);
          const lineX = labelX + textW + 5;
          const remainW = ox + colW - lineX - 2;
          if (remainW > 22) {
            createStyledTextField(page, form, registry, `${prefix}_cb_${i}_other`, {
              x: lineX,
              y: oy - cbSize - 1.5,
              width: remainW,
              height: 12,
              theme: { ...theme, inputStyle: 'underline' },
              bodyFont: fonts.bodyRegular,
              fontSize: 7.6,
            });
          }
        }
      }

      const totalRows = Math.ceil(block.options.length / cols);
      return cursorY - totalRows * stepY - s(2);
    }

    case 'matrix_checklist': {
      let cursorY = topY;
      const colW = 36;
      const colsTotalW = block.columns.length * colW;
      const labelW = Math.max(90, width - colsTotalW - 8);
      const headerH = s(17);

      // Header band
      page.drawRectangle({
        x,
        y: cursorY - headerH,
        width,
        height: headerH,
        color: inputFillRgb,
        borderColor: borderRgb,
        borderWidth: 0.5,
      });

      page.drawText('INSPECTION / CHECKLIST ITEM', {
        x: x + 5,
        y: cursorY - headerH + s(5.5),
        size: 6.6,
        font: fonts.bodyBold,
        color: mutedRgb,
      });

      block.columns.forEach((colLabel, cIdx) => {
        const safeCol = sanitizePdfText(colLabel).toUpperCase();
        const cw = fonts.bodyBold.widthOfTextAtSize(safeCol, 6.6);
        const cx = x + width - (block.columns.length - cIdx) * colW;
        page.drawText(safeCol, {
          x: cx + (colW - cw) / 2,
          y: cursorY - headerH + s(5.5),
          size: 6.6,
          font: fonts.bodyBold,
          color: textRgb,
        });
      });

      cursorY -= headerH;
      const cbSize = BLOCK_METRICS_PT.checkboxSizePt;

      block.items.forEach((item, rIdx) => {
        const lines = wrapTextLines(item, fonts.bodyRegular, 7.6, labelW);
        const rowH = Math.max(s(17), lines.length * s(10) + s(6));

        // Subtle row border
        page.drawLine({
          start: { x, y: cursorY - rowH },
          end: { x: x + width, y: cursorY - rowH },
          thickness: 0.45,
          color: borderRgb,
        });

        lines.forEach((line, lIdx) => {
          page.drawText(line, {
            x: x + 5,
            y: cursorY - s(10.5) - lIdx * s(10),
            size: 7.6,
            font: fonts.bodyRegular,
            color: textRgb,
          });
        });

        block.columns.forEach((colLabel, cIdx) => {
          const cx = x + width - (block.columns.length - cIdx) * colW + (colW - cbSize) / 2;
          const cy = cursorY - rowH / 2 - cbSize / 2;
          createStyledCheckBox(page, form, registry, `${prefix}_mx_r${rIdx}_c${cIdx}_${colLabel}`, {
            x: cx,
            y: cy,
            size: cbSize,
            theme,
          });
        });

        cursorY -= rowH;
      });

      return cursorY - s(2);
    }

    case 'fillable_table': {
      let cursorY = topY;
      const headerH = s(19);
      const rowH = s(19);
      const totalPct = block.columns.reduce((sum, c) => sum + c.widthPct, 0) || 100;
      const colWidths = block.columns.map((c) => (width * c.widthPct) / totalPct);

      const gridStyle = theme.tableGridStyle ?? 'full';
      const showVerticalLines = gridStyle === 'full';
      const striped = theme.tableStriped !== false;

      // Table Header Strip
      page.drawRectangle({
        x,
        y: cursorY - headerH,
        width,
        height: headerH,
        color: theme.mode === 'dark' ? inputFillRgb : headerBgRgb,
        ...(gridStyle === 'minimal' ? {} : { borderColor: borderRgb, borderWidth: 0.6 }),
      });
      if (gridStyle === 'minimal') {
        page.drawLine({
          start: { x, y: cursorY - headerH },
          end: { x: x + width, y: cursorY - headerH },
          thickness: 1,
          color: accentRgb,
        });
      }

      let colX = x;
      block.columns.forEach((col, cIdx) => {
        const cw = colWidths[cIdx] ?? 0;
        const headerStr = sanitizePdfText(col.header).toUpperCase();
        const textW = fonts.bodyBold.widthOfTextAtSize(headerStr, 6.8);
        let tx = colX + 5;
        if (col.align === 'center') tx = colX + (cw - textW) / 2;
        if (col.align === 'right') tx = colX + cw - textW - 5;

        page.drawText(headerStr, {
          x: Math.max(colX + 3, tx),
          y: cursorY - headerH + s(6),
          size: 6.8 * fontScale,
          font: fonts.bodyBold,
          color: theme.mode === 'dark' ? accentRgb : headerTextRgb,
        });

        if (cIdx > 0 && showVerticalLines) {
          page.drawLine({
            start: { x: colX, y: cursorY },
            end: { x: colX, y: cursorY - headerH },
            thickness: 0.45,
            color: borderRgb,
          });
        }
        colX += cw;
      });

      cursorY -= headerH;

      // Table Rows + Interactive AcroForm Cells
      for (let r = 0; r < block.rowCount; r += 1) {
        const rowCalc: PdfTableRowCalc = {};
        // Row background (optional alternating zebra tint)
        page.drawRectangle({
          x,
          y: cursorY - rowH,
          width,
          height: rowH,
          color: striped && r % 2 === 1 ? cardBgRgb : hexToRgb(theme.palette.pageBg),
          ...(gridStyle === 'minimal' ? {} : { borderColor: borderRgb, borderWidth: 0.5 }),
        });
        if (gridStyle === 'minimal') {
          page.drawLine({
            start: { x, y: cursorY - rowH },
            end: { x: x + width, y: cursorY - rowH },
            thickness: 0.45,
            color: borderRgb,
          });
        }

        let cellX = x;
        for (let c = 0; c < block.columns.length; c += 1) {
          const col = block.columns[c];
          const cw = colWidths[c] ?? 0;
          if (!col) continue;
          const prefilledText = col.prefilledValues?.[r]?.trim() ?? '';

          if (c > 0 && showVerticalLines) {
            page.drawLine({
              start: { x: cellX, y: cursorY },
              end: { x: cellX, y: cursorY - rowH },
              thickness: 0.45,
              color: borderRgb,
            });
          }

          if (prefilledText) {
            const safe = sanitizePdfText(prefilledText);
            const clipped =
              wrapTextLines(safe, fonts.bodyBold, 7.5, Math.max(18, cw - 8))[0] ?? safe;
            const tw = fonts.bodyBold.widthOfTextAtSize(clipped, 7.5);
            let tx = cellX + 5;
            if (col.align === 'center') tx = cellX + (cw - tw) / 2;
            if (col.align === 'right') tx = cellX + cw - tw - 5;

            page.drawText(clipped, {
              x: Math.max(cellX + 3, tx),
              y: cursorY - rowH + s(6),
              size: 7.5,
              font: fonts.bodyBold,
              color: textRgb,
            });
          } else {
            const alignment =
              col.align === 'right'
                ? TextAlignment.Right
                : col.align === 'center'
                  ? TextAlignment.Center
                  : TextAlignment.Left;

            const createdField = createStyledTextField(
              page,
              form,
              registry,
              `${prefix}_tbl_r${r}_c${c}`,
              {
                x: cellX + 2,
                y: cursorY - rowH + 2,
                width: Math.max(12, cw - 4),
                height: Math.max(11, rowH - 4),
                theme,
                bodyFont: fonts.bodyRegular,
                fontSize: 7.8,
                alignment,
                transparentFill: true,
                borderless: true,
              },
            );
            if (calcCtx) {
              const role = detectTableColumnRole(col.header);
              if (role) {
                const fName = createdField.getName();
                if (role === 'qty') rowCalc.qtyField = fName;
                else if (role === 'rate') rowCalc.rateField = fName;
                else if (role === 'amount') rowCalc.amountField = fName;
              }
            }
          }

          cellX += cw;
        }

        if (calcCtx && (rowCalc.qtyField || rowCalc.rateField || rowCalc.amountField)) {
          calcCtx.tableRows.push(rowCalc);
        }

        cursorY -= rowH;
      }

      return cursorY - s(3);
    }

    case 'totals_stack': {
      let cursorY = topY;
      const rowH = s(BLOCK_METRICS_PT.totalsRowHeightPt);
      const boxW = Math.min(126, width * 0.48);

      block.rows.forEach((row, rIdx) => {
        const labelSafe = sanitizePdfText(row.label);
        const isHi = Boolean(row.highlight);

        if (isHi) {
          const hiH = rowH - 2;
          const hiR = pdfRadius(theme.inputRadius ?? 3, width, hiH);
          if (hiR > 0) {
            page.drawSvgPath(roundedRectPath(width, hiH, hiR, hiR, hiR, hiR), {
              x,
              y: cursorY,
              color: inputFillRgb,
              borderColor: accentRgb,
              borderWidth: 0.9,
            });
          } else {
            page.drawRectangle({
              x,
              y: cursorY - hiH,
              width,
              height: hiH,
              color: inputFillRgb,
              borderColor: accentRgb,
              borderWidth: 0.9,
            });
          }
        }

        page.drawText(labelSafe, {
          x: x + 6,
          y: cursorY - rowH + s(7),
          size: isHi ? 8.3 : 7.8,
          font: isHi ? fonts.headingBold : fonts.bodyBold,
          color: isHi ? textRgb : mutedRgb,
        });

        const createdTotal = createStyledTextField(
          page,
          form,
          registry,
          `${prefix}_tot_${rIdx}_${row.fieldName}`,
          {
            x: x + width - boxW - 2,
            y: cursorY - rowH + 3.5,
            width: boxW,
            height: rowH - 5.5,
            theme,
            bodyFont: isHi ? fonts.bodyBold : fonts.bodyRegular,
            fontSize: isHi ? 8.6 : 8,
            alignment: TextAlignment.Right,
            forceBorder: true,
            highlightBorder: isHi,
          },
        );
        if (calcCtx) {
          calcCtx.totals.push({
            fieldName: createdTotal.getName(),
            role: detectTotalsRowRole(row.label, row.highlight),
          });
        }

        cursorY -= rowH;
      });

      return cursorY - s(2);
    }

    case 'ruled_notes': {
      const lineGap = s(BLOCK_METRICS_PT.notesLineHeightPt);
      const boxH = Math.max(s(BLOCK_METRICS_PT.notesMinHeightPt), block.lineCount * lineGap + s(6));
      const boxBottomY = topY - boxH;
      const boxR = pdfRadius(theme.inputRadius ?? 3, width, boxH);

      // Vector container / ruled lines underneath the multiline AcroForm field
      if (boxR > 0) {
        page.drawSvgPath(roundedRectPath(width, boxH, boxR, boxR, boxR, boxR), {
          x,
          y: topY,
          color: inputFillRgb,
          borderColor: borderRgb,
          borderWidth: 0.65,
        });
      } else {
        page.drawRectangle({
          x,
          y: boxBottomY,
          width,
          height: boxH,
          color: inputFillRgb,
          borderColor: borderRgb,
          borderWidth: 0.65,
        });
      }

      if (block.mode === 'lined') {
        for (let l = 1; l <= block.lineCount; l += 1) {
          const ly = topY - l * lineGap - 1;
          if (ly > boxBottomY + 2) {
            page.drawLine({
              start: { x: x + 6, y: ly },
              end: { x: x + width - 6, y: ly },
              thickness: 0.45,
              color: borderRgb,
            });
          }
        }
      }

      createStyledTextField(page, form, registry, `${prefix}_notes_${block.fieldName}`, {
        x: x + 3,
        y: boxBottomY + 2,
        width: Math.max(24, width - 6),
        height: Math.max(24, boxH - 4),
        theme,
        bodyFont: fonts.bodyRegular,
        fontSize: 8.2,
        multiline: true,
        transparentFill: true,
        borderless: true,
      });

      return boxBottomY - s(2);
    }

    case 'numbered_clauses': {
      let cursorY = topY;

      if (block.introText) {
        const introLines = wrapTextLines(block.introText, fonts.bodyBold, 7.6, width);
        for (const line of introLines) {
          page.drawText(line, {
            x,
            y: cursorY - s(8.5),
            size: 7.6,
            font: fonts.bodyBold,
            color: textRgb,
          });
          cursorY -= s(10.2);
        }
        cursorY -= s(4);
      }

      block.items.forEach((item, idx) => {
        let contentX = x;

        if (item.includeCheckbox) {
          createStyledCheckBox(page, form, registry, `${prefix}_cl_cb_${idx}`, {
            x: contentX,
            y: cursorY - 10.5,
            size: 9.5,
            theme,
          });
          contentX += 15;
        }

        const numStr = sanitizePdfText(item.number);
        if (block.badgeStyle === 'circle') {
          const r = 6.8;
          page.drawCircle({
            x: contentX + r,
            y: cursorY - 6.5,
            size: r,
            color: headerBgRgb,
          });
          const nw = fonts.bodyBold.widthOfTextAtSize(numStr, 7);
          page.drawText(numStr, {
            x: contentX + r - nw / 2,
            y: cursorY - 9,
            size: 7,
            font: fonts.bodyBold,
            color: headerTextRgb,
          });
          contentX += 20;
        } else {
          page.drawText(`${numStr}.`, {
            x: contentX,
            y: cursorY - 9,
            size: 7.8,
            font: fonts.headingBold,
            color: accentRgb,
          });
          contentX += 15;
        }

        const textW = Math.max(70, x + width - contentX);
        page.drawText(sanitizePdfText(item.title), {
          x: contentX,
          y: cursorY - 9,
          size: 7.9,
          font: fonts.headingBold,
          color: textRgb,
        });
        cursorY -= s(10.8);

        const bodyLines = wrapTextLines(item.body, fonts.bodyRegular, 7.2, textW);
        for (const line of bodyLines) {
          page.drawText(line, {
            x: contentX,
            y: cursorY - 8,
            size: 7.2,
            font: fonts.bodyRegular,
            color: mutedRgb,
          });
          cursorY -= s(9.5);
        }

        cursorY -= s(5.5);
      });

      return cursorY;
    }

    case 'signature_row': {
      const count = Math.max(1, block.signers.length);
      const gap = 16;
      const slotW = (width - gap * (count - 1)) / count;
      const fieldH = s(BLOCK_METRICS_PT.signatureFieldHeightPt);
      const lineY = topY - fieldH - s(2);

      block.signers.forEach((signer, sIdx) => {
        const sx = x + sIdx * (slotW + gap);
        const dateW = signer.includeDate ? Math.min(78, slotW * 0.34) : 0;
        const sigW = signer.includeDate ? slotW - dateW - 8 : slotW;

        // Interactive Signature Field
        createStyledTextField(page, form, registry, `${prefix}_sig_${sIdx}`, {
          x: sx,
          y: lineY + 1,
          width: sigW,
          height: fieldH - 2,
          theme,
          bodyFont: fonts.bodyRegular,
          fontSize: 9.5,
          transparentFill: true,
          borderless: true,
        });
        page.drawLine({
          start: { x: sx, y: lineY },
          end: { x: sx + sigW, y: lineY },
          thickness: 0.85,
          color: textRgb,
        });
        page.drawText(sanitizePdfText(signer.label), {
          x: sx,
          y: lineY - s(10.5),
          size: 7.2,
          font: fonts.bodyBold,
          color: mutedRgb,
        });

        if (signer.includeDate) {
          const dx = sx + sigW + 8;
          createStyledTextField(page, form, registry, `${prefix}_sig_${sIdx}_date`, {
            x: dx,
            y: lineY + 1,
            width: dateW,
            height: fieldH - 2,
            theme,
            bodyFont: fonts.bodyRegular,
            fontSize: 8.2,
            alignment: TextAlignment.Center,
            transparentFill: true,
            borderless: true,
          });
          page.drawLine({
            start: { x: dx, y: lineY },
            end: { x: dx + dateW, y: lineY },
            thickness: 0.85,
            color: textRgb,
          });
          page.drawText('Date', {
            x: dx,
            y: lineY - s(10.5),
            size: 7.2,
            font: fonts.bodyBold,
            color: mutedRgb,
          });
        }
      });

      return lineY - s(16);
    }

    default:
      return assertNever(block);
  }
}

/* -------------------------------------------------------------------------- */
/*  SectionCard Vector Container Renderer                                     */
/* -------------------------------------------------------------------------- */
