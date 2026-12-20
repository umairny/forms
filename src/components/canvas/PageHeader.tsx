import { memo } from 'react';
import { DOCUMENT_LAYOUT, HEADER_HEIGHT_PT } from '../../lib/layout/documentLayout';
import type { BrandTheme, FormPage } from '../../types/formPack';
import { useResolvedImageUrl } from '../../lib/storage/useResolvedImageUrl';

interface PageHeaderProps {
  page: FormPage;
  theme: BrandTheme;
  onUpdatePageMeta: (patch: Partial<Pick<FormPage, 'title' | 'subtitle'>>) => void;
}

export const PageHeader = memo(function PageHeader({
  page,
  theme,
  onUpdatePageMeta,
}: PageHeaderProps) {
  const logoSrc = useResolvedImageUrl(theme.logoDataUrl);
  const heroSrc = useResolvedImageUrl(theme.heroPhotoDataUrl);

  const renderBrandLogo = (sizeClass = 'w-10 h-10', onDark = false) =>
    logoSrc ? (
      <img
        src={logoSrc}
        alt={`${theme.companyName} logo`}
        className={`${sizeClass} object-contain shrink-0`}
      />
    ) : (
      <div
        className={`${sizeClass} flex items-center justify-center shrink-0 rounded-md`}
        style={{
          backgroundColor: onDark ? 'rgba(255,255,255,0.08)' : 'var(--card-header-bg)',
          border: '1.5px solid var(--accent)',
        }}
      >
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" aria-hidden="true">
          <path d="M12 3L21 12L12 21L3 12L12 3Z" stroke="var(--accent)" strokeWidth="2" />
          <circle cx="12" cy="12" r="2.4" fill={onDark ? 'var(--accent)' : '#FFFFFF'} />
        </svg>
      </div>
    );

  return (
    <>
      {/* 5 PAGE HEADER STYLES WITH INLINE TITLE/SUBTITLE EDITING */}
      {page.headerStyle === 'logo_split_header' && (
        <header
          className="flex items-center gap-3.5 border-b"
          style={{
            minHeight: HEADER_HEIGHT_PT.logo_split_header,
            padding: `12px ${DOCUMENT_LAYOUT.marginXPt}px 10px`,
            borderColor: 'var(--border)',
          }}
        >
          <div className="flex items-center gap-2.5 w-[44%] shrink-0 min-w-0">
            {renderBrandLogo('w-9 h-9', theme.mode === 'dark')}
            <div className="min-w-0 flex-1">
              <p
                className="text-[11px] font-extrabold uppercase tracking-wider leading-tight truncate"
                style={{ fontFamily: 'var(--font-heading)', color: 'var(--primary-text)' }}
              >
                {theme.companyName}
              </p>
              {theme.tagline && (
                <p
                  className="text-[7px] font-semibold truncate mt-0.5"
                  style={{ color: 'var(--accent)' }}
                >
                  {theme.tagline}
                </p>
              )}
              {theme.contactLine && (
                <p className="text-[6.5px] truncate mt-0.5" style={{ color: 'var(--muted-text)' }}>
                  {theme.contactLine}
                </p>
              )}
            </div>
          </div>
          <div
            aria-hidden="true"
            className="w-[2.5px] h-11 shrink-0"
            style={{ backgroundColor: 'var(--accent)' }}
          />
          <div className="flex-1 min-w-0">
            <input
              type="text"
              value={page.title}
              aria-label="Page title"
              onChange={(e) => onUpdatePageMeta({ title: e.target.value })}
              className="w-full text-left text-[13.5px] font-extrabold uppercase tracking-wide leading-tight bg-transparent focus:outline-none focus:bg-amber-200/20"
              style={{
                fontFamily: 'var(--font-heading)',
                color: 'var(--primary-text)',
              }}
            />
            <input
              type="text"
              value={page.subtitle ?? ''}
              placeholder="Add subtitle…"
              aria-label="Page subtitle"
              onChange={(e) =>
                onUpdatePageMeta({
                  subtitle: e.target.value || undefined,
                })
              }
              className="w-full text-left text-[8px] mt-0.5 bg-transparent focus:outline-none focus:bg-amber-200/20"
              style={{ color: 'var(--muted-text)' }}
            />
          </div>
        </header>
      )}

      {page.headerStyle === 'photo_hero_split' && (
        <header
          className="relative overflow-hidden border-b-[3px] flex flex-col justify-between"
          style={{
            minHeight: HEADER_HEIGHT_PT.photo_hero_split,
            padding: `13px ${DOCUMENT_LAYOUT.marginXPt}px 11px`,
            backgroundColor: theme.mode === 'dark' ? '#0C1318' : 'var(--card-header-bg)',
            color: '#FFFFFF',
            borderColor: 'var(--accent)',
          }}
        >
          {/* Right-side hero photo cleanly gradient-masked into dark left panel */}
          <div
            aria-hidden="true"
            className="absolute inset-y-0 right-0 w-[62%] bg-cover bg-center"
            style={
              page.showHeroPhoto && heroSrc
                ? {
                    backgroundImage: `linear-gradient(90deg, ${theme.mode === 'dark' ? '#0C1318' : 'var(--card-header-bg)'} 4%, color-mix(in srgb, ${theme.mode === 'dark' ? '#0C1318' : 'var(--card-header-bg)'} 42%, transparent) 48%, rgba(0,0,0,0.18) 100%), url("${heroSrc}")`,
                  }
                : {
                    backgroundImage: `linear-gradient(110deg, ${theme.mode === 'dark' ? '#0C1318' : 'var(--card-header-bg)'} 18%, color-mix(in srgb, var(--accent) 40%, ${theme.mode === 'dark' ? '#0C1318' : 'var(--card-header-bg)'}) 100%)`,
                  }
            }
          />
          <div className="relative z-10 space-y-1.5">
            <div className="flex items-center gap-2.5 min-w-0">
              {renderBrandLogo('w-9 h-9', true)}
              <div className="min-w-0 flex-1">
                <p
                  className="text-[12px] font-extrabold uppercase tracking-wider text-white leading-tight truncate"
                  style={{ fontFamily: 'var(--font-heading)' }}
                >
                  {theme.companyName}
                </p>
                {theme.tagline && (
                  <p
                    className="text-[7.2px] font-semibold truncate mt-0.5"
                    style={{ color: 'var(--accent)' }}
                  >
                    {theme.tagline}
                  </p>
                )}
              </div>
            </div>
            {theme.contactLine && (
              <p className="text-[6.8px] text-white/75 truncate">{theme.contactLine}</p>
            )}
          </div>
          <div className="relative z-10 flex items-baseline justify-between gap-3 pt-2">
            <input
              type="text"
              value={page.title}
              aria-label="Page title"
              onChange={(e) => onUpdatePageMeta({ title: e.target.value })}
              className="flex-1 min-w-0 text-[13.5px] font-extrabold uppercase tracking-wide leading-tight bg-transparent text-white focus:outline-none focus:bg-white/10"
              style={{ fontFamily: 'var(--font-heading)' }}
            />
            <input
              type="text"
              value={page.subtitle ?? ''}
              placeholder="Add subtitle…"
              aria-label="Page subtitle"
              onChange={(e) =>
                onUpdatePageMeta({
                  subtitle: e.target.value || undefined,
                })
              }
              className="w-[42%] text-right text-[7.5px] font-semibold bg-transparent focus:outline-none focus:bg-white/10"
              style={{ color: 'var(--accent)' }}
            />
          </div>
        </header>
      )}

      {page.headerStyle === 'dark_emblem_hero' && (
        <header
          className="relative border-b-2 overflow-hidden text-center flex flex-col justify-center"
          style={{
            minHeight: HEADER_HEIGHT_PT.dark_emblem_hero,
            padding: `12px ${DOCUMENT_LAYOUT.marginXPt}px 10px`,
            backgroundColor: theme.mode === 'dark' ? '#0B1217' : 'var(--card-header-bg)',
            borderColor: 'var(--accent)',
            color: '#F4EFE8',
          }}
        >
          <div
            aria-hidden="true"
            className="absolute top-0 inset-x-0 h-[3px]"
            style={{ backgroundColor: 'var(--accent)' }}
          />
          {page.showHeroPhoto && heroSrc && (
            <div
              aria-hidden="true"
              className="absolute inset-0 bg-cover bg-center opacity-25"
              style={{
                backgroundImage: `url("${heroSrc}")`,
              }}
            />
          )}
          <div
            aria-hidden="true"
            className="absolute inset-0 pointer-events-none"
            style={{
              background:
                'radial-gradient(circle at 50% 24%, color-mix(in srgb, var(--accent) 22%, transparent), transparent 62%)',
            }}
          />
          <div className="relative z-10 flex flex-col items-center gap-1">
            {renderBrandLogo('w-7 h-7', true)}
            <p
              className="text-[8px] font-bold uppercase tracking-[0.18em] mt-0.5"
              style={{ color: 'var(--accent)' }}
            >
              {theme.companyName}
            </p>
            <input
              type="text"
              value={page.title}
              aria-label="Page title"
              onChange={(e) => onUpdatePageMeta({ title: e.target.value })}
              className="w-full text-center text-[17px] font-extrabold uppercase tracking-wide bg-transparent text-white focus:outline-none focus:bg-white/10"
              style={{ fontFamily: 'var(--font-heading)' }}
            />
            <input
              type="text"
              value={page.subtitle ?? ''}
              placeholder={theme.contactLine || 'Add subtitle…'}
              aria-label="Page subtitle"
              onChange={(e) =>
                onUpdatePageMeta({
                  subtitle: e.target.value || undefined,
                })
              }
              className="w-full text-center text-[8px] text-white/75 placeholder:text-white/65 bg-transparent focus:outline-none focus:bg-white/10"
            />
          </div>
        </header>
      )}

      {page.headerStyle === 'compact_banner' && (
        <header
          className="border-b-[3px] flex items-center justify-between gap-4"
          style={{
            minHeight: HEADER_HEIGHT_PT.compact_banner,
            padding: `10px ${DOCUMENT_LAYOUT.marginXPt}px 9px`,
            backgroundColor: 'var(--card-header-bg)',
            color: 'var(--card-header-text)',
            borderColor: 'var(--accent)',
          }}
        >
          <div className="flex items-center gap-2.5 min-w-0">
            {renderBrandLogo('w-8 h-8', true)}
            <div className="min-w-0">
              <p
                className="text-[11px] font-extrabold uppercase tracking-wider truncate"
                style={{ fontFamily: 'var(--font-heading)', color: 'var(--card-header-text)' }}
              >
                {theme.companyName}
              </p>
              <p className="text-[7.5px] font-semibold truncate" style={{ color: 'var(--accent)' }}>
                {theme.tagline}
              </p>
            </div>
          </div>
          <div className="text-right shrink-0 max-w-[52%]">
            <input
              type="text"
              value={page.title}
              aria-label="Page title"
              onChange={(e) => onUpdatePageMeta({ title: e.target.value })}
              className="w-full text-right text-[13px] font-extrabold uppercase tracking-wide bg-transparent focus:outline-none focus:bg-white/10"
              style={{
                fontFamily: 'var(--font-heading)',
                color: 'var(--card-header-text)',
              }}
            />
            <input
              type="text"
              value={page.subtitle ?? ''}
              placeholder="Add subtitle…"
              aria-label="Page subtitle"
              onChange={(e) => onUpdatePageMeta({ subtitle: e.target.value || undefined })}
              className="w-full text-right text-[7.5px] opacity-80 bg-transparent focus:outline-none focus:bg-white/10"
              style={{ color: 'var(--card-header-text)' }}
            />
          </div>
        </header>
      )}

      {page.headerStyle === 'ribbon_title_bar' && (
        <header
          className="relative flex items-stretch border-b overflow-hidden"
          style={{
            minHeight: HEADER_HEIGHT_PT.ribbon_title_bar,
            borderColor: 'var(--border)',
          }}
        >
          <div
            className="flex items-center gap-2.5 pl-8 pr-8 py-3 shrink-0"
            style={{
              width: '70%',
              backgroundColor: 'var(--card-header-bg)',
              color: 'var(--card-header-text)',
              clipPath: 'polygon(0 0, 100% 0, calc(100% - 22px) 100%, 0 100%)',
            }}
          >
            {renderBrandLogo('w-7 h-7', true)}
            <div className="min-w-0 flex-1 pr-3">
              <input
                type="text"
                value={page.title}
                aria-label="Page title"
                onChange={(e) => onUpdatePageMeta({ title: e.target.value })}
                className="w-full text-[13px] font-extrabold uppercase tracking-wide bg-transparent focus:outline-none focus:bg-white/10"
                style={{
                  fontFamily: 'var(--font-heading)',
                  color: 'var(--card-header-text)',
                }}
              />
              <input
                type="text"
                value={page.subtitle ?? ''}
                placeholder={`${theme.companyName} · ${theme.tagline}`}
                aria-label="Page subtitle"
                onChange={(e) => onUpdatePageMeta({ subtitle: e.target.value || undefined })}
                className="w-full text-[7.5px] font-semibold bg-transparent focus:outline-none focus:bg-white/10"
                style={{ color: 'var(--accent)' }}
              />
            </div>
          </div>
          <div
            aria-hidden="true"
            className="w-3.5 shrink-0 -ml-3.5"
            style={{
              backgroundColor: 'var(--accent)',
              clipPath: 'polygon(55% 0, 100% 0, 45% 100%, 0 100%)',
            }}
          />
          <div className="flex-1 flex flex-col justify-center items-end pr-8 pl-2 py-2 min-w-0 text-right">
            <p
              className="text-[8.5px] font-extrabold uppercase tracking-wider truncate max-w-full"
              style={{ fontFamily: 'var(--font-heading)', color: 'var(--primary-text)' }}
            >
              {theme.companyName}
            </p>
            {theme.contactLine && (
              <p
                className="text-[7px] truncate max-w-full mt-0.5"
                style={{ color: 'var(--muted-text)' }}
              >
                {theme.contactLine.split(/[|·]/)[0]?.trim() ?? theme.contactLine}
              </p>
            )}
          </div>
        </header>
      )}
    </>
  );
});
