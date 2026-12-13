import { useEffect, useRef, type CSSProperties } from 'react';
import {
  ArrowDown,
  ArrowUp,
  ChevronLeft,
  ChevronRight,
  Copy,
  ExternalLink,
  Minus,
  Plus,
  QrCode,
  Trash2,
} from 'lucide-react';
import {
  DOCUMENT_DIMENSIONS,
  type BrandConfig,
  type DocumentSize,
  type KitDocument,
  type PageBlock,
  type SignatureFieldType,
} from '../types/kit';

interface CanvasStageProps {
  brand: BrandConfig;
  document: KitDocument;
  pageIndex: number;
  selectedBlockIndex: number | null;
  zoom: number;
  onChangeZoom: (nextZoom: number) => void;
  onChangePage: (nextPageIndex: number) => void;
  onAddPage: () => void;
  onSelectBlock: (blockIndex: number | null) => void;
  onUpdateBlock: (blockIndex: number, updater: (prev: PageBlock) => PageBlock) => void;
  onMoveBlock: (blockIndex: number, direction: -1 | 1) => void;
  onDuplicateBlock: (blockIndex: number) => void;
  onDeleteBlock: (blockIndex: number) => void;
}

const SIGNATURE_LABELS: Record<SignatureFieldType, string> = {
  client_signature: 'Client Signature',
  date: 'Date',
  guardian_signature: 'Guardian Signature (Under 18)',
};

/** Exact aspect-ratio base dimensions in px at 100% zoom. */
const CANVAS_BASE_PX: Record<DocumentSize, { width: number; height: number }> = {
  letter: { width: 612, height: 792 }, // 8.5 : 11
  card_4x6: { width: 384, height: 576 }, // 4 : 6
  card_5x7: { width: 450, height: 630 }, // 5 : 7
};

/** Auto-growing borderless textarea for seamless inline WYSIWYG editing. */
function InlineText({
  value,
  onChange,
  className = '',
  style,
  ariaLabel,
}: {
  value: string;
  onChange: (next: string) => void;
  className?: string;
  style?: CSSProperties;
  ariaLabel: string;
}) {
  const ref = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    el.style.height = 'auto';
    el.style.height = `${el.scrollHeight}px`;
  }, [value]);

  return (
    <textarea
      ref={ref}
      rows={1}
      value={value}
      aria-label={ariaLabel}
      onChange={(e) => onChange(e.target.value)}
      className={`w-full bg-transparent resize-none overflow-hidden focus:outline-none focus:bg-[color-mix(in_srgb,var(--card)_70%,transparent)] rounded-[2px] px-0.5 -mx-0.5 transition-colors ${className}`}
      style={style}
    />
  );
}

