import { BLOCK_METRICS_PT, DOCUMENT_LAYOUT } from '../../layout/documentLayout';

export const PRINT_HTML_STYLES = `
    @page {
      size: 8.5in 11in;
      margin: 0;
    }
    *, *::before, *::after {
      box-sizing: border-box;
    }
    html, body {
      margin: 0;
      padding: 0;
      -webkit-print-color-adjust: exact !important;
      print-color-adjust: exact !important;
      color-adjust: exact !important;
    }
    body {
      background: #dfe5ea;
      font-family: 'Inter', -apple-system, BlinkMacSystemFont, sans-serif;
      padding: 28px 16px 88px;
      color: #0f172a;
    }

    /* Sheet Container (exact US Letter 612pt x 792pt == 8.5in x 11in) */
    .ff-sheet {
      position: relative;
      width: ${DOCUMENT_LAYOUT.pageWidthPt}pt;
      min-height: ${DOCUMENT_LAYOUT.pageHeightPt}pt;
      margin: 0 auto 28px;
      background: var(--page-bg);
      color: var(--primary-text);
      font-family: var(--font-body);
      box-shadow: 0 18px 46px rgba(15, 23, 42, 0.16);
      display: flex;
      flex-direction: column;
      overflow: hidden;
      page-break-after: always;
      break-after: page;
    }
    .ff-sheet:last-of-type {
      page-break-after: auto;
      break-after: auto;
    }

    /* Corner Diagonal Ribbons (points, anchored top-right; same geometry as the PDF) */
    .ff-corner-ribbon-top {
      position: absolute;
      top: 0;
      right: 0;
      width: 168pt;
      height: 89pt;
      pointer-events: none;
      z-index: 2;
    }

    /* Optional Diagonal Watermark / Stamp */
    .ff-watermark {
      position: absolute;
      inset: 0;
      display: flex;
      align-items: center;
      justify-content: center;
      pointer-events: none;
      user-select: none;
      z-index: 1;
      overflow: hidden;
    }
    .ff-watermark span {
      font-family: var(--font-heading);
      font-size: 68pt;
      font-weight: 800;
      letter-spacing: 0.16em;
      text-transform: uppercase;
      color: var(--primary-text);
      opacity: 0.06;
      transform: rotate(-34deg);
      white-space: nowrap;
    }
    .ff-sheet.is-dark .ff-watermark span {
      opacity: 0.08;
    }
    .ff-req {
      color: var(--accent);
      font-weight: 700;
    }

    /* Header & footer chrome: absolutely positioned primitives in points, generated
       from the same layout spec the Canvas and PDF draw (src/lib/layout/chromeLayout.ts). */
    .ff-chrome {
      position: relative;
      z-index: 3;
      flex-shrink: 0;
      box-sizing: border-box;
      width: 100%;
    }
    .ff-chrome-header {
      overflow: hidden;
    }
    .ff-chrome-footer {
      z-index: 2;
      margin-top: auto;
    }
    .ff-cn {
      position: absolute;
      display: block;
    }
    .ff-ct {
      position: absolute;
      display: block;
      margin: 0;
      white-space: pre;
      overflow: hidden;
      text-overflow: ellipsis;
    }

    /* Body & 12-Column Grid (exact pt parity with PDF) */
    .ff-body {
      flex: 1;
      padding: ${DOCUMENT_LAYOUT.bodyTopGapPt}pt ${DOCUMENT_LAYOUT.marginXPt}pt 10pt;
      display: flex;
      flex-direction: column;
      gap: ${DOCUMENT_LAYOUT.rowGapPt}pt;
      position: relative;
      z-index: 2;
    }
    .ff-grid-row {
      display: grid;
      grid-template-columns: repeat(12, minmax(0, 1fr));
      gap: ${DOCUMENT_LAYOUT.colGapPt}pt;
      align-items: stretch;
    }
    .ff-grid-row.is-align-top {
      align-items: start;
    }
    .ff-grid-row.is-keep-together {
      break-inside: avoid;
      page-break-inside: avoid;
    }
    .ff-grid-col {
      display: flex;
      flex-direction: column;
      gap: ${DOCUMENT_LAYOUT.cardGapPt}pt;
      min-width: 0;
    }
    .ff-grid-row:not(.is-align-top) > .ff-grid-col > .ff-card:only-child:not(.is-frameless) {
      flex: 1;
    }
    .ff-body.is-v-distribute {
      justify-content: space-between;
    }
    .ff-body.is-v-center {
      justify-content: center;
    }
    .ff-body.is-v-stretch > .ff-grid-row {
      flex: 1;
    }

    /* Section Cards */
    .ff-card {
      border-radius: var(--block-radius, 5px);
      overflow: hidden;
      display: flex;
      flex-direction: column;
    }
    .ff-card.is-header_bar_card,
    .ff-card.is-strip_bar {
      background: var(--card-bg);
      border: 1px solid var(--border);
    }
    .ff-card.is-tinted_callout {
      background: var(--card-bg);
      border: 1px solid var(--accent);
    }
    .ff-card.is-frameless {
      background: transparent;
      border: none;
    }
    .ff-card-head {
      font-family: var(--font-heading);
      font-weight: 700;
      font-size: 8pt;
      letter-spacing: 0.06em;
      text-transform: uppercase;
    }
    .ff-card-head.is-header_bar_card {
      background: var(--card-header-bg);
      color: var(--card-header-text);
      min-height: ${BLOCK_METRICS_PT.cardHeaderHeightPt}pt;
      padding: 5pt ${DOCUMENT_LAYOUT.cardPadXPt}pt;
      border-bottom: 1.5pt solid var(--accent);
      display: flex;
      align-items: center;
    }
    .ff-card-head.is-strip_bar {
      background: var(--accent);
      color: #0f161b;
      min-height: ${BLOCK_METRICS_PT.stripBarHeaderHeightPt}pt;
      padding: 3.5pt ${DOCUMENT_LAYOUT.cardPadXPt}pt;
      display: flex;
      align-items: center;
    }
    .ff-card-head.is-tinted_callout {
      color: var(--primary-text);
      min-height: ${BLOCK_METRICS_PT.cardHeaderHeightPt}pt;
      padding: 5pt ${DOCUMENT_LAYOUT.cardPadXPt}pt 3pt;
      border-bottom: 0.75pt solid var(--accent);
      display: flex;
      align-items: center;
    }
    .ff-card-head.is-frameless {
      color: var(--primary-text);
      min-height: ${BLOCK_METRICS_PT.framelessHeaderHeightPt}pt;
      padding: 2pt 0 3pt;
    }
    .ff-card-body {
      padding: ${DOCUMENT_LAYOUT.cardPadYPt}pt ${DOCUMENT_LAYOUT.cardPadXPt}pt;
      display: flex;
      flex-direction: column;
      gap: ${DOCUMENT_LAYOUT.blockGapPt}pt;
    }
    .ff-card.is-frameless .ff-card-body {
      padding: 2pt 0;
    }

    /* Inputs */
    .ff-field-grid {
      display: grid;
      gap: ${BLOCK_METRICS_PT.fieldGridGapYPt}pt ${BLOCK_METRICS_PT.fieldGridGapXPt}pt;
    }
    .ff-field-grid.cols-1 { grid-template-columns: 1fr; }
    .ff-field-grid.cols-2 { grid-template-columns: repeat(2, minmax(0, 1fr)); }
    .ff-field-grid.cols-4 { grid-template-columns: repeat(4, minmax(0, 1fr)); }
    .ff-field-stack {
      display: flex;
      flex-direction: column;
      gap: ${BLOCK_METRICS_PT.fieldLabelGapPt}pt;
      min-width: 0;
    }
    .ff-field-stack > span {
      font-size: 6.6pt;
      line-height: 1.15;
      font-weight: 700;
      text-transform: uppercase;
      letter-spacing: 0.04em;
      color: var(--muted-text);
    }
    .ff-field-inline {
      display: flex;
      align-items: center;
      gap: 5pt;
      min-width: 0;
    }
    .ff-field-inline > span {
      font-size: 7.5pt;
      font-weight: 700;
      color: var(--muted-text);
      white-space: nowrap;
    }
    .ff-input {
      width: 100%;
      height: ${BLOCK_METRICS_PT.inputHeightPt}pt;
      font-family: var(--font-body);
      font-size: 8.2pt;
      color: var(--primary-text);
      padding: 0 5pt;
      outline: none;
    }
    .ff-input.is-shaded {
      background: var(--input-fill);
      border: 1px solid var(--border);
      border-radius: var(--input-radius, 3px);
    }
    .ff-input.is-bordered {
      background: var(--page-bg);
      border: 1px solid var(--border);
      border-radius: var(--input-radius, 2px);
    }
    .ff-input.is-underline {
      background: transparent;
      border: none;
      border-bottom: 1px solid var(--border);
      border-radius: 0;
      padding: 0 2px;
    }
    .ff-input.is-accent-left {
      background: var(--input-fill);
      border: 1px solid var(--border);
      border-left: 2.5pt solid var(--accent);
      border-radius: var(--input-radius, 3px);
    }
    .ff-input:focus {
      border-color: var(--accent);
    }

    /* Checkboxes */
    .ff-cb-prompt {
      margin: 0 0 5px;
      font-size: 7.6pt;
      font-weight: 700;
      color: var(--primary-text);
    }
    .ff-cb-group {
      display: grid;
      gap: 5px 10px;
    }
    .ff-cb-group.layout-inline {
      display: flex;
      flex-wrap: wrap;
      gap: 6px 14px;
    }
    .ff-cb-group.layout-grid_2 { grid-template-columns: repeat(2, minmax(0, 1fr)); }
    .ff-cb-group.layout-grid_4 { grid-template-columns: repeat(4, minmax(0, 1fr)); }
    .ff-cb-group.layout-vertical { grid-template-columns: 1fr; }
    .ff-cb-item {
      display: flex;
      align-items: center;
      gap: 5px;
      font-size: 7.6pt;
      color: var(--primary-text);
      cursor: pointer;
    }
    .ff-checkbox {
      width: ${BLOCK_METRICS_PT.checkboxSizePt}pt;
      height: ${BLOCK_METRICS_PT.checkboxSizePt}pt;
      margin: 0;
      accent-color: var(--accent);
      flex-shrink: 0;
      cursor: pointer;
    }
    .ff-cb-fill {
      width: 82px;
      height: 17px;
      font-size: 7.4pt;
      flex: 1;
      min-width: 56px;
    }

    /* Matrix Checklist */
    .ff-matrix {
      width: 100%;
      border-collapse: collapse;
      font-size: 7.6pt;
    }
    .ff-matrix th {
      padding: 4.5px 6px;
      background: var(--input-fill);
      border-bottom: 1px solid var(--border);
      font-size: 6.7pt;
      font-weight: 700;
      text-transform: uppercase;
      letter-spacing: 0.04em;
      color: var(--muted-text);
    }
    .ff-matrix td {
      padding: 4.5px 6px;
      border-bottom: 1px solid var(--border);
      color: var(--primary-text);
    }
    .ff-matrix .is-left { text-align: left; }
    .ff-matrix .is-center { text-align: center; width: 42px; }

    /* Fillable Table */
    .ff-table {
      width: 100%;
      border-collapse: collapse;
      font-size: 7.8pt;
      table-layout: fixed;
    }
    .ff-table th {
      background: var(--card-header-bg);
      color: var(--card-header-text);
      font-family: var(--font-heading);
      font-size: 6.8pt;
      font-weight: 700;
      text-transform: uppercase;
      letter-spacing: 0.04em;
      height: ${BLOCK_METRICS_PT.tableHeaderHeightPt}pt;
      padding: 3pt 5pt;
      border: 0.6pt solid var(--border);
    }
    .ff-sheet.is-dark {
      color-scheme: dark;
    }
    .ff-sheet.is-dark .ff-card {
      box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.06);
    }
    .ff-sheet.is-dark .ff-input.is-underline {
      border-bottom-color: color-mix(in srgb, var(--primary-text) 36%, var(--border));
    }
    .ff-sheet.is-dark .ff-input:focus,
    .ff-sheet.is-dark .ff-notes:focus,
    .ff-sheet.is-dark .ff-sig-input:focus {
      border-color: var(--accent);
      box-shadow: 0 0 0 1px color-mix(in srgb, var(--accent) 45%, transparent);
    }
    .ff-sheet.is-dark input::placeholder,
    .ff-sheet.is-dark textarea::placeholder {
      color: var(--muted-text);
      opacity: 0.72;
    }
    .ff-sheet.is-dark input[type="checkbox"] {
      accent-color: var(--accent);
    }
    .ff-sheet.is-dark .ff-table th {
      background: var(--input-fill);
      color: var(--accent);
    }
    .ff-table td {
      border: 0.5pt solid var(--border);
      padding: 1.5pt 4pt;
      height: ${BLOCK_METRICS_PT.tableRowHeightPt}pt;
      background: var(--page-bg);
    }
    .ff-table tbody tr:nth-child(even) td {
      background: var(--card-bg);
    }
    .ff-sheet.is-table-unstriped .ff-table tbody tr:nth-child(even) td {
      background: var(--page-bg);
    }
    .ff-sheet.is-grid-horizontal .ff-table th,
    .ff-sheet.is-grid-horizontal .ff-table td {
      border-left: none;
      border-right: none;
    }
    .ff-sheet.is-grid-minimal .ff-table th {
      border: none;
      border-bottom: 1pt solid var(--accent);
    }
    .ff-sheet.is-grid-minimal .ff-table td {
      border: none;
      border-bottom: 0.45pt solid var(--border);
    }

    /* Typography, Border, Elevation & Page Decoration Modifiers */
    .ff-sheet.is-scale-compact .ff-body {
      font-size: 92%;
    }
    .ff-sheet.is-scale-compact .ff-card-head { font-size: 7.4pt; }
    .ff-sheet.is-scale-compact .ff-input { font-size: 7.6pt; }
    .ff-sheet.is-scale-large .ff-body {
      font-size: 110%;
    }
    .ff-sheet.is-scale-large .ff-card-head { font-size: 8.8pt; }
    .ff-sheet.is-scale-large .ff-input { font-size: 9pt; }
    .ff-sheet.is-heading-title .ff-card-head {
      text-transform: none;
      letter-spacing: 0.01em;
    }
    .ff-sheet.is-label-uppercase_muted .ff-field-stack > span,
    .ff-sheet.is-label-uppercase_muted .ff-field-inline > span {
      font-weight: 600;
      text-transform: uppercase;
      letter-spacing: 0.07em;
      color: var(--muted-text);
    }
    .ff-sheet.is-label-clean .ff-field-stack > span,
    .ff-sheet.is-label-clean .ff-field-inline > span {
      font-weight: 500;
      text-transform: none;
      letter-spacing: 0;
      color: var(--primary-text);
    }
    .ff-sheet.is-border-none .ff-card.is-header_bar_card,
    .ff-sheet.is-border-none .ff-card.is-strip_bar,
    .ff-sheet.is-border-none .ff-card.is-tinted_callout {
      border-width: 0;
    }
    .ff-sheet.is-border-hairline .ff-card.is-header_bar_card,
    .ff-sheet.is-border-hairline .ff-card.is-strip_bar,
    .ff-sheet.is-border-hairline .ff-card.is-tinted_callout {
      border-width: 0.5pt;
    }
    .ff-sheet.is-border-bold .ff-card.is-header_bar_card,
    .ff-sheet.is-border-bold .ff-card.is-strip_bar,
    .ff-sheet.is-border-bold .ff-card.is-tinted_callout {
      border-width: 1.5pt;
    }
    .ff-sheet.is-elev-subtle .ff-card:not(.is-frameless) {
      box-shadow: 0 3px 10px rgba(15, 23, 42, 0.08);
    }
    .ff-sheet.is-elev-left_accent .ff-card:not(.is-frameless) {
      border-left: 3pt solid var(--accent);
    }
    .ff-top-strip {
      position: absolute;
      top: 0;
      left: 0;
      right: 0;
      height: 5pt;
      background: var(--accent);
      z-index: 4;
      pointer-events: none;
    }
    .ff-left-spine {
      position: absolute;
      top: 0;
      bottom: 0;
      left: 0;
      width: 5pt;
      background: var(--accent);
      z-index: 4;
      pointer-events: none;
    }
    .ff-page-frame {
      position: absolute;
      inset: 12pt;
      border: 1.2pt solid var(--accent);
      outline: 0.5pt solid var(--border);
      outline-offset: -3.5pt;
      pointer-events: none;
      z-index: 4;
    }
    .ff-corner-brackets {
      position: absolute;
      inset: 12pt;
      pointer-events: none;
      z-index: 4;
    }
    .ff-corner-brackets span {
      position: absolute;
      width: 14pt;
      height: 14pt;
      border-color: var(--accent);
      border-style: solid;
      border-width: 0;
    }
    .ff-corner-brackets span:nth-child(1) { top: 0; left: 0; border-top-width: 1.6pt; border-left-width: 1.6pt; }
    .ff-corner-brackets span:nth-child(2) { top: 0; right: 0; border-top-width: 1.6pt; border-right-width: 1.6pt; }
    .ff-corner-brackets span:nth-child(3) { bottom: 0; left: 0; border-bottom-width: 1.6pt; border-left-width: 1.6pt; }
    .ff-corner-brackets span:nth-child(4) { bottom: 0; right: 0; border-bottom-width: 1.6pt; border-right-width: 1.6pt; }
    .ff-prefilled {
      display: block;
      padding: 2px 3px;
      font-weight: 600;
      font-size: 7.5pt;
      color: var(--primary-text);
    }
    .ff-table-input {
      width: 100%;
      height: 19px;
      border: none;
      background: transparent;
      color: var(--primary-text);
      font-family: var(--font-body);
      font-size: 7.8pt;
      padding: 0 3px;
      outline: none;
      font-variant-numeric: tabular-nums;
    }
    .ff-table-input:focus {
      background: var(--input-fill);
    }

    /* Totals Stack */
    .ff-totals {
      display: flex;
      flex-direction: column;
      gap: 5px;
    }
    .ff-total-row {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 10px;
      font-size: 7.8pt;
      font-weight: 600;
      color: var(--muted-text);
    }
    .ff-total-row.is-highlight {
      padding: 4px 7px;
      background: var(--input-fill);
      border: 1px solid var(--accent);
      border-radius: var(--input-radius, 3px);
      color: var(--primary-text);
      font-family: var(--font-heading);
      font-weight: 800;
      font-size: 8.3pt;
    }
    .ff-total-input {
      width: 118pt;
      height: ${BLOCK_METRICS_PT.totalsInputHeightPt}pt;
      text-align: right;
      font-variant-numeric: tabular-nums;
      font-family: var(--font-body);
      font-size: 8pt;
      font-weight: 600;
      color: var(--primary-text);
      background: var(--input-fill);
      border: 0.65pt solid var(--border);
      border-radius: var(--input-radius, 3px);
      padding: 0 5pt;
      outline: none;
    }
    .ff-total-row.is-highlight .ff-total-input {
      border-color: var(--accent);
      font-weight: 800;
    }

    /* Ruled Notes */
    .ff-notes {
      width: 100%;
      background: var(--input-fill);
      border: 0.65pt solid var(--border);
      border-radius: var(--input-radius, 3px);
      color: var(--primary-text);
      font-family: var(--font-body);
      font-size: 8.2pt;
      line-height: ${BLOCK_METRICS_PT.notesLineHeightPt}pt;
      padding: 3pt 6pt;
      resize: none;
      outline: none;
    }
    .ff-notes.is-lined {
      background-image: repeating-linear-gradient(
        transparent,
        transparent ${BLOCK_METRICS_PT.notesLineHeightPt - 0.6}pt,
        var(--border) ${BLOCK_METRICS_PT.notesLineHeightPt}pt
      );
      background-position: 0 3pt;
    }

    /* Numbered Clauses */
    .ff-clauses {
      display: flex;
      flex-direction: column;
      gap: 7px;
    }
    .ff-clauses-intro {
      margin: 0;
      font-size: 7.8pt;
      font-weight: 600;
      line-height: 1.45;
      color: var(--primary-text);
    }
    .ff-clause-item {
      display: flex;
      align-items: flex-start;
      gap: 7px;
    }
    .ff-clause-cb {
      margin-top: 2px;
    }
    .ff-badge {
      flex-shrink: 0;
      font-family: var(--font-heading);
      font-weight: 700;
      font-size: 7.4pt;
    }
    .ff-badge.is-circle {
      width: 17px;
      height: 17px;
      border-radius: 999px;
      background: var(--card-header-bg);
      color: var(--card-header-text);
      display: inline-flex;
      align-items: center;
      justify-content: center;
    }
    .ff-badge.is-plain_number {
      color: var(--accent);
    }
    .ff-clause-title {
      font-family: var(--font-heading);
      font-weight: 700;
      font-size: 8pt;
      color: var(--primary-text);
    }
    .ff-clause-body {
      font-size: 7.4pt;
      color: var(--muted-text);
      line-height: 1.42;
      margin-top: 1.5px;
    }

    /* Signatures */
    .ff-sigs {
      display: grid;
      gap: 18px;
      padding-top: 4px;
    }
    .ff-sig-pair {
      display: flex;
      align-items: flex-start;
      gap: 10px;
      min-width: 0;
    }
    .ff-sig-field {
      flex: 1;
      min-width: 0;
      display: flex;
      flex-direction: column;
      gap: 3px;
      font-size: 7.3pt;
      line-height: 1.25;
      font-weight: 600;
      color: var(--muted-text);
    }
    .ff-sig-date {
      width: 88px;
      flex-shrink: 0;
      display: flex;
      flex-direction: column;
      gap: 3px;
      font-size: 7.3pt;
      line-height: 1.25;
      font-weight: 600;
      color: var(--muted-text);
    }
    .ff-sig-input {
      width: 100%;
      height: ${BLOCK_METRICS_PT.signatureFieldHeightPt}pt;
      border: none;
      border-bottom: 0.85pt solid var(--primary-text);
      background: transparent;
      color: var(--primary-text);
      font-family: var(--font-body);
      font-size: 9pt;
      padding: 0 2pt;
      outline: none;
    }
    .ff-sig-input.is-date {
      text-align: center;
      font-size: 8pt;
    }

    .ff-bottom-bar {
      position: absolute;
      left: 0;
      right: 0;
      bottom: 0;
      height: 5pt;
      background: linear-gradient(90deg, var(--card-header-bg) 0%, var(--card-header-bg) 74%, var(--accent) 74%, var(--accent) 100%);
      pointer-events: none;
      z-index: 4;
    }

    /* Floating Print / Save PDF Toolbar (hidden in @media print) */
    .ff-floating-bar {
      position: fixed;
      right: 24px;
      bottom: 24px;
      z-index: 999;
      display: flex;
      align-items: center;
      gap: 8px;
      padding: 8px 10px;
      background: #0f172a;
      color: #ffffff;
      border-radius: 10px;
      box-shadow: 0 14px 36px rgba(15, 23, 42, 0.35);
      border: 1px solid rgba(255, 255, 255, 0.12);
    }
    .ff-floating-meta {
      padding: 0 8px;
      font-size: 12px;
      color: #cbd5e1;
      white-space: nowrap;
    }
    .ff-floating-meta strong {
      color: #ffffff;
    }
    .ff-btn-secondary {
      height: 34px;
      padding: 0 12px;
      border-radius: 7px;
      border: 1px solid rgba(255, 255, 255, 0.18);
      background: transparent;
      color: #e2e8f0;
      font-size: 12px;
      font-weight: 600;
      cursor: pointer;
    }
    .ff-btn-secondary:hover {
      background: rgba(255, 255, 255, 0.08);
    }
    .ff-btn-primary {
      height: 34px;
      padding: 0 15px;
      border-radius: 7px;
      border: none;
      background: #f2a922;
      color: #0f172a;
      font-size: 12px;
      font-weight: 700;
      cursor: pointer;
    }
    .ff-btn-primary:hover {
      filter: brightness(1.06);
    }

    @media print {
      body {
        background: transparent !important;
        padding: 0 !important;
      }
      .ff-floating-bar {
        display: none !important;
      }
      .ff-sheet {
        margin: 0 !important;
        box-shadow: none !important;
      }
    }
`;

