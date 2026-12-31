import { Check } from 'lucide-react';
import {
  PAGE_FOOTER_STYLE_OPTIONS,
  PAGE_HEADER_STYLE_OPTIONS,
  type BrandThemePalette,
  type PageFooterStyle,
  type PageHeaderStyle,
} from '../types/formPack';

function HeaderThumb({
  style,
  palette: p,
}: {
  style: PageHeaderStyle;
  palette: BrandThemePalette;
}) {
  return (
    <svg
      viewBox="0 0 120 34"
      className="w-full h-7 block rounded-[2px] border border-slate-200/80"
      aria-hidden="true"
    >
      <rect x="0" y="0" width="120" height="34" fill={p.pageBg} />
      {style === 'logo_split_header' && (
        <>
          <rect x="6" y="8" width="12" height="12" rx="1.5" fill={p.cardHeaderBg} />
          <rect x="21" y="10" width="24" height="3" fill={p.primaryText} opacity="0.85" />
          <rect x="21" y="15" width="18" height="2" fill={p.accent} />
          <rect x="52" y="7" width="1.5" height="18" fill={p.accent} />
          <rect x="58" y="10" width="44" height="4" fill={p.primaryText} opacity="0.9" />
          <rect x="58" y="17" width="32" height="2" fill={p.mutedText} opacity="0.7" />
          <rect x="0" y="32" width="120" height="1" fill={p.border} />
        </>
      )}
      {style === 'executive_letterhead' && (
        <>
          <rect x="0" y="0" width="120" height="3" fill={p.cardHeaderBg} />
          <rect x="0" y="3" width="36" height="1.5" fill={p.accent} />
          <rect x="6" y="7" width="9" height="9" rx="1" fill={p.cardHeaderBg} />
          <rect x="18" y="8" width="30" height="3" fill={p.primaryText} />
          <rect x="18" y="13" width="22" height="1.8" fill={p.accent} />
          <rect x="82" y="9" width="32" height="2" fill={p.mutedText} opacity="0.75" />
          <rect
            x="6"
            y="20"
            width="108"
            height="10"
            fill={p.cardBg}
            stroke={p.border}
            strokeWidth="0.6"
          />
          <rect x="6" y="20" width="2.5" height="10" fill={p.accent} />
          <rect x="12" y="23.5" width="42" height="3" fill={p.primaryText} />
        </>
      )}
      {style === 'split_card_header' && (
        <>
          <rect x="6" y="8" width="12" height="12" rx="1.5" fill={p.cardHeaderBg} />
          <rect x="21" y="10" width="28" height="3" fill={p.primaryText} />
          <rect x="21" y="15" width="22" height="2" fill={p.accent} />
          <rect
            x="62"
            y="6"
            width="52"
            height="20"
            fill={p.cardBg}
            stroke={p.border}
            strokeWidth="0.7"
          />
          <rect x="62" y="6" width="52" height="2.2" fill={p.accent} />
          <rect x="70" y="13" width="36" height="3.2" fill={p.primaryText} />
          <rect x="76" y="18.5" width="24" height="1.8" fill={p.mutedText} opacity="0.7" />
          <rect x="6" y="32" width="108" height="0.8" fill={p.border} />
        </>
      )}
      {style === 'editorial_masthead' && (
        <>
          <rect x="6" y="4" width="108" height="1.6" fill={p.cardHeaderBg} />
          <rect x="6" y="6.8" width="108" height="0.7" fill={p.accent} />
          <rect x="40" y="10" width="40" height="3" fill={p.primaryText} />
          <rect x="6" y="15.5" width="108" height="0.6" fill={p.border} />
          <rect x="28" y="19.5" width="64" height="4.5" fill={p.primaryText} />
          <rect x="42" y="26" width="36" height="2" fill={p.mutedText} opacity="0.7" />
          <rect x="6" y="31" width="108" height="1.4" fill={p.accent} />
        </>
      )}
      {style === 'photo_hero_split' && (
        <>
          <rect x="0" y="0" width="120" height="32" fill={p.cardHeaderBg} />
          <rect x="52" y="0" width="68" height="32" fill={p.accent} opacity="0.28" />
          <rect x="0" y="31.5" width="120" height="2.5" fill={p.accent} />
          <rect x="6" y="6" width="11" height="11" rx="1.5" fill={p.accent} opacity="0.7" />
          <rect x="20" y="8" width="34" height="3" fill={p.cardHeaderText} />
          <rect x="20" y="13" width="24" height="1.8" fill={p.accent} />
          <rect x="6" y="22" width="48" height="4" fill={p.cardHeaderText} />
        </>
      )}
      {style === 'dark_emblem_hero' && (
        <>
          <rect x="0" y="0" width="120" height="34" fill={p.cardHeaderBg} />
          <rect x="0" y="0" width="120" height="2" fill={p.accent} />
          <rect x="0" y="32" width="120" height="2" fill={p.accent} />
          <circle cx="60" cy="10" r="4.5" fill={p.accent} opacity="0.85" />
          <rect x="34" y="18" width="52" height="4" fill={p.cardHeaderText} />
          <rect x="44" y="24.5" width="32" height="2" fill={p.cardHeaderText} opacity="0.6" />
        </>
      )}
      {style === 'compact_banner' && (
        <>
          <rect x="0" y="0" width="120" height="31.5" fill={p.cardHeaderBg} />
          <rect x="0" y="31.5" width="120" height="2.5" fill={p.accent} />
          <rect x="6" y="8" width="11" height="11" rx="1.5" fill={p.accent} opacity="0.7" />
          <rect x="20" y="10" width="28" height="3" fill={p.cardHeaderText} />
          <rect x="20" y="15.5" width="20" height="1.8" fill={p.accent} />
          <rect x="74" y="10" width="40" height="3.8" fill={p.cardHeaderText} />
          <rect x="82" y="16.5" width="32" height="1.8" fill={p.cardHeaderText} opacity="0.65" />
        </>
      )}
      {style === 'ribbon_title_bar' && (
        <>
          <polygon points="0,0 86,0 78,33 0,33" fill={p.cardHeaderBg} />
          <polygon points="88,0 93,0 85,33 80,33" fill={p.accent} />
          <rect x="6" y="9" width="10" height="10" rx="1" fill={p.accent} opacity="0.75" />
          <rect x="19" y="11" width="44" height="3.8" fill={p.cardHeaderText} />
          <rect x="19" y="17" width="32" height="2" fill={p.accent} />
          <rect x="95" y="12" width="19" height="2.5" fill={p.primaryText} />
          <rect x="99" y="17" width="15" height="1.8" fill={p.mutedText} />
          <rect x="0" y="33" width="120" height="1" fill={p.border} />
        </>
      )}
      {style === 'minimal_line' && (
        <>
          <rect x="6" y="6" width="28" height="2" fill={p.accent} />
          <rect x="86" y="6" width="28" height="2" fill={p.mutedText} opacity="0.65" />
          <rect x="6" y="15" width="58" height="5" fill={p.primaryText} />
          <rect x="82" y="17" width="32" height="2.5" fill={p.mutedText} opacity="0.7" />
          <rect x="6" y="28" width="108" height="2" fill={p.accent} />
        </>
      )}
      {style === 'centered_classic' && (
        <>
          <circle cx="60" cy="8" r="4" fill={p.cardHeaderBg} />
          <rect x="44" y="14.5" width="32" height="2" fill={p.mutedText} />
          <rect x="30" y="19" width="60" height="4.2" fill={p.primaryText} />
          <rect x="6" y="28.5" width="108" height="1.5" fill={p.accent} />
          <rect x="6" y="31.2" width="108" height="0.8" fill={p.border} />
        </>
      )}
      {style === 'accent_block' && (
        <>
          <rect x="0" y="0" width="34" height="34" fill={p.cardHeaderBg} />
          <rect x="34" y="0" width="2" height="34" fill={p.accent} />
          <rect x="6" y="6" width="10" height="10" rx="1" fill={p.accent} opacity="0.8" />
          <rect x="6" y="21" width="22" height="2.5" fill={p.cardHeaderText} />
          <rect x="42" y="9" width="52" height="4" fill={p.primaryText} />
          <rect x="42" y="16" width="38" height="2" fill={p.mutedText} opacity="0.7" />
          <rect x="42" y="22" width="46" height="1.8" fill={p.mutedText} opacity="0.5" />
          <rect x="36" y="33" width="84" height="1" fill={p.border} />
        </>
      )}
    </svg>
  );
}

