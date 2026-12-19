import { memo } from 'react';
import { Disc3, Hammer } from 'lucide-react';
import type { BrandTheme, FormPage } from '../../types/formPack';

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
  const PlaceholderEmblem = theme.mode === 'dark' ? Disc3 : Hammer;

  const renderBrandLogo = (sizeClass = 'w-10 h-10') =>
    theme.logoDataUrl ? (
      <img
        src={theme.logoDataUrl}
        alt={`${theme.companyName} logo`}
        className={`${sizeClass} object-contain shrink-0`}
      />
    ) : (
      <div
        className={`${sizeClass} flex items-center justify-center shrink-0 rounded-sm`}
        style={{
          backgroundColor: 'var(--card-header-bg)',
          color: 'var(--accent)',
          border: '1px solid color-mix(in srgb, var(--accent) 40%, transparent)',
        }}
      >
        <PlaceholderEmblem className="w-5 h-5" strokeWidth={1.75} />
      </div>
    );

  return (
    <>
              {/* 5 PAGE HEADER STYLES WITH INLINE TITLE/SUBTITLE EDITING */}
              {page.headerStyle === 'logo_split_header' && (
                <header
                  className="px-8 pt-7 pb-4 flex items-center justify-between gap-4 border-b"
                  style={{ borderColor: 'var(--border)' }}
                >
                  <div className="flex items-center gap-3 min-w-0">
                    {renderBrandLogo('w-10 h-10')}
                    <div className="min-w-0">
                      <p
                        className="text-[10px] font-extrabold uppercase tracking-wider truncate"
                        style={{ fontFamily: 'var(--font-heading)' }}
                      >
                        {theme.companyName}
                      </p>
                      <p
                        className="text-[7.8px] truncate mt-0.5"
                        style={{ color: 'var(--muted-text)' }}
                      >
                        {theme.contactLine}
                      </p>
                    </div>
                  </div>
                  <div
                    className="pl-3.5 text-right shrink-0 max-w-[46%]"
                    style={{ borderLeft: '3px solid var(--accent)' }}
                  >
                    <input
                      type="text"
                      value={page.title}
                      aria-label="Page title"
                      onChange={(e) => onUpdatePageMeta({ title: e.target.value })}
                      className="w-full text-right text-[16px] font-extrabold uppercase tracking-tight bg-transparent focus:outline-none focus:bg-amber-200/20"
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
                      className="w-full text-right text-[8px] mt-0.5 bg-transparent focus:outline-none focus:bg-amber-200/20"
                      style={{ color: 'var(--muted-text)' }}
                    />
                  </div>
                </header>
              )}

              {page.headerStyle === 'photo_hero_split' && (
                <header
                  className="relative px-8 py-6 overflow-hidden border-b-[3px]"
                  style={{
                    backgroundColor: 'var(--card-header-bg)',
                    color: 'var(--card-header-text)',
                    borderColor: 'var(--accent)',
                  }}
                >
                  {/* Right-side hero photo cleanly gradient-masked into dark left panel */}
                  <div
                    aria-hidden="true"
                    className="absolute inset-y-0 right-0 w-[56%] bg-cover bg-center"
                    style={
                      page.showHeroPhoto && theme.heroPhotoDataUrl
                        ? {
                            backgroundImage: `linear-gradient(90deg, var(--card-header-bg) 4%, color-mix(in srgb, var(--card-header-bg) 42%, transparent) 45%, rgba(0,0,0,0.18) 100%), url("${theme.heroPhotoDataUrl}")`,
                          }
                        : {
                            backgroundImage:
                              'linear-gradient(110deg, var(--card-header-bg) 18%, color-mix(in srgb, var(--accent) 42%, var(--card-header-bg)) 100%)',
                          }
                    }
                  />
                  <div className="relative z-10 flex items-center gap-3.5 max-w-[74%]">
                    {renderBrandLogo('w-11 h-11')}
                    <div className="min-w-0 flex-1 space-y-0.5">
                      <p
                        className="text-[8.5px] font-bold uppercase tracking-[0.18em]"
                        style={{ color: 'var(--accent)' }}
                      >
                        {theme.companyName}
                      </p>
                      <input
                        type="text"
                        value={page.title}
                        aria-label="Page title"
                        onChange={(e) => onUpdatePageMeta({ title: e.target.value })}
                        className="w-full text-[19px] font-bold tracking-tight leading-tight bg-transparent focus:outline-none focus:bg-white/10"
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
                        onChange={(e) =>
                          onUpdatePageMeta({
                            subtitle: e.target.value || undefined,
                          })
                        }
                        className="w-full text-[8.5px] opacity-85 bg-transparent focus:outline-none focus:bg-white/10"
                        style={{ color: 'var(--card-header-text)' }}
                      />
                      <p className="text-[7.5px] opacity-70 pt-0.5">{theme.contactLine}</p>
                    </div>
                  </div>
                </header>
              )}

              {page.headerStyle === 'dark_emblem_hero' && (
                <header
                  className="relative px-8 py-6 border-b-2 overflow-hidden flex items-center justify-between gap-4"
                  style={{
                    backgroundColor: '#0B1115',
                    borderColor: 'var(--accent)',
                    color: '#F4EFE8',
                  }}
                >
                  {page.showHeroPhoto && theme.heroPhotoDataUrl && (
                    <div
                      aria-hidden="true"
                      className="absolute inset-y-0 right-0 w-[48%] bg-cover bg-center"
                      style={{
                        backgroundImage: `linear-gradient(90deg, #0B1115 6%, rgba(11,17,21,0.45) 55%, rgba(11,17,21,0.2) 100%), url("${theme.heroPhotoDataUrl}")`,
                      }}
                    />
                  )}
                  <div className="relative z-10 flex items-center gap-3.5 flex-1 min-w-0 max-w-[78%]">
                    <div
                      className="w-11 h-11 rounded-full border-2 flex items-center justify-center shrink-0 overflow-hidden"
                      style={{ borderColor: 'var(--accent)', color: 'var(--accent)' }}
                    >
                      {theme.logoDataUrl ? (
                        <img
                          src={theme.logoDataUrl}
                          alt="Emblem"
                          className="w-8 h-8 object-contain"
                        />
                      ) : (
                        <PlaceholderEmblem className="w-5 h-5" strokeWidth={1.6} />
                      )}
                    </div>
                    <div className="min-w-0 flex-1">
                      <p
                        className="text-[8px] font-bold uppercase tracking-[0.2em]"
                        style={{ color: 'var(--accent)' }}
                      >
                        {theme.companyName}
                      </p>
                      <input
                        type="text"
                        value={page.title}
                        aria-label="Page title"
                        onChange={(e) => onUpdatePageMeta({ title: e.target.value })}
                        className="w-full text-[18px] font-bold tracking-tight bg-transparent text-[#F4EFE8] focus:outline-none focus:bg-white/10"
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
                        className="w-full text-[8px] text-[#9AA8B3] bg-transparent focus:outline-none focus:bg-white/10"
                      />
                    </div>
                  </div>
                </header>
              )}

              {page.headerStyle === 'compact_banner' && (
                <header className="px-8 pt-6 pb-2 text-center space-y-1">
                  <p
                    className="text-[8px] font-bold uppercase tracking-[0.2em]"
                    style={{ color: 'var(--muted-text)' }}
                  >
                    {theme.companyName}
                  </p>
                  <input
                    type="text"
                    value={page.title}
                    aria-label="Page title"
                    onChange={(e) => onUpdatePageMeta({ title: e.target.value })}
                    className="w-full text-center text-[18px] font-bold tracking-tight bg-transparent focus:outline-none focus:bg-amber-200/20"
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
                      onUpdatePageMeta({ subtitle: e.target.value || undefined })
                    }
                    className="w-full text-center text-[8px] bg-transparent focus:outline-none focus:bg-amber-200/20"
                    style={{ color: 'var(--muted-text)' }}
                  />
                  <div className="flex items-center gap-3 pt-1">
                    <div
                      className="flex-1 h-[1px]"
                      style={{ backgroundColor: 'var(--border)' }}
                    />
                    <PlaceholderEmblem
                      className="w-3.5 h-3.5 shrink-0"
                      style={{ color: 'var(--accent)' }}
                      strokeWidth={1.75}
                    />
                    <div
                      className="flex-1 h-[1px]"
                      style={{ backgroundColor: 'var(--border)' }}
                    />
                  </div>
                </header>
              )}

              {page.headerStyle === 'ribbon_title_bar' && (
                <header className="pt-6 pb-2">
                  <div className="px-8 pb-2.5 flex items-center gap-2.5">
                    {renderBrandLogo('w-8 h-8')}
                    <div>
                      <p
                        className="text-xs font-extrabold uppercase tracking-wider"
                        style={{ fontFamily: 'var(--font-heading)' }}
                      >
                        {theme.companyName}
                      </p>
                      <p
                        className="text-[7.5px]"
                        style={{ color: 'var(--muted-text)' }}
                      >
                        {theme.contactLine}
                      </p>
                    </div>
                  </div>
                  <div
                    className="mx-8 px-4 py-2 flex items-center justify-between gap-3 border-b-[3px]"
                    style={{
                      backgroundColor: 'var(--card-header-bg)',
                      color: 'var(--card-header-text)',
                      borderColor: 'var(--accent)',
                    }}
                  >
                    <input
                      type="text"
                      value={page.title}
                      aria-label="Page title"
                      onChange={(e) => onUpdatePageMeta({ title: e.target.value })}
                      className="flex-1 text-[13.5px] font-extrabold uppercase tracking-wider bg-transparent focus:outline-none focus:bg-white/10"
                      style={{
                        fontFamily: 'var(--font-heading)',
                        color: 'var(--card-header-text)',
                      }}
                    />
                  </div>
                </header>
              )}
    </>
  );
});
