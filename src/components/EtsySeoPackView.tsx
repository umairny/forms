import { useState } from 'react';
import { Check, Copy, Wand2 } from 'lucide-react';
import type { EtsySeoPack } from '../types/kit';

interface EtsySeoPackViewProps {
  studioName: string;
  seoPack: EtsySeoPack;
  onUpdateSeoPack: (updater: (prev: EtsySeoPack) => EtsySeoPack) => void;
  onOpenGenerator: () => void;
}

export function EtsySeoPackView({
  studioName,
  seoPack,
  onUpdateSeoPack,
  onOpenGenerator,
}: EtsySeoPackViewProps) {
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const copyText = async (text: string, id: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedId(id);
      window.setTimeout(() => {
        setCopiedId((curr) => (curr === id ? null : curr));
      }, 1800);
    } catch {
      setCopiedId(null);
    }
  };

  const fullListingBundle = [
    `ETSY TITLE (${seoPack.title.length}/140 chars):\n${seoPack.title}`,
    `ETSY TAGS (13):\n${seoPack.tags.join(', ')}`,
    `PRODUCT DESCRIPTION:\n${seoPack.description}`,
    `LEGAL & LICENSE DISCLAIMER:\n${seoPack.legalDisclaimer}`,
  ].join('\n\n----------------------------------------\n\n');

  const overLimitTagCount = seoPack.tags.filter((t) => t.length > 20).length;

  return (
    <main className="flex-1 bg-[#F8F5F0] overflow-y-auto">
      <div className="max-w-[1040px] mx-auto px-6 py-10 space-y-10">
        {/* Page Header */}
        <section className="pb-6 border-b border-[#2B2420]/15 flex flex-wrap items-end justify-between gap-6">
          <div className="space-y-1.5">
            <p className="text-xs text-[#7A6F68]">
              {studioName} · {seoPack.niche} · {seoPack.aestheticStyle}
            </p>
            <h1
              className="text-3xl sm:text-4xl font-medium text-[#2B2420] tracking-tight"
              style={{ fontFamily: '"Cormorant Garamond", Georgia, serif' }}
            >
              Etsy Listing SEO Pack
            </h1>
            <p className="text-sm text-[#7A6F68] max-w-2xl">
              Formatted to Etsy Shop Manager limits — edit any field inline or copy directly into your listing draft.
            </p>
          </div>

          <div className="flex items-center gap-2.5 shrink-0">
            <button
              type="button"
              onClick={onOpenGenerator}
              className="inline-flex items-center gap-2 px-3.5 py-2 text-xs font-medium border border-[#2B2420]/25 text-[#2B2420] bg-[#FBF9F6] hover:bg-[#EFEAE2] transition-colors whitespace-nowrap cursor-pointer"
            >
              <Wand2 className="w-3.5 h-3.5" strokeWidth={1.6} />
              Generate New Niche
            </button>
            <button
              type="button"
              onClick={() => copyText(fullListingBundle, 'all')}
              className="inline-flex items-center gap-2 px-4 py-2 text-xs font-medium bg-[#2B2420] text-[#F8F5F0] hover:bg-[#3F352F] transition-colors whitespace-nowrap cursor-pointer"
            >
              {copiedId === 'all' ? (
                <>
                  <Check className="w-3.5 h-3.5" strokeWidth={2} />
                  Copied Full Pack
                </>
              ) : (
                <>
                  <Copy className="w-3.5 h-3.5" strokeWidth={1.75} />
                  Copy Complete Listing
                </>
              )}
            </button>
          </div>
        </section>

        {/* 1. Etsy Title (<= 140 chars) */}
        <section className="space-y-3">
          <div className="flex flex-wrap items-baseline justify-between gap-3">
            <div>
              <h2
                className="text-2xl font-medium text-[#2B2420]"
                style={{ fontFamily: '"Cormorant Garamond", Georgia, serif' }}
              >
                01. Listing Title
              </h2>
              <p className="text-xs text-[#7A6F68] mt-0.5 tabular-nums">
                <span className={seoPack.title.length > 140 ? 'text-red-700 font-medium' : ''}>
                  {seoPack.title.length} / 140 characters
                </span>{' '}
                · Front-loaded with high-intent buyer keywords
              </p>
            </div>
            <button
              type="button"
              onClick={() => copyText(seoPack.title, 'title')}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium border border-[#2B2420]/20 bg-[#FBF9F6] text-[#2B2420] hover:bg-[#EFEAE2] transition-colors whitespace-nowrap cursor-pointer"
            >
              {copiedId === 'title' ? (
                <>
                  <Check className="w-3.5 h-3.5" strokeWidth={2} />
                  Copied Title
                </>
              ) : (
                <>
                  <Copy className="w-3.5 h-3.5" strokeWidth={1.6} />
                  Copy Title
                </>
              )}
            </button>
          </div>

          <textarea
            rows={2}
            value={seoPack.title}
            onChange={(e) =>
              onUpdateSeoPack((prev) => ({ ...prev, title: e.target.value }))
            }
            aria-label="Etsy listing title"
            className="w-full p-4 text-sm leading-relaxed bg-[#FBF9F6] border border-[#2B2420]/18 text-[#2B2420] focus:outline-none focus:border-[#2B2420]"
          />
        </section>

        {/* 2. 13 Etsy SEO Tags (each <= 20 chars) */}
        <section className="pt-8 border-t border-[#2B2420]/12 space-y-4">
          <div className="flex flex-wrap items-baseline justify-between gap-3">
            <div>
              <h2
                className="text-2xl font-medium text-[#2B2420]"
                style={{ fontFamily: '"Cormorant Garamond", Georgia, serif' }}
              >
                02. 13 Etsy Search Tags
              </h2>
              <p className="text-xs text-[#7A6F68] mt-0.5 tabular-nums">
                {seoPack.tags.length} / 13 tags · Each tag max 20 characters
                {overLimitTagCount > 0 && (
                  <span className="text-red-700 font-medium">
                    {' '}
                    · {overLimitTagCount} over limit
                  </span>
                )}
              </p>
            </div>
            <button
              type="button"
              onClick={() => copyText(seoPack.tags.join(', '), 'tags')}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium border border-[#2B2420]/20 bg-[#FBF9F6] text-[#2B2420] hover:bg-[#EFEAE2] transition-colors whitespace-nowrap cursor-pointer"
            >
              {copiedId === 'tags' ? (
                <>
                  <Check className="w-3.5 h-3.5" strokeWidth={2} />
                  Copied 13 Tags
                </>
              ) : (
                <>
                  <Copy className="w-3.5 h-3.5" strokeWidth={1.6} />
                  Copy Comma-Separated Tags
                </>
              )}
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {seoPack.tags.map((tag, idx) => {
              const isOver = tag.length > 20;
              return (
                <div
                  key={idx}
                  className={`flex items-center justify-between gap-2 px-3 py-2 bg-[#FBF9F6] border ${
                    isOver ? 'border-red-500' : 'border-[#2B2420]/16'
                  }`}
                >
                  <span className="text-xs font-mono tabular-nums text-[#7A6F68] shrink-0">
                    {String(idx + 1).padStart(2, '0')}
                  </span>
                  <input
                    type="text"
                    value={tag}
                    aria-label={`Etsy tag ${idx + 1}`}
                    onChange={(e) => {
                      const next = e.target.value;
                      onUpdateSeoPack((prev) => ({
                        ...prev,
                        tags: prev.tags.map((t, i) => (i === idx ? next : t)),
                      }));
                    }}
                    className="flex-1 min-w-0 bg-transparent text-xs text-[#2B2420] focus:outline-none"
                  />
                  <span
                    className={`text-xs font-mono tabular-nums shrink-0 ${
                      isOver ? 'text-red-700 font-medium' : 'text-[#7A6F68]'
                    }`}
                  >
                    {tag.length}/20
                  </span>
                </div>
              );
            })}
          </div>
        </section>

        {/* 3. Formatted Etsy Product Description */}
        <section className="pt-8 border-t border-[#2B2420]/12 space-y-3">
          <div className="flex flex-wrap items-baseline justify-between gap-3">
            <div>
              <h2
                className="text-2xl font-medium text-[#2B2420]"
                style={{ fontFamily: '"Cormorant Garamond", Georgia, serif' }}
              >
                03. Formatted Product Description
              </h2>
              <p className="text-xs text-[#7A6F68] mt-0.5 tabular-nums">
                {seoPack.description.length} characters · Structured for skimmability on Etsy mobile &amp; desktop
              </p>
            </div>
            <button
              type="button"
              onClick={() => copyText(seoPack.description, 'description')}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium border border-[#2B2420]/20 bg-[#FBF9F6] text-[#2B2420] hover:bg-[#EFEAE2] transition-colors whitespace-nowrap cursor-pointer"
            >
              {copiedId === 'description' ? (
                <>
                  <Check className="w-3.5 h-3.5" strokeWidth={2} />
                  Copied Description
                </>
              ) : (
                <>
                  <Copy className="w-3.5 h-3.5" strokeWidth={1.6} />
                  Copy Description
                </>
              )}
            </button>
          </div>

          <textarea
            rows={14}
            value={seoPack.description}
            onChange={(e) =>
              onUpdateSeoPack((prev) => ({ ...prev, description: e.target.value }))
            }
            aria-label="Formatted Etsy product description"
            className="w-full p-5 text-sm leading-relaxed bg-[#FBF9F6] border border-[#2B2420]/18 text-[#2B2420] focus:outline-none focus:border-[#2B2420]"
          />
        </section>

        {/* 4. Legal & Digital License Disclaimer */}
        <section className="pt-8 border-t border-[#2B2420]/12 space-y-3">
          <div className="flex flex-wrap items-baseline justify-between gap-3">
            <div>
              <h2
                className="text-2xl font-medium text-[#2B2420]"
                style={{ fontFamily: '"Cormorant Garamond", Georgia, serif' }}
              >
                04. Legal &amp; Digital License Disclaimer
              </h2>
              <p className="text-xs text-[#7A6F68] mt-0.5">
                Append to the bottom of your Etsy listing and delivery sheet to clarify digital licensing and template scope.
              </p>
            </div>
            <button
              type="button"
              onClick={() => copyText(seoPack.legalDisclaimer, 'disclaimer')}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium border border-[#2B2420]/20 bg-[#FBF9F6] text-[#2B2420] hover:bg-[#EFEAE2] transition-colors whitespace-nowrap cursor-pointer"
            >
              {copiedId === 'disclaimer' ? (
                <>
                  <Check className="w-3.5 h-3.5" strokeWidth={2} />
                  Copied Disclaimer
                </>
              ) : (
                <>
                  <Copy className="w-3.5 h-3.5" strokeWidth={1.6} />
                  Copy Disclaimer
                </>
              )}
            </button>
          </div>

          <textarea
            rows={7}
            value={seoPack.legalDisclaimer}
            onChange={(e) =>
              onUpdateSeoPack((prev) => ({
                ...prev,
                legalDisclaimer: e.target.value,
              }))
            }
            aria-label="Legal and digital license disclaimer"
            className="w-full p-5 text-sm leading-relaxed bg-[#EFEAE2] border border-[#2B2420]/18 text-[#2B2420] focus:outline-none focus:border-[#2B2420]"
          />
        </section>
      </div>
    </main>
  );
}