export function CanvasStage({
  brand,
  document,
  pageIndex,
  selectedBlockIndex,
  zoom,
  onChangeZoom,
  onChangePage,
  onAddPage,
  onSelectBlock,
  onUpdateBlock,
  onMoveBlock,
  onDuplicateBlock,
  onDeleteBlock,
}: CanvasStageProps) {
  const activePage = document.pages[pageIndex] ?? document.pages[0];
  const dims = DOCUMENT_DIMENSIONS[document.size];
  const basePx = CANVAS_BASE_PX[document.size];
  const isCard = document.size !== 'letter';

  const cssVars = {
    '--bg': brand.palette.background,
    '--card': brand.palette.cardBg,
    '--text': brand.palette.text,
    '--muted': brand.palette.muted,
    '--accent': brand.palette.accent,
    '--font-heading': `"${brand.headingFont}", Georgia, serif`,
    '--font-body': `"${brand.bodyFont}", -apple-system, BlinkMacSystemFont, sans-serif`,
  } as CSSProperties;

  const clampZoom = (z: number) => Math.min(1.25, Math.max(0.5, Number(z.toFixed(2))));

  const renderEditableBlock = (block: PageBlock, blockIndex: number) => {
    switch (block.type) {
      case 'header':
        return (
          <div
            className="pb-3.5 border-b"
            style={{ borderColor: 'var(--text)' }}
          >
            <InlineText
              value={block.eyebrow}
              ariaLabel="Header eyebrow"
              onChange={(eyebrow) =>
                onUpdateBlock(blockIndex, (prev) =>
                  prev.type === 'header' ? { ...prev, eyebrow } : prev,
                )
              }
              className={`${isCard ? 'text-xs' : 'text-xs'} tracking-[0.16em] uppercase mb-1`}
              style={{ color: 'var(--muted)', fontFamily: 'var(--font-body)' }}
            />
            <InlineText
              value={block.title}
              ariaLabel="Header title"
              onChange={(title) =>
                onUpdateBlock(blockIndex, (prev) =>
                  prev.type === 'header' ? { ...prev, title } : prev,
                )
              }
              className={`${isCard ? 'text-[22px]' : 'text-[28px]'} font-medium leading-[1.12] tracking-tight mb-1`}
              style={{ color: 'var(--text)', fontFamily: 'var(--font-heading)' }}
            />
            <InlineText
              value={block.subtitle}
              ariaLabel="Header subtitle"
              onChange={(subtitle) =>
                onUpdateBlock(blockIndex, (prev) =>
                  prev.type === 'header' ? { ...prev, subtitle } : prev,
                )
              }
              className={`${isCard ? 'text-[10.5px]' : 'text-[11.5px]'} leading-relaxed`}
              style={{ color: 'var(--muted)', fontFamily: 'var(--font-body)' }}
            />
          </div>
        );

      case 'field_row':
        return (
          <div
            className="grid gap-3.5"
            style={{
              gridTemplateColumns: `repeat(${block.columns.length}, minmax(0, 1fr))`,
              fontFamily: 'var(--font-body)',
            }}
          >
            {block.columns.map((col, colIdx) => (
              <div key={`${col.fieldName}-${colIdx}`} className="space-y-1">
                <InlineText
                  value={col.label}
                  ariaLabel={`Field label ${colIdx + 1}`}
                  onChange={(label) =>
                    onUpdateBlock(blockIndex, (prev) => {
                      if (prev.type !== 'field_row') return prev;
                      const nextCols = prev.columns.map((c, i) =>
                        i === colIdx ? { ...c, label } : c,
                      );
                      return { ...prev, columns: nextCols };
                    })
                  }
                  className="text-xs font-medium leading-tight"
                  style={{ color: 'var(--text)' }}
                />
                <div
                  className="h-7 px-2 flex items-center justify-between text-[9.5px]"
                  style={{
                    backgroundColor: 'var(--card)',
                    border: '1px solid var(--text)',
                    color: 'var(--muted)',
                  }}
                >
                  <span className="truncate opacity-75">
                    {col.type === 'date'
                      ? 'MM / DD / YYYY'
                      : col.type === 'phone'
                        ? '(000) 000-0000'
                        : col.type === 'email'
                          ? 'name@email.com'
                          : ''}
                  </span>
                  <span className="font-mono text-[8.5px] opacity-60 shrink-0 ml-2">
                    {col.fieldName}
                  </span>
                </div>
              </div>
            ))}
          </div>
        );

      case 'yes_no_checklist':
        return (
          <div className="space-y-1.5" style={{ fontFamily: 'var(--font-body)' }}>
            <div
              className="flex items-baseline justify-between pb-1.5 border-b"
              style={{ borderColor: 'var(--text)' }}
            >
              <InlineText
                value={block.sectionTitle}
                ariaLabel="Checklist section title"
                onChange={(sectionTitle) =>
                  onUpdateBlock(blockIndex, (prev) =>
                    prev.type === 'yes_no_checklist'
                      ? { ...prev, sectionTitle }
                      : prev,
                  )
                }
                className="text-[16px] font-medium leading-tight"
                style={{ color: 'var(--text)', fontFamily: 'var(--font-heading)' }}
              />
              <div
                className="flex items-center gap-5 text-[9.5px] font-medium shrink-0 ml-4 pr-0.5"
                style={{ color: 'var(--muted)' }}
              >
                <span>Yes</span>
                <span>No</span>
              </div>
            </div>

            <div className="divide-y" style={{ borderColor: 'color-mix(in srgb, var(--text) 18%, transparent)' }}>
              {block.items.map((item, itemIdx) => (
                <div
                  key={item.id}
                  className="py-1.5 flex items-start justify-between gap-4"
                  style={{ borderColor: 'color-mix(in srgb, var(--text) 16%, transparent)' }}
                >
                  <InlineText
                    value={item.question}
                    ariaLabel={`Checklist question ${itemIdx + 1}`}
                    onChange={(question) =>
                      onUpdateBlock(blockIndex, (prev) => {
                        if (prev.type !== 'yes_no_checklist') return prev;
                        return {
                          ...prev,
                          items: prev.items.map((it, i) =>
                            i === itemIdx ? { ...it, question } : it,
                          ),
                        };
                      })
                    }
                    className="text-[10.5px] leading-[1.35]"
                    style={{ color: 'var(--text)' }}
                  />
                  <div className="flex items-center gap-5 shrink-0 pt-0.5 pr-0.5">
                    <span
                      className="w-3.5 h-3.5 inline-block"
                      style={{
                        backgroundColor: 'var(--card)',
                        border: '1px solid var(--text)',
                      }}
                    />
                    <span
                      className="w-3.5 h-3.5 inline-block"
                      style={{
                        backgroundColor: 'var(--card)',
                        border: '1px solid var(--text)',
                      }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>
        );

      case 'clause_list':
        return (
          <div className="space-y-2" style={{ fontFamily: 'var(--font-body)' }}>
            <div className="pb-1.5 border-b" style={{ borderColor: 'var(--text)' }}>
              <InlineText
                value={block.sectionTitle}
                ariaLabel="Clause list heading"
                onChange={(sectionTitle) =>
                  onUpdateBlock(blockIndex, (prev) =>
                    prev.type === 'clause_list' ? { ...prev, sectionTitle } : prev,
                  )
                }
                className="text-[16px] font-medium leading-tight"
                style={{ color: 'var(--text)', fontFamily: 'var(--font-heading)' }}
              />
            </div>
            <ol className="space-y-1.5">
              {block.clauses.map((clause, cIdx) => (
                <li key={cIdx} className="flex items-start gap-2">
                  <span
                    className="text-[9.5px] font-mono tabular-nums pt-[2px] shrink-0"
                    style={{ color: 'var(--muted)' }}
                  >
                    {String(cIdx + 1).padStart(2, '0')}.
                  </span>
                  <InlineText
                    value={clause}
                    ariaLabel={`Clause ${cIdx + 1}`}
                    onChange={(nextClause) =>
                      onUpdateBlock(blockIndex, (prev) => {
                        if (prev.type !== 'clause_list') return prev;
                        return {
                          ...prev,
                          clauses: prev.clauses.map((c, i) =>
                            i === cIdx ? nextClause : c,
                          ),
                        };
                      })
                    }
                    className="text-xs leading-[1.45]"
                    style={{ color: 'var(--text)' }}
                  />
                </li>
              ))}
            </ol>
          </div>
        );

      case 'checkbox_choice':
        return (
          <div className="space-y-2" style={{ fontFamily: 'var(--font-body)' }}>
            <InlineText
              value={block.prompt}
              ariaLabel="Choice prompt"
              onChange={(prompt) =>
                onUpdateBlock(blockIndex, (prev) =>
                  prev.type === 'checkbox_choice' ? { ...prev, prompt } : prev,
                )
              }
              className="text-[10.5px] font-medium leading-snug"
              style={{ color: 'var(--text)' }}
            />
            <div className="grid grid-cols-2 gap-2">
              {block.options.map((opt, optIdx) => (
                <div
                  key={optIdx}
                  className="flex items-start gap-2 px-2.5 py-1.5"
                  style={{
                    backgroundColor: 'var(--card)',
                    border: '1px solid var(--text)',
                  }}
                >
                  <span
                    className="w-3 h-3 mt-0.5 shrink-0"
                    style={{
                      backgroundColor: 'var(--bg)',
                      border: '1px solid var(--text)',
                    }}
                  />
                  <InlineText
                    value={opt}
                    ariaLabel={`Option ${optIdx + 1}`}
                    onChange={(nextOpt) =>
                      onUpdateBlock(blockIndex, (prev) => {
                        if (prev.type !== 'checkbox_choice') return prev;
                        return {
                          ...prev,
                          options: prev.options.map((o, i) =>
                            i === optIdx ? nextOpt : o,
                          ),
                        };
                      })
                    }
                    className="text-xs leading-snug"
                    style={{ color: 'var(--text)' }}
                  />
                </div>
              ))}
            </div>
          </div>
        );

      case 'signature_block':
        return (
          <div
            className="pt-2 grid gap-4"
            style={{
              gridTemplateColumns: `repeat(${block.fields.length}, minmax(0, 1fr))`,
              fontFamily: 'var(--font-body)',
            }}
          >
            {block.fields.map((field) => (
              <div key={field} className="space-y-1">
                <div
                  className="h-8"
                  style={{
                    backgroundColor: 'var(--card)',
                    borderBottom: '1px solid var(--text)',
                  }}
                />
                <p className="text-[9.5px]" style={{ color: 'var(--muted)' }}>
                  {SIGNATURE_LABELS[field]}
                </p>
              </div>
            ))}
          </div>
        );

      case 'info_card':
        return (
          <div
            className={isCard ? 'p-4 space-y-2.5' : 'p-5 space-y-3'}
            style={{
              backgroundColor: 'var(--card)',
              border: '1px solid var(--text)',
              fontFamily: 'var(--font-body)',
            }}
          >
            <InlineText
              value={block.headline}
              ariaLabel="Card headline"
              onChange={(headline) =>
                onUpdateBlock(blockIndex, (prev) =>
                  prev.type === 'info_card' ? { ...prev, headline } : prev,
                )
              }
              className={`${isCard ? 'text-[15px]' : 'text-[17px]'} font-medium leading-tight`}
              style={{ color: 'var(--text)', fontFamily: 'var(--font-heading)' }}
            />
            <ul className="space-y-1.5">
              {block.bullets.map((bullet, bIdx) => (
                <li key={bIdx} className="flex items-start gap-2">
                  <span
                    className="w-1 h-1 mt-[6px] shrink-0"
                    style={{ backgroundColor: 'var(--muted)' }}
                  />
                  <InlineText
                    value={bullet}
                    ariaLabel={`Card bullet ${bIdx + 1}`}
                    onChange={(nextBullet) =>
                      onUpdateBlock(blockIndex, (prev) => {
                        if (prev.type !== 'info_card') return prev;
                        return {
                          ...prev,
                          bullets: prev.bullets.map((b, i) =>
                            i === bIdx ? nextBullet : b,
                          ),
                        };
                      })
                    }
                    className={`${isCard ? 'text-xs' : 'text-[10.5px]'} leading-[1.45]`}
                    style={{ color: 'var(--text)' }}
                  />
                </li>
              ))}
            </ul>
            {block.showQrPlaceholder && (
              <div
                className="pt-3 border-t flex items-center gap-3.5"
                style={{ borderColor: 'color-mix(in srgb, var(--text) 24%, transparent)' }}
              >
                <div
                  className="w-16 h-16 flex items-center justify-center shrink-0"
                  style={{
                    backgroundColor: 'var(--bg)',
                    border: '1px solid var(--text)',
                  }}
                >
                  <QrCode className="w-8 h-8" style={{ color: 'var(--text)' }} strokeWidth={1.25} />
                </div>
                <div className="space-y-0.5">
                  <p className="text-xs font-medium" style={{ color: 'var(--text)' }}>
                    Scan to Review &amp; Rebook
                  </p>
                  <p className="text-[9.5px] leading-snug" style={{ color: 'var(--muted)' }}>
                    Place your studio booking or Google review QR code here.
                  </p>
                </div>
              </div>
            )}
          </div>
        );

      case 'menu_section':
        return (
          <div className="space-y-2" style={{ fontFamily: 'var(--font-body)' }}>
            <div className="pb-1 border-b" style={{ borderColor: 'var(--text)' }}>
              <InlineText
                value={block.category}
                ariaLabel="Menu category"
                onChange={(category) =>
                  onUpdateBlock(blockIndex, (prev) =>
                    prev.type === 'menu_section' ? { ...prev, category } : prev,
                  )
                }
                className="text-[18px] font-medium leading-tight"
                style={{ color: 'var(--text)', fontFamily: 'var(--font-heading)' }}
              />
            </div>
            <div className="divide-y" style={{ borderColor: 'color-mix(in srgb, var(--text) 16%, transparent)' }}>
              {block.items.map((item, iIdx) => (
                <div
                  key={iIdx}
                  className="py-1.5 flex items-start justify-between gap-4"
                  style={{ borderColor: 'color-mix(in srgb, var(--text) 16%, transparent)' }}
                >
                  <div className="flex-1 min-w-0 space-y-0.5">
                    <InlineText
                      value={item.name}
                      ariaLabel={`Service name ${iIdx + 1}`}
                      onChange={(name) =>
                        onUpdateBlock(blockIndex, (prev) => {
                          if (prev.type !== 'menu_section') return prev;
                          return {
                            ...prev,
                            items: prev.items.map((it, idx) =>
                              idx === iIdx ? { ...it, name } : it,
                            ),
                          };
                        })
                      }
                      className="text-xs font-medium leading-snug"
                      style={{ color: 'var(--text)' }}
                    />
                    {item.note !== undefined && (
                      <InlineText
                        value={item.note}
                        ariaLabel={`Service note ${iIdx + 1}`}
                        onChange={(note) =>
                          onUpdateBlock(blockIndex, (prev) => {
                            if (prev.type !== 'menu_section') return prev;
                            return {
                              ...prev,
                              items: prev.items.map((it, idx) =>
                                idx === iIdx ? { ...it, note } : it,
                              ),
                            };
                          })
                        }
                        className="text-[9.5px] leading-snug"
                        style={{ color: 'var(--muted)' }}
                      />
                    )}
                  </div>
                  <input
                    type="text"
                    value={item.price}
                    aria-label={`Price for ${item.name}`}
                    onChange={(e) => {
                      const price = e.target.value;
                      onUpdateBlock(blockIndex, (prev) => {
                        if (prev.type !== 'menu_section') return prev;
                        return {
                          ...prev,
                          items: prev.items.map((it, idx) =>
                            idx === iIdx ? { ...it, price } : it,
                          ),
                        };
                      });
                    }}
                    className="w-16 text-right text-xs font-medium tabular-nums bg-transparent focus:outline-none focus:bg-[color-mix(in_srgb,var(--card)_70%,transparent)] shrink-0"
                    style={{ color: 'var(--text)' }}
                  />
                </div>
              ))}
            </div>
          </div>
        );

      case 'button_links':
        return (
          <div className="space-y-2" style={{ fontFamily: 'var(--font-body)' }}>
            {block.buttons.map((btn, bIdx) => (
              <div
                key={bIdx}
                className="flex items-center justify-between gap-3 px-4 py-2.5"
                style={{
                  backgroundColor: 'var(--accent)',
                  color: 'var(--bg)',
                }}
              >
                <input
                  type="text"
                  value={btn.label}
                  aria-label={`Button label ${bIdx + 1}`}
                  onChange={(e) => {
                    const label = e.target.value;
                    onUpdateBlock(blockIndex, (prev) => {
                      if (prev.type !== 'button_links') return prev;
                      return {
                        ...prev,
                        buttons: prev.buttons.map((b, i) =>
                          i === bIdx ? { ...b, label } : b,
                        ),
                      };
                    });
                  }}
                  className="flex-1 bg-transparent text-xs font-medium focus:outline-none"
                  style={{ color: 'var(--bg)' }}
                />
                <ExternalLink className="w-3.5 h-3.5 shrink-0 opacity-85" strokeWidth={1.6} />
              </div>
            ))}
          </div>
        );
    }
  };

  return (
    <section className="flex-1 min-w-0 bg-[#E6E1D9] flex flex-col lg:h-[calc(100vh-56px)]">
      {/* Canvas Sub-Toolbar: Pagination + Zoom */}
      <div className="h-11 px-4 bg-[#F3EFE8] border-b border-[#2B2420]/12 flex items-center justify-between gap-4 shrink-0">
        {/* Pagination Controls */}
        <div className="flex items-center gap-2 min-w-0">
          <div className="flex items-center border border-[#2B2420]/15 bg-[#FBF9F6]">
            <button
              type="button"
              onClick={() => onChangePage(Math.max(0, pageIndex - 1))}
              disabled={pageIndex === 0}
              aria-label="Previous page"
              className="p-1.5 text-[#2B2420] hover:bg-[#EFEAE2] disabled:opacity-35 transition-colors cursor-pointer disabled:cursor-not-allowed"
            >
              <ChevronLeft className="w-3.5 h-3.5" strokeWidth={1.75} />
            </button>
            <span className="px-2.5 text-xs tabular-nums text-[#2B2420] whitespace-nowrap">
              Page {pageIndex + 1} / {document.pages.length}
            </span>
            <button
              type="button"
              onClick={() =>
                onChangePage(Math.min(document.pages.length - 1, pageIndex + 1))
              }
              disabled={pageIndex >= document.pages.length - 1}
              aria-label="Next page"
              className="p-1.5 text-[#2B2420] hover:bg-[#EFEAE2] disabled:opacity-35 transition-colors cursor-pointer disabled:cursor-not-allowed"
            >
              <ChevronRight className="w-3.5 h-3.5" strokeWidth={1.75} />
            </button>
          </div>

          <button
            type="button"
            onClick={onAddPage}
            className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs text-[#2B2420] border border-[#2B2420]/15 bg-[#FBF9F6] hover:bg-[#EFEAE2] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Plus className="w-3 h-3" strokeWidth={1.75} />
            Page
          </button>

          <span className="hidden xl:inline text-xs text-[#7A6F68] truncate ml-1 tabular-nums">
            {dims.label} · {dims.widthPt}×{dims.heightPt} pt
          </span>
        </div>

        {/* Zoom Controls (50% - 125%) */}
        <div className="flex items-center gap-1.5 shrink-0">
          <div className="flex items-center border border-[#2B2420]/15 bg-[#FBF9F6]">
            <button
              type="button"
              onClick={() => onChangeZoom(clampZoom(zoom - 0.1))}
              disabled={zoom <= 0.5}
              aria-label="Zoom out"
              className="p-1.5 text-[#2B2420] hover:bg-[#EFEAE2] disabled:opacity-35 transition-colors cursor-pointer disabled:cursor-not-allowed"
            >
              <Minus className="w-3.5 h-3.5" strokeWidth={1.75} />
            </button>
            <button
              type="button"
              onClick={() => onChangeZoom(1)}
              title="Reset zoom to 100%"
              aria-label="Reset zoom to 100%"
              className="px-2.5 text-xs font-mono tabular-nums text-[#2B2420] hover:bg-[#EFEAE2] py-1 whitespace-nowrap cursor-pointer"
            >
              {Math.round(zoom * 100)}%
            </button>
            <button
              type="button"
              onClick={() => onChangeZoom(clampZoom(zoom + 0.1))}
              disabled={zoom >= 1.25}
              aria-label="Zoom in"
              className="p-1.5 text-[#2B2420] hover:bg-[#EFEAE2] disabled:opacity-35 transition-colors cursor-pointer disabled:cursor-not-allowed"
            >
              <Plus className="w-3.5 h-3.5" strokeWidth={1.75} />
            </button>
          </div>
        </div>
      </div>

      {/* Scrollable WYSIWYG Desk */}
      <div
        className="flex-1 overflow-auto p-6 sm:p-10 flex justify-center items-start"
        onClick={() => onSelectBlock(null)}
      >
        <div
          style={{
            width: basePx.width * zoom,
            minHeight: basePx.height * zoom,
            flexShrink: 0,
          }}
        >
          <article
            onClick={(e) => e.stopPropagation()}
            style={{
              ...cssVars,
              width: basePx.width,
              minHeight: basePx.height,
              transform: `scale(${zoom})`,
              transformOrigin: 'top left',
              backgroundColor: 'var(--bg)',
              color: 'var(--text)',
              fontFamily: 'var(--font-body)',
            }}
            className={`shadow-[0_20px_54px_rgba(24,18,14,0.16)] flex flex-col justify-between transition-colors duration-200 ${
              isCard ? 'p-7' : 'px-11 py-10'
            }`}
          >
            {/* Optional fine inner hairline border on cards */}
            <div className={`flex-1 flex flex-col ${isCard ? 'gap-4' : 'gap-4'}`}>
              {activePage.blocks.length === 0 ? (
                <div
                  className="flex-1 min-h-[240px] border border-dashed flex flex-col items-center justify-center text-center p-6"
                  style={{ borderColor: 'color-mix(in srgb, var(--text) 28%, transparent)' }}
                >
                  <p className="text-sm font-medium" style={{ color: 'var(--text)' }}>
                    This page has no blocks yet
                  </p>
                  <p className="text-xs mt-1" style={{ color: 'var(--muted)' }}>
                    Use “Add Block to Page” in the left sidebar to insert sections.
                  </p>
                </div>
              ) : (
                activePage.blocks.map((block, bIndex) => {
                  const isSelected = selectedBlockIndex === bIndex;
                  return (
                    <div
                      key={`${activePage.id}-${block.type}-${bIndex}`}
                      onClick={(e) => {
                        e.stopPropagation();
                        onSelectBlock(bIndex);
                      }}
                      className="relative group transition-shadow"
                      style={{
                        outline: isSelected
                          ? '1.5px solid var(--text)'
                          : '1px solid transparent',
                        outlineOffset: '5px',
                      }}
                    >
                      {/* Hover indicator for unselected blocks */}
                      {!isSelected && (
                        <div
                          className="pointer-events-none absolute -inset-[5px] opacity-0 group-hover:opacity-100 transition-opacity"
                          style={{
                            border: '1px dashed color-mix(in srgb, var(--text) 38%, transparent)',
                          }}
                        />
                      )}

                      {/* Floating Block Action Toolbar when selected */}
                      {isSelected && (
                        <div
                          className="absolute -top-8 right-0 z-10 flex items-center bg-[#2B2420] text-[#F8F5F0] shadow-md divide-x divide-white/15"
                          onClick={(e) => e.stopPropagation()}
                        >
                          <span className="px-2 py-1 text-xs font-mono text-[#EFEAE2]">
                            {block.type}
                          </span>
                          <button
                            type="button"
                            onClick={() => onMoveBlock(bIndex, -1)}
                            disabled={bIndex === 0}
                            aria-label="Move block up"
                            title="Move up"
                            className="p-1.5 hover:bg-white/10 disabled:opacity-35 cursor-pointer disabled:cursor-not-allowed"
                          >
                            <ArrowUp className="w-3 h-3" strokeWidth={1.75} />
                          </button>
                          <button
                            type="button"
                            onClick={() => onMoveBlock(bIndex, 1)}
                            disabled={bIndex === activePage.blocks.length - 1}
                            aria-label="Move block down"
                            title="Move down"
                            className="p-1.5 hover:bg-white/10 disabled:opacity-35 cursor-pointer disabled:cursor-not-allowed"
                          >
                            <ArrowDown className="w-3 h-3" strokeWidth={1.75} />
                          </button>
                          <button
                            type="button"
                            onClick={() => onDuplicateBlock(bIndex)}
                            aria-label="Duplicate block"
                            title="Duplicate"
                            className="p-1.5 hover:bg-white/10 cursor-pointer"
                          >
                            <Copy className="w-3 h-3" strokeWidth={1.75} />
                          </button>
                          <button
                            type="button"
                            onClick={() => onDeleteBlock(bIndex)}
                            aria-label="Delete block"
                            title="Delete"
                            className="p-1.5 hover:bg-red-700 cursor-pointer"
                          >
                            <Trash2 className="w-3 h-3" strokeWidth={1.75} />
                          </button>
                        </div>
                      )}

                      {renderEditableBlock(block, bIndex)}
                    </div>
                  );
                })
              )}
            </div>

            {/* Boutique Running Studio Footer */}
            <footer
              className="mt-6 pt-2.5 border-t flex items-center justify-between text-xs tabular-nums"
              style={{
                borderColor: 'color-mix(in srgb, var(--text) 20%, transparent)',
                color: 'var(--muted)',
              }}
            >
              <span>{brand.studioName}</span>
              <span>
                Page {pageIndex + 1} of {document.pages.length}
              </span>
            </footer>
          </article>
        </div>
      </div>
    </section>
  );
}