export const PRINT_HTML_SCRIPT = `
    (function () {
      function parseNum(val) {
        if (!val) return NaN;
        var cleaned = String(val).replace(/[^0-9.-]/g, '');
        if (!cleaned || cleaned === '-' || cleaned === '.') return NaN;
        return parseFloat(cleaned);
      }

      function formatCurrency(num) {
        if (!isFinite(num)) return '';
        return '$' + num.toLocaleString('en-US', {
          minimumFractionDigits: 2,
          maximumFractionDigits: 2
        });
      }

      function recalcSheet(sheet) {
        var tables = sheet.querySelectorAll('table[data-ff-table="1"]');
        var lineSum = 0;
        var hasAnyLineValue = false;

        tables.forEach(function (table) {
          var rows = table.querySelectorAll('tbody tr');
          rows.forEach(function (tr) {
            var qtyEl = tr.querySelector('input[data-ff-role="qty"]');
            var rateEl = tr.querySelector('input[data-ff-role="rate"]');
            var amtEl = tr.querySelector('input[data-ff-role="amount"]');

            if (qtyEl && rateEl && amtEl) {
              var q = parseNum(qtyEl.value);
              var r = parseNum(rateEl.value);
              if (!isNaN(q) && !isNaN(r)) {
                var lineVal = q * r;
                amtEl.value = formatCurrency(lineVal);
                amtEl.dataset.ffAuto = '1';
                lineSum += lineVal;
                hasAnyLineValue = true;
                return;
              } else if (amtEl.dataset.ffAuto === '1') {
                amtEl.value = '';
                delete amtEl.dataset.ffAuto;
              }
            }

            if (amtEl) {
              var manualAmt = parseNum(amtEl.value);
              if (!isNaN(manualAmt)) {
                lineSum += manualAmt;
                hasAnyLineValue = true;
              }
            }
          });
        });

        var totalsStacks = sheet.querySelectorAll('[data-ff-totals="1"]');
        totalsStacks.forEach(function (stack) {
          var subEl = stack.querySelector('input[data-ff-total-role="subtotal"]');
          var taxEl = stack.querySelector('input[data-ff-total-role="tax"]');
          var discEl = stack.querySelector('input[data-ff-total-role="discount"]');
          var depEl = stack.querySelector('input[data-ff-total-role="deposit"]');
          var grandEl = stack.querySelector('input[data-ff-total-role="grand_total"]');

          if (subEl && hasAnyLineValue) {
            subEl.value = formatCurrency(lineSum);
          }

          var base = subEl ? parseNum(subEl.value) : (hasAnyLineValue ? lineSum : NaN);
          if (isNaN(base)) return;

          var taxAmt = 0;
          if (taxEl && taxEl.value.trim()) {
            var rawTax = taxEl.value.trim();
            var tVal = parseNum(rawTax);
            if (!isNaN(tVal)) {
              taxAmt = rawTax.indexOf('%') !== -1 ? base * (tVal / 100) : tVal;
            }
          }

          var discAmt = discEl ? (parseNum(discEl.value) || 0) : 0;
          var depAmt = depEl ? (parseNum(depEl.value) || 0) : 0;

          if (grandEl) {
            var finalTotal = base + taxAmt - discAmt - depAmt;
            grandEl.value = formatCurrency(finalTotal);
          }
        });
      }

      document.querySelectorAll('.ff-sheet').forEach(function (sheet) {
        sheet.addEventListener('input', function (evt) {
          var target = evt.target;
          if (!target || target.tagName !== 'INPUT') return;
          if (target.dataset.ffRole === 'amount') {
            delete target.dataset.ffAuto;
          }
          if (
            target.dataset.ffRole ||
            (target.dataset.ffTotalRole && target.dataset.ffTotalRole !== 'grand_total')
          ) {
            recalcSheet(sheet);
          }
        });
      });

      var clearBtn = document.getElementById('ffClearBtn');
      if (clearBtn) {
        clearBtn.addEventListener('click', function () {
          document.querySelectorAll('input, textarea').forEach(function (el) {
            if (el.type === 'file') return;
            if (el.type === 'checkbox') {
              el.checked = false;
            } else {
              el.value = '';
              delete el.dataset.ffAuto;
            }
          });
        });
      }

      var saveBtn = document.getElementById('ffSaveDataBtn');
      if (saveBtn) {
        saveBtn.addEventListener('click', function () {
          var values = {};
          var idx = 0;
          document.querySelectorAll('.ff-sheet input, .ff-sheet textarea').forEach(function (el) {
            var key = el.name || el.id || ('field_' + idx++);
            values[key] = el.type === 'checkbox' ? Boolean(el.checked) : el.value;
          });
          var payload = {
            title: document.title,
            savedAt: new Date().toISOString(),
            values: values
          };
          var blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
          var url = URL.createObjectURL(blob);
          var a = document.createElement('a');
          a.href = url;
          a.download = (document.title || 'form-data').toLowerCase().replace(/[^a-z0-9]+/g, '-') + '-data.json';
          document.body.appendChild(a);
          a.click();
          document.body.removeChild(a);
          URL.revokeObjectURL(url);
        });
      }

      var loadBtn = document.getElementById('ffLoadDataBtn');
      var loadInput = document.getElementById('ffLoadDataInput');
      if (loadBtn && loadInput) {
        loadBtn.addEventListener('click', function () {
          loadInput.click();
        });
        loadInput.addEventListener('change', function (evt) {
          var file = evt.target && evt.target.files && evt.target.files[0];
          if (!file) return;
          var reader = new FileReader();
          reader.onload = function () {
            try {
              var parsed = JSON.parse(String(reader.result || '{}'));
              var vals = parsed && parsed.values ? parsed.values : parsed;
              if (!vals || typeof vals !== 'object') return;
              var idx = 0;
              document.querySelectorAll('.ff-sheet input, .ff-sheet textarea').forEach(function (el) {
                var key = el.name || el.id || ('field_' + idx++);
                if (!(key in vals)) return;
                if (el.type === 'checkbox') {
                  el.checked = Boolean(vals[key]);
                } else {
                  el.value = String(vals[key] == null ? '' : vals[key]);
                }
              });
              document.querySelectorAll('.ff-sheet').forEach(recalcSheet);
            } catch (err) {
              alert('Could not load form data JSON.');
            }
          };
          reader.readAsText(file);
          loadInput.value = '';
        });
      }
    })();
`;