function FooterThumb({
  style,
  palette: p,
}: {
  style: PageFooterStyle;
  palette: BrandThemePalette;
}) {
  return (
    <svg
      viewBox="0 0 120 20"
      className="w-full h-4 block rounded-[2px] border border-slate-200/80"
      aria-hidden="true"
    >
      <rect x="0" y="0" width="120" height="20" fill={p.pageBg} />
      {style === 'motif_divider' && (
        <>
          <rect x="6" y="4" width="108" height="0.8" fill={p.border} />
          <polygon points="60,1.5 62.5,4 60,6.5 57.5,4" fill={p.accent} />
          <rect x="6" y="10" width="46" height="2.2" fill={p.mutedText} opacity="0.75" />
          <rect x="94" y="10" width="20" height="2.2" fill={p.primaryText} />
        </>
      )}
      {style === 'diagonal_wave' && (
        <>
          <rect x="6" y="3" width="108" height="0.8" fill={p.border} />
          <polygon points="0,13 28,13 33,20 0,20" fill={p.accent} />
          <polygon points="88,12 120,12 120,20 82,20" fill={p.cardHeaderBg} />
          <rect x="6" y="7" width="42" height="2" fill={p.mutedText} opacity="0.75" />
          <rect x="96" y="7" width="18" height="2" fill={p.primaryText} />
        </>
      )}
      {style === 'accent_bar_footer' && (
        <>
          <rect x="6" y="3" width="108" height="0.8" fill={p.border} />
          <rect x="6" y="3" width="22" height="2" fill={p.accent} />
          <rect x="6" y="10" width="46" height="2" fill={p.mutedText} opacity="0.75" />
          <rect
            x="90"
            y="7"
            width="24"
            height="8"
            fill={p.cardBg}
            stroke={p.accent}
            strokeWidth="0.6"
          />
          <rect x="95" y="10" width="14" height="2" fill={p.primaryText} />
        </>
      )}
      {style === 'brand_band_minimal' && (
        <>
          <rect x="0" y="2" width="120" height="18" fill={p.cardBg} />
          <rect x="0" y="2" width="120" height="0.8" fill={p.border} />
          <rect x="0" y="2" width="3" height="18" fill={p.accent} />
          <rect x="8" y="10" width="48" height="2.2" fill={p.mutedText} />
          <rect x="96" y="10" width="18" height="2.2" fill={p.primaryText} />
        </>
      )}
      {style === 'signature_confidential' && (
        <>
          <rect x="6" y="3" width="108" height="0.8" fill={p.border} />
          <rect x="6" y="10" width="32" height="2.2" fill={p.accent} />
          <rect x="46" y="10" width="28" height="2" fill={p.mutedText} opacity="0.7" />
          <rect x="96" y="10" width="18" height="2.2" fill={p.primaryText} />
        </>
      )}
      {style === 'simple_line' && (
        <>
          <rect x="6" y="4" width="108" height="0.8" fill={p.border} />
          <rect x="6" y="10" width="46" height="2" fill={p.mutedText} opacity="0.75" />
          <rect x="96" y="10" width="18" height="2" fill={p.primaryText} />
        </>
      )}
      {style === 'centered_minimal' && (
        <>
          <rect x="6" y="4" width="108" height="0.8" fill={p.border} />
          <rect x="34" y="10" width="52" height="2.2" fill={p.mutedText} opacity="0.8" />
        </>
      )}
      {style === 'page_number_only' && (
        <rect x="96" y="9" width="18" height="2.2" fill={p.primaryText} />
      )}
      {style === 'contact_strip' && (
        <>
          <rect x="0" y="2" width="120" height="18" fill={p.cardHeaderBg} />
          <rect x="0" y="2" width="120" height="1.6" fill={p.accent} />
          <rect x="6" y="10" width="48" height="2.2" fill={p.cardHeaderText} opacity="0.9" />
          <rect x="96" y="10" width="18" height="2.2" fill={p.cardHeaderText} />
        </>
      )}
      {style === 'none' && (
        <text
          x="60"
          y="13"
          textAnchor="middle"
          fontSize="6.5"
          fill={p.mutedText}
          fontFamily="sans-serif"
        >
          No footer
        </text>
      )}
    </svg>
  );
}

