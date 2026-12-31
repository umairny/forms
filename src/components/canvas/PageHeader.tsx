import { memo } from 'react';
import { buildHeaderChrome } from '../../lib/layout/chromeLayout';
import { useResolvedImageUrl } from '../../lib/storage/useResolvedImageUrl';
import type { BrandTheme, FormPage } from '../../types/formPack';
import { ChromeLayerView } from './ChromeLayer';

interface PageHeaderProps {
  page: FormPage;
  theme: BrandTheme;
  readOnly?: boolean;
  onUpdatePageMeta: (patch: Partial<Pick<FormPage, 'title' | 'subtitle'>>) => void;
}

/** Page header drawn from the shared chrome spec so it matches the HTML and PDF exports. */
export const PageHeader = memo(function PageHeader({
  page,
  theme,
  readOnly = false,
  onUpdatePageMeta,
}: PageHeaderProps) {
  const logoSrc = useResolvedImageUrl(theme.logoDataUrl);
  const heroSrc = useResolvedImageUrl(theme.heroPhotoDataUrl);

  return (
    <ChromeLayerView
      layer={buildHeaderChrome(page, theme)}
      logoSrc={logoSrc}
      heroSrc={page.showHeroPhoto ? heroSrc : null}
      companyName={theme.companyName}
      onEditText={
        readOnly
          ? undefined
          : (id, value) =>
              onUpdatePageMeta(id === 'title' ? { title: value } : { subtitle: value || undefined })
      }
    />
  );
});
