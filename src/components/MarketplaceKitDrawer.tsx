import { useRef, useState } from 'react';
import { useFocusTrap } from '../lib/useFocusTrap';
import {
  Check,
  Copy,
  FileDown,
  FileText,
  ShoppingBag,
  Tag,
  X,
} from 'lucide-react';
import type { FormPack, MarketplaceListingKit } from '../types/formPack';

interface MarketplaceKitDrawerProps {
  open: boolean;
  onClose: () => void;
  pack: FormPack;
  kit: MarketplaceListingKit;
}

function escHtml(raw: string): string {
  return raw
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function slugify(value: string): string {
  return (
    value
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-+|-+$/g, '') || 'delivery-sheet'
  );
}

/**
 * Generates a curated default Marketplace Listing Kit for built-in seed packs
 * so the drawer is immediately populated before running the AI generator.
 */
export function buildDefaultMarketplaceKit(
  pack: FormPack,
): MarketplaceListingKit {
  const nicheSlug = pack.industry.toLowerCase().replace(/[^a-z0-9 ]+/g, '').trim();
  const baseTags = [
    `${nicheSlug.split(' ').slice(0, 2).join(' ')} forms`.slice(0, 20),
    'fillable pdf forms',
    'service agreement',
    'work order pdf',
    'client intake form',
    'estimate quote pdf',
    'inspection checklist',
    'liability waiver',
    'business form pack',
    'printable pdf kit',
    'editable pdf bundle',
    'small biz templates',
    'digital form bundle',
  ];

  const uniqueTags: string[] = [];
  const seen = new Set<string>();
  for (const tag of baseTags) {
    const clean = tag.trim().slice(0, 20);
    if (clean && !seen.has(clean)) {
      seen.add(clean);
      uniqueTags.push(clean);
    }
  }

  const pageLines = pack.pages.map(
    (p, idx) => `Page ${idx + 1}: ${p.title} (US Letter 8.5×11")`,
  );

  return {
    industry: pack.industry,
    companyName: pack.theme.companyName,
    aesthetic:
      pack.theme.mode === 'dark' ? 'Dark Editorial Theme' : 'Branded Clean Theme',
    seoTitle: `${pack.industry} Operational Forms Bundle | ${pack.pages.length}-Page Fillable PDF Estimate, Work Order, Waiver & Checklist`.slice(
      0,
      140,
    ),
    tags: uniqueTags.slice(0, 13),
    description: `Elevate your ${pack.industry} operations with this complete ${pack.pages.length}-page branded form pack designed for instant digital filling and crisp US Letter printing.\n\nWHAT'S INCLUDED (${pack.pages.length} US Letter Pages):\n${pageLines.map((l) => `• ${l}`).join('\n')}\n\nDUAL-FORMAT DELIVERY:\n• Interactive Fillable PDF (AcroForm text inputs, checkboxes, tables & signature lines)\n• Standalone Print-Ready HTML with built-in automatic line-item & totals calculator\n\nPERFECT FOR:\n• Independent ${pack.industry.toLowerCase()} owners & crews who want executive client paperwork\n• Digital tablet intake on iPad/laptop or clean 8.5×11" clipboard printing\n\nCOMMERCIAL LICENSE:\nIncludes unlimited use for a single business. Reselling or redistributing blank template files is not permitted.`,
    buyerDeliverySheet: {
      headline: `Welcome! Your ${pack.name} Is Ready`,
      welcomeNote: `Thank you for your purchase. Inside your download you will find both the interactive Fillable PDF pack and the Print-Ready HTML version with live line-item totals calculation.`,
      includedFiles: pageLines,
      quickStartSteps: [
        'Download and save a master copy of your Fillable PDF and Print-Ready HTML files to a dedicated folder.',
        'Open the Fillable PDF in Adobe Acrobat Reader, Apple Preview, or Chrome to type directly into every field, table cell, and checkbox.',
        'For automatic quote math, open the Print-Ready HTML file in your browser, enter Qty & Rate values, and click "Print / Save PDF".',
      ],
      licenseSummary:
        'Single-business commercial license for unlimited client and internal operational use. Blank templates may not be resold, shared, or redistributed. Legal clauses are templates for convenience and do not constitute formal legal advice.',
      supportNote:
        'Questions about printing or customizing your forms? Send a message via your order page and we will respond within 1 business day.',
    },
  };
}