export function HeaderStylePicker({
  value,
  palette,
  totalPages = 1,
  onChange,
  onApplyAll,
}: {
  value: PageHeaderStyle;
  palette: BrandThemePalette;
  totalPages?: number;
  onChange: (style: PageHeaderStyle) => void;
  onApplyAll?: (style: PageHeaderStyle) => void;
}) {
  return (
    <div className="space-y-1.5">
      <div className="flex items-center justify-between gap-2">
        <span className="text-xs font-medium text-slate-700">Header Style</span>
        {totalPages > 1 && onApplyAll && (
          <button
            type="button"
            onClick={() => onApplyAll(value)}
            className="text-[10.5px] text-slate-500 hover:text-slate-900 underline cursor-pointer"
          >
            Apply to all {totalPages}
          </button>
        )}
      </div>
      <div className="grid grid-cols-2 gap-1 max-h-44 overflow-y-auto pr-0.5">
        {PAGE_HEADER_STYLE_OPTIONS.map((opt) => {
          const active = opt.value === value;
          return (
            <button
              key={opt.value}
              type="button"
              onClick={() => onChange(opt.value)}
              title={opt.hint}
              aria-pressed={active}
              className={`text-left p-1 rounded border transition-colors cursor-pointer ${
                active
                  ? 'border-slate-900 bg-slate-50 ring-1 ring-slate-900'
                  : 'border-slate-200 bg-white hover:border-slate-400'
              }`}
            >
              <HeaderThumb style={opt.value} palette={palette} />
              <div className="mt-0.5 flex items-center justify-between gap-1 px-0.5">
                <span className="text-[10px] font-medium text-slate-800 truncate">{opt.label}</span>
                {active && (
                  <Check className="w-2.5 h-2.5 text-slate-900 shrink-0" strokeWidth={2.5} />
                )}
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
}

export function FooterStylePicker({
  value,
  palette,
  totalPages = 1,
  onChange,
  onApplyAll,
}: {
  value: PageFooterStyle;
  palette: BrandThemePalette;
  totalPages?: number;
  onChange: (style: PageFooterStyle) => void;
  onApplyAll?: (style: PageFooterStyle) => void;
}) {
  return (
    <div className="space-y-1.5">
      <div className="flex items-center justify-between gap-2">
        <span className="text-xs font-medium text-slate-700">Footer Style</span>
        {totalPages > 1 && onApplyAll && (
          <button
            type="button"
            onClick={() => onApplyAll(value)}
            className="text-[10.5px] text-slate-500 hover:text-slate-900 underline cursor-pointer"
          >
            Apply to all {totalPages}
          </button>
        )}
      </div>
      <div className="grid grid-cols-2 gap-1 max-h-40 overflow-y-auto pr-0.5">
        {PAGE_FOOTER_STYLE_OPTIONS.map((opt) => {
          const active = opt.value === value;
          return (
            <button
              key={opt.value}
              type="button"
              onClick={() => onChange(opt.value)}
              title={opt.hint}
              aria-pressed={active}
              className={`text-left p-1 rounded border transition-colors cursor-pointer ${
                active
                  ? 'border-slate-900 bg-slate-50 ring-1 ring-slate-900'
                  : 'border-slate-200 bg-white hover:border-slate-400'
              }`}
            >
              <FooterThumb style={opt.value} palette={palette} />
              <div className="mt-0.5 flex items-center justify-between gap-1 px-0.5">
                <span className="text-[10px] font-medium text-slate-800 truncate">{opt.label}</span>
                {active && (
                  <Check className="w-2.5 h-2.5 text-slate-900 shrink-0" strokeWidth={2.5} />
                )}
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
}
