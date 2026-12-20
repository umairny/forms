import { BLOCK_METRICS_PT, DOCUMENT_LAYOUT, HEADER_HEIGHT_PT } from '../../layout/documentLayout';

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

    /* Corner Diagonal Ribbons */
    .ff-corner-ribbon-top {
      position: absolute;
      top: 0;
      right: 0;
      width: 180px;
      height: 96px;
      pointer-events: none;
      z-index: 2;
    }

    /* Logo Helpers */
    .ff-logo-img {
      width: 44px;
      height: 44px;
      object-fit: contain;
      flex-shrink: 0;
      display: block;
    }
    .ff-logo-fallback {
      width: 40px;
      height: 40px;
      border-radius: 8px;
      border: 1.5px solid var(--accent);
      display: flex;
      align-items: center;
      justify-content: center;
      flex-shrink: 0;
    }

    /* Headers */
    .ff-header {
      position: relative;
      z-index: 3;
      flex-shrink: 0;
    }
    .ff-accent-rule {
      height: 3.5px;
      width: 100%;
      background: var(--accent);
    }
    .ff-brand-name {
      font-family: var(--font-heading);
      font-weight: 800;
      font-size: 13pt;
      letter-spacing: 0.04em;
      text-transform: uppercase;
      line-height: 1.1;
      color: var(--primary-text);
    }
    .ff-brand-name.is-on-dark {
      color: #ffffff;
    }
    .ff-brand-name.is-compact {
      color: var(--card-header-text);
      font-size: 10.5pt;
    }
    .ff-brand-tagline {
      font-size: 7.4pt;
      font-weight: 600;
      color: var(--accent);
      margin-top: 2px;
      letter-spacing: 0.03em;
    }
    .ff-page-title {
      margin: 0;
      font-family: var(--font-heading);
      font-weight: 800;
      font-size: 13.5pt;
      letter-spacing: 0.03em;
      text-transform: uppercase;
      line-height: 1.15;
      color: var(--primary-text);
    }
    .ff-page-title.is-on-dark {
      color: #ffffff;
    }
    .ff-page-title.is-compact {
      color: var(--card-header-text);
      font-size: 11.5pt;
    }
    .ff-page-title.is-centered {
      text-align: center;
      font-size: 15pt;
    }

    /* Header: Photo Hero Split */
    .ff-header-hero {
      position: relative;
      overflow: hidden;
      min-height: ${HEADER_HEIGHT_PT.photo_hero_split}pt;
    }
    .ff-hero-photo-layer {
      position: absolute;
      top: 0;
      right: 0;
      bottom: 3.5px;
      width: 64%;
      z-index: 1;
    }
    .ff-hero-content {
      position: relative;
      z-index: 2;
      padding: 16px 36px 13px;
    }
    .ff-hero-top {
      display: flex;
      align-items: center;
      gap: 11px;
    }
    .ff-hero-contact {
      margin-top: 6px;
      font-size: 7.1pt;
      color: rgba(255, 255, 255, 0.78);
    }
    .ff-hero-title-row {
      margin-top: 10px;
      display: flex;
      align-items: baseline;
      justify-content: space-between;
      gap: 12px;
    }
    .ff-hero-subtitle {
      font-size: 7.6pt;
      font-weight: 600;
      color: var(--accent);
      text-align: right;
    }

    /* Header: Dark Emblem Hero */
    .ff-header-emblem {
      position: relative;
      overflow: hidden;
      min-height: ${HEADER_HEIGHT_PT.dark_emblem_hero}pt;
      padding-bottom: 10pt;
      border-bottom: 1.5pt solid var(--accent);
    }
    .ff-emblem-top-rule {
      height: 3px;
      background: var(--accent);
    }
    .ff-emblem-glow {
      position: absolute;
      inset: 0;
      background: radial-gradient(circle at 50% 24%, color-mix(in srgb, var(--accent) 22%, transparent), transparent 62%);
      pointer-events: none;
    }
    .ff-emblem-inner {
      position: relative;
      z-index: 2;
      display: flex;
      flex-direction: column;
      align-items: center;
      padding: 10px 36px 0;
      gap: 4px;
    }
    .ff-emblem-inner .ff-logo-img {
      height: 28px;
      width: auto;
      max-width: 110px;
    }
    .ff-emblem-inner .ff-logo-fallback {
      width: 28px;
      height: 28px;
    }
    .ff-emblem-company {
      font-size: 7.2pt;
      font-weight: 700;
      letter-spacing: 0.14em;
      text-transform: uppercase;
      color: var(--accent);
    }
    .ff-emblem-sub {
      font-size: 7.5pt;
      color: rgba(255, 255, 255, 0.76);
    }

    /* Header: Logo Split */
    .ff-header-split {
      display: flex;
      align-items: center;
      gap: 14pt;
      min-height: ${HEADER_HEIGHT_PT.logo_split_header}pt;
      padding: 12pt ${DOCUMENT_LAYOUT.marginXPt}pt 10pt;
      border-bottom: 0.8pt solid var(--border);
    }
    .ff-split-brand {
      display: flex;
      align-items: center;
      gap: 11px;
      width: 44%;
      flex-shrink: 0;
    }
    .ff-split-contact {
      margin-top: 3px;
      font-size: 6.7pt;
      color: var(--muted-text);
      line-height: 1.3;
    }
    .ff-split-divider {
      width: 2.5px;
      height: 44px;
      background: var(--accent);
      flex-shrink: 0;
    }
    .ff-split-title-wrap {
      flex: 1;
      padding-right: 76px;
    }
    .ff-split-subtitle {
      margin-top: 3px;
      font-size: 8pt;
      color: var(--muted-text);
    }

    /* Header: Compact Banner */
    .ff-header-compact {
      background: var(--card-header-bg);
      color: var(--card-header-text);
    }
    .ff-header-compact > div:not(.ff-accent-rule) {
      display: flex;
    }
    .ff-header-compact {
      display: grid;
      grid-template-columns: 1fr auto;
      align-items: center;
      min-height: ${HEADER_HEIGHT_PT.compact_banner}pt;
      padding: 10pt ${DOCUMENT_LAYOUT.marginXPt}pt 9pt;
      gap: 12pt;
      border-bottom: 2.5pt solid var(--accent);
    }
    .ff-header-compact .ff-accent-rule {
      display: none;
    }
    .ff-compact-left {
      display: flex;
      align-items: center;
      gap: 10px;
    }
    .ff-compact-left .ff-logo-img,
    .ff-compact-left .ff-logo-fallback {
      width: 32px;
      height: 32px;
    }
    .ff-compact-right {
      flex-direction: column;
      align-items: flex-end;
      text-align: right;
    }
    .ff-compact-sub {
      font-size: 7.2pt;
      opacity: 0.8;
      margin-top: 2px;
    }

    /* Header: Ribbon Title Bar */
    .ff-header-ribbon {
      display: flex;
      align-items: stretch;
      min-height: ${HEADER_HEIGHT_PT.ribbon_title_bar}pt;
      border-bottom: 0.75pt solid var(--border);
    }
    .ff-ribbon-left {
      background: var(--card-header-bg);
      color: var(--card-header-text);
      padding: 12px 26px 12px 36px;
      display: flex;
      align-items: center;
      gap: 10px;
      width: 68%;
      clip-path: polygon(0 0, 100% 0, 94% 100%, 0 100%);
    }
    .ff-ribbon-left .ff-logo-img,
    .ff-ribbon-left .ff-logo-fallback {
      width: 30px;
      height: 30px;
    }
    .ff-ribbon-slant {
      width: 14px;
      margin-left: -18px;
      background: var(--accent);
      transform: skewX(-24deg);
    }
    .ff-ribbon-right {
      flex: 1;
      padding: 12px 36px 12px 12px;
      display: flex;
      flex-direction: column;
      justify-content: center;
      align-items: flex-end;
      text-align: right;
    }
    .ff-ribbon-company {
      font-family: var(--font-heading);
      font-weight: 700;
      font-size: 8.5pt;
      color: var(--primary-text);
    }
    .ff-ribbon-contact {
      font-size: 6.9pt;
      color: var(--muted-text);
      margin-top: 2px;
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
    .ff-grid-col {
      display: flex;
      flex-direction: column;
      gap: ${DOCUMENT_LAYOUT.cardGapPt}pt;
      min-width: 0;
    }
    .ff-grid-col > .ff-card:only-child:not(.is-frameless) {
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

    /* Footer */
    .ff-footer {
      position: relative;
      z-index: 2;
      margin-top: auto;
      padding: 7pt ${DOCUMENT_LAYOUT.marginXPt}pt 10pt;
      border-top: 0.6pt solid var(--border);
      display: flex;
      align-items: center;
      justify-content: space-between;
      font-size: 6.8pt;
      color: var(--muted-text);
    }
    .ff-page-num {
      font-weight: 700;
      color: var(--primary-text);
      font-variant-numeric: tabular-nums;
    }
    .ff-footer.is-wave::before {
      content: "";
      position: absolute;
      left: 0;
      bottom: 0;
      width: 146px;
      height: 9px;
      background: var(--accent);
      clip-path: polygon(0 0, 90% 0, 100% 100%, 0 100%);
    }
    .ff-footer.is-wave::after {
      content: "";
      position: absolute;
      right: 0;
      bottom: 0;
      width: 184px;
      height: 10px;
      background: var(--card-header-bg);
      clip-path: polygon(10% 0, 100% 0, 100% 100%, 0 100%);
    }
    .ff-bottom-bar {
      position: absolute;
      left: 0;
      right: 0;
      bottom: 0;
      height: 5px;
      background: linear-gradient(90deg, var(--card-header-bg) 0%, var(--card-header-bg) 74%, var(--accent) 74%, var(--accent) 100%);
      pointer-events: none;
      z-index: 4;
    }
    .ff-footer.is-motif::before {
      content: "";
      position: absolute;
      top: -4px;
      left: 50%;
      width: 7px;
      height: 7px;
      background: var(--accent);
      transform: translateX(-50%) rotate(45deg);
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
            if (el.type === 'checkbox') {
              el.checked = false;
            } else {
              el.value = '';
              delete el.dataset.ffAuto;
            }
          });
        });
      }
    })();
`;