function downloadDeliverySheetHtml(pack: FormPack, kit: MarketplaceListingKit) {
  const { palette, headingFont, bodyFont, companyName, tagline } = pack.theme;
  const ds = kit.buyerDeliverySheet;

  const html = `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>${escHtml(companyName)} — Buyer Delivery Sheet</title>
  <link rel="preconnect" href="https://fonts.googleapis.com" />
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
  <link href="https://fonts.googleapis.com/css2?family=Cormorant+Garamond:wght@600;700&family=DM+Sans:wght@400;500;700&family=Inter:wght@400;500;600;700&family=Lato:wght@400;700&family=Montserrat:wght@600;700;800&family=Playfair+Display:wght@600;700&family=Plus+Jakarta+Sans:wght@600;700;800&display=swap" rel="stylesheet" />
  <style>
    @page { size: 8.5in 11in; margin: 0; }
    * { box-sizing: border-box; }
    html, body {
      margin: 0;
      padding: 0;
      -webkit-print-color-adjust: exact !important;
      print-color-adjust: exact !important;
    }
    body {
      background: #e2e8f0;
      padding: 28px 16px;
      font-family: '${escHtml(bodyFont)}', sans-serif;
    }
    .sheet {
      width: 8.5in;
      min-height: 11in;
      margin: 0 auto;
      background: ${escHtml(palette.pageBg)};
      color: ${escHtml(palette.primaryText)};
      box-shadow: 0 18px 44px rgba(15, 23, 42, 0.16);
      display: flex;
      flex-direction: column;
      overflow: hidden;
    }
    .banner {
      background: ${escHtml(palette.cardHeaderBg)};
      color: ${escHtml(palette.cardHeaderText)};
      padding: 36px 44px 30px;
      border-bottom: 4px solid ${escHtml(palette.accent)};
    }
    .eyebrow {
      font-size: 9pt;
      font-weight: 700;
      letter-spacing: 0.14em;
      text-transform: uppercase;
      color: ${escHtml(palette.accent)};
      margin-bottom: 8px;
    }
    h1 {
      margin: 0;
      font-family: '${escHtml(headingFont)}', sans-serif;
      font-size: 22pt;
      line-height: 1.2;
    }
    .welcome {
      margin: 12px 0 0;
      font-size: 10pt;
      line-height: 1.55;
      opacity: 0.9;
      max-width: 6.5in;
    }
    .content {
      padding: 30px 44px;
      display: flex;
      flex-direction: column;
      gap: 20px;
      flex: 1;
    }
    .card {
      background: ${escHtml(palette.cardBg)};
      border: 1px solid ${escHtml(palette.border)};
      border-radius: 6px;
      overflow: hidden;
    }
    .card-head {
      background: ${escHtml(palette.cardHeaderBg)};
      color: ${escHtml(palette.cardHeaderText)};
      padding: 9px 16px;
      font-family: '${escHtml(headingFont)}', sans-serif;
      font-size: 9.5pt;
      font-weight: 700;
      letter-spacing: 0.08em;
      text-transform: uppercase;
      border-bottom: 2px solid ${escHtml(palette.accent)};
    }
    .card-body {
      padding: 16px 18px;
      font-size: 9.5pt;
      line-height: 1.55;
    }
    ul, ol {
      margin: 0;
      padding-left: 20px;
      display: flex;
      flex-direction: column;
      gap: 7px;
    }
    .callout {
      border: 1px solid ${escHtml(palette.accent)};
      background: ${escHtml(palette.cardBg)};
      border-radius: 6px;
      padding: 16px 18px;
      font-size: 9pt;
      line-height: 1.55;
      color: ${escHtml(palette.mutedText)};
    }
    .callout strong {
      display: block;
      color: ${escHtml(palette.primaryText)};
      font-family: '${escHtml(headingFont)}', sans-serif;
      text-transform: uppercase;
      letter-spacing: 0.06em;
      margin-bottom: 5px;
      font-size: 8.5pt;
    }
    .footer {
      padding: 14px 44px 20px;
      border-top: 1px solid ${escHtml(palette.border)};
      display: flex;
      justify-content: space-between;
      font-size: 8.5pt;
      color: ${escHtml(palette.mutedText)};
    }
    .print-btn {
      position: fixed;
      right: 24px;
      bottom: 24px;
      height: 38px;
      padding: 0 18px;
      border-radius: 8px;
      border: none;
      background: #103254;
      color: #ffffff;
      font-weight: 700;
      font-size: 13px;
      cursor: pointer;
      box-shadow: 0 10px 28px rgba(15, 23, 42, 0.25);
    }
    @media print {
      body { background: transparent; padding: 0; }
      .sheet { box-shadow: none; margin: 0; }
      .print-btn { display: none !important; }
    }
  </style>
</head>
<body>
  <article class="sheet">
    <header class="banner">
      <div class="eyebrow">${escHtml(companyName)} &middot; Digital Delivery Sheet</div>
      <h1>${escHtml(ds.headline)}</h1>
      <p class="welcome">${escHtml(ds.welcomeNote)}</p>
    </header>
    <main class="content">
      <section class="card">
        <div class="card-head">Included In Your Download</div>
        <div class="card-body">
          <ul>
            ${ds.includedFiles.map((item) => `<li>${escHtml(item)}</li>`).join('')}
          </ul>
        </div>
      </section>
      <section class="card">
        <div class="card-head">Quick-Start Instructions</div>
        <div class="card-body">
          <ol>
            ${ds.quickStartSteps.map((step) => `<li>${escHtml(step)}</li>`).join('')}
          </ol>
        </div>
      </section>
      <section class="callout">
        <strong>Commercial License &amp; Legal Disclaimer</strong>
        ${escHtml(ds.licenseSummary)}
      </section>
      <section class="callout">
        <strong>Customer Support</strong>
        ${escHtml(ds.supportNote)}
      </section>
    </main>
    <footer class="footer">
      <span>${escHtml(companyName)} &nbsp;|&nbsp; ${escHtml(tagline)}</span>
      <span>US Letter 8.5&times;11&Prime; Delivery Guide</span>
    </footer>
  </article>
  <button type="button" class="print-btn" onclick="window.print()">Print / Save PDF</button>
</body>
</html>`;

  const blob = new Blob([html], { type: 'text/html;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `${slugify(pack.theme.companyName)}-buyer-delivery-sheet.html`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

export function MarketplaceKitDrawer({
  open,
  onClose,
  pack,
  kit,
}: MarketplaceKitDrawerProps) {
  const [activeTab, setActiveTab] = useState<'seo' | 'delivery'>('seo');
  const [copiedKey, setCopiedKey] = useState<string | null>(null);
  const drawerRef = useRef<HTMLElement>(null);
  useFocusTrap(drawerRef, open);

  if (!open) return null;

  const handleCopy = async (key: string, text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedKey(key);
      window.setTimeout(() => setCopiedKey(null), 1800);
    } catch {
      // Clipboard fallback skipped silently if blocked
    }
  };

  const fullDeliveryPlainText = [
    kit.buyerDeliverySheet.headline,
    '',
    kit.buyerDeliverySheet.welcomeNote,
    '',
    'INCLUDED FILES:',
    ...kit.buyerDeliverySheet.includedFiles.map((f) => `- ${f}`),
    '',
    'QUICK-START STEPS:',
    ...kit.buyerDeliverySheet.quickStartSteps.map((s, i) => `${i + 1}. ${s}`),
    '',
    'LICENSE & DISCLAIMER:',
    kit.buyerDeliverySheet.licenseSummary,
    '',
    'SUPPORT:',
    kit.buyerDeliverySheet.supportNote,
  ].join('\n');

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-slate-900/45 backdrop-blur-[1px]"
      role="dialog"
      aria-modal="true"
      aria-labelledby="marketplace-drawer-title"
    >
      {/* Backdrop click to close */}
      <button
        type="button"
        className="flex-1 cursor-default"
        onClick={onClose}
        aria-label="Close drawer backdrop"
      />

      {/* Slide-over Panel */}
      <aside
        ref={drawerRef}
        tabIndex={-1}
        className="w-full max-w-xl bg-white h-full border-l border-slate-200 shadow-2xl flex flex-col focus:outline-none"
      >
        {/* Drawer Header */}
        <div className="px-5 py-4 border-b border-slate-200 flex items-center justify-between gap-3 shrink-0">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="w-8 h-8 rounded-lg bg-slate-900 text-white flex items-center justify-center shrink-0">
              <ShoppingBag className="w-4 h-4" />
            </div>
            <div className="min-w-0">
              <h2
                id="marketplace-drawer-title"
                className="text-sm font-bold text-slate-900 truncate"
              >
                Marketplace Listing Kit
              </h2>
              <p className="text-xs text-slate-500 truncate">
                {kit.industry} · Ready for Etsy &amp; Gumroad
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition cursor-pointer"
            aria-label="Close Marketplace Kit drawer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Tab Bar */}
        <div className="px-5 pt-3 border-b border-slate-200 flex items-center gap-5 shrink-0">
          <button
            type="button"
            onClick={() => setActiveTab('seo')}
            className={`pb-2.5 text-xs font-semibold border-b-2 inline-flex items-center gap-1.5 transition cursor-pointer ${
              activeTab === 'seo'
                ? 'border-[#103254] text-[#103254]'
                : 'border-transparent text-slate-500 hover:text-slate-800'
            }`}
          >
            <Tag className="w-3.5 h-3.5" />
            Etsy &amp; Gumroad SEO
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('delivery')}
            className={`pb-2.5 text-xs font-semibold border-b-2 inline-flex items-center gap-1.5 transition cursor-pointer ${
              activeTab === 'delivery'
                ? 'border-[#103254] text-[#103254]'
                : 'border-transparent text-slate-500 hover:text-slate-800'
            }`}
          >
            <FileText className="w-3.5 h-3.5" />
            Buyer Delivery Sheet
          </button>
        </div>

        {/* Drawer Body */}
        <div className="flex-1 overflow-y-auto p-5 space-y-5">
          {activeTab === 'seo' ? (
            <>
              {/* SEO Title */}
              <section className="space-y-2">
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-baseline gap-2">
                    <h3 className="text-xs font-bold text-slate-900">
                      SEO Listing Title
                    </h3>
                    <span className="text-xs text-slate-400 tabular-nums">
                      {kit.seoTitle.length} / 140 chars
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={() => handleCopy('title', kit.seoTitle)}
                    className="h-7 px-2.5 rounded-md border border-slate-200 bg-white hover:bg-slate-50 text-xs font-medium text-slate-700 inline-flex items-center gap-1 cursor-pointer"
                  >
                    {copiedKey === 'title' ? (
                      <>
                        <Check className="w-3 h-3 text-emerald-600" />
                        Copied
                      </>
                    ) : (
                      <>
                        <Copy className="w-3 h-3 text-slate-500" />
                        Copy Title
                      </>
                    )}
                  </button>
                </div>
                <div className="p-3 rounded-lg bg-slate-50 border border-slate-200 text-xs font-medium text-slate-800 leading-relaxed">
                  {kit.seoTitle}
                </div>
              </section>

              {/* 13 Tags */}
              <section className="space-y-2">
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-baseline gap-2">
                    <h3 className="text-xs font-bold text-slate-900">
                      13 Marketplace Tags
                    </h3>
                    <span className="text-xs text-slate-400 tabular-nums">
                      All &le; 20 chars
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={() => handleCopy('tags', kit.tags.join(', '))}
                    className="h-7 px-2.5 rounded-md border border-slate-200 bg-white hover:bg-slate-50 text-xs font-medium text-slate-700 inline-flex items-center gap-1 cursor-pointer"
                  >
                    {copiedKey === 'tags' ? (
                      <>
                        <Check className="w-3 h-3 text-emerald-600" />
                        Copied All
                      </>
                    ) : (
                      <>
                        <Copy className="w-3 h-3 text-slate-500" />
                        Copy All 13
                      </>
                    )}
                  </button>
                </div>

                <div className="grid grid-cols-2 gap-1.5">
                  {kit.tags.map((tag, idx) => (
                    <button
                      key={`${tag}-${idx}`}
                      type="button"
                      onClick={() => handleCopy(`tag-${idx}`, tag)}
                      className="px-2.5 py-1.5 rounded-md border border-slate-200 bg-white hover:bg-slate-50 flex items-center justify-between gap-2 text-left transition cursor-pointer"
                    >
                      <span className="text-xs text-slate-800 truncate">
                        {tag}
                      </span>
                      <span className="text-xs text-slate-400 tabular-nums shrink-0">
                        {copiedKey === `tag-${idx}`
                          ? 'Copied'
                          : `${tag.length}/20`}
                      </span>
                    </button>
                  ))}
                </div>
              </section>

              {/* Listing Description */}
              <section className="space-y-2">
                <div className="flex items-center justify-between gap-2">
                  <h3 className="text-xs font-bold text-slate-900">
                    Product Listing Description
                  </h3>
                  <button
                    type="button"
                    onClick={() => handleCopy('desc', kit.description)}
                    className="h-7 px-2.5 rounded-md border border-slate-200 bg-white hover:bg-slate-50 text-xs font-medium text-slate-700 inline-flex items-center gap-1 cursor-pointer"
                  >
                    {copiedKey === 'desc' ? (
                      <>
                        <Check className="w-3 h-3 text-emerald-600" />
                        Copied
                      </>
                    ) : (
                      <>
                        <Copy className="w-3 h-3 text-slate-500" />
                        Copy Description
                      </>
                    )}
                  </button>
                </div>
                <div className="p-3.5 rounded-lg bg-slate-50 border border-slate-200 text-xs text-slate-700 leading-relaxed whitespace-pre-line">
                  {kit.description}
                </div>
              </section>
            </>
          ) : (
            <div className="space-y-4">
              {/* Action bar for Buyer Delivery Sheet */}
              <div className="flex items-center justify-between gap-2">
                <p className="text-xs text-slate-500">
                  Branded 8.5×11″ delivery guide for Etsy/Gumroad buyers.
                </p>
                <div className="flex items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={() =>
                      handleCopy('delivery-text', fullDeliveryPlainText)
                    }
                    className="h-8 px-3 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 text-xs font-medium text-slate-700 inline-flex items-center gap-1.5 cursor-pointer"
                  >
                    {copiedKey === 'delivery-text' ? (
                      <>
                        <Check className="w-3.5 h-3.5 text-emerald-600" />
                        Copied
                      </>
                    ) : (
                      <>
                        <Copy className="w-3.5 h-3.5 text-slate-500" />
                        Copy Text
                      </>
                    )}
                  </button>
                  <button
                    type="button"
                    onClick={() => downloadDeliverySheetHtml(pack, kit)}
                    className="h-8 px-3 rounded-lg bg-[#103254] hover:bg-[#0B243E] text-white text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer"
                  >
                    <FileDown className="w-3.5 h-3.5" />
                    Export HTML
                  </button>
                </div>
              </div>

              {/* Branded Buyer Delivery Sheet Preview Card */}
              <div
                className="rounded-lg border overflow-hidden shadow-sm"
                style={{
                  backgroundColor: pack.theme.palette.pageBg,
                  borderColor: pack.theme.palette.border,
                  color: pack.theme.palette.primaryText,
                }}
              >
                <div
                  className="px-5 py-4"
                  style={{
                    backgroundColor: pack.theme.palette.cardHeaderBg,
                    color: pack.theme.palette.cardHeaderText,
                    borderBottom: `3px solid ${pack.theme.palette.accent}`,
                  }}
                >
                  <div
                    className="text-xs font-bold uppercase tracking-[0.14em]"
                    style={{ color: pack.theme.palette.accent }}
                  >
                    {pack.theme.companyName} · Buyer Delivery Sheet
                  </div>
                  <h3 className="text-base font-bold mt-1 leading-snug">
                    {kit.buyerDeliverySheet.headline}
                  </h3>
                  <p className="text-xs opacity-90 mt-1.5 leading-relaxed">
                    {kit.buyerDeliverySheet.welcomeNote}
                  </p>
                </div>

                <div className="p-5 space-y-4 text-xs">
                  <div
                    className="rounded-md border p-3.5 space-y-2"
                    style={{
                      backgroundColor: pack.theme.palette.cardBg,
                      borderColor: pack.theme.palette.border,
                    }}
                  >
                    <div className="text-xs font-bold uppercase tracking-wider">
                      Included Files &amp; Pages
                    </div>
                    <ul className="list-disc pl-4 space-y-1 leading-relaxed">
                      {kit.buyerDeliverySheet.includedFiles.map((file, idx) => (
                        <li key={idx}>{file}</li>
                      ))}
                    </ul>
                  </div>

                  <div
                    className="rounded-md border p-3.5 space-y-2"
                    style={{
                      backgroundColor: pack.theme.palette.cardBg,
                      borderColor: pack.theme.palette.border,
                    }}
                  >
                    <div className="text-xs font-bold uppercase tracking-wider">
                      Quick-Start Instructions
                    </div>
                    <ol className="list-decimal pl-4 space-y-1.5 leading-relaxed">
                      {kit.buyerDeliverySheet.quickStartSteps.map(
                        (step, idx) => (
                          <li key={idx}>{step}</li>
                        ),
                      )}
                    </ol>
                  </div>

                  <div
                    className="rounded-md border p-3.5 space-y-1"
                    style={{
                      backgroundColor: pack.theme.palette.cardBg,
                      borderColor: pack.theme.palette.accent,
                    }}
                  >
                    <div className="text-xs font-bold uppercase tracking-wider">
                      License &amp; Legal Disclaimer
                    </div>
                    <p
                      className="leading-relaxed"
                      style={{ color: pack.theme.palette.mutedText }}
                    >
                      {kit.buyerDeliverySheet.licenseSummary}
                    </p>
                  </div>

                  <div
                    className="pt-2 border-t text-xs"
                    style={{
                      borderColor: pack.theme.palette.border,
                      color: pack.theme.palette.mutedText,
                    }}
                  >
                    {kit.buyerDeliverySheet.supportNote}
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      </aside>
    </div>
  );
}
