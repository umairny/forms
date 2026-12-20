import { describe, expect, it } from 'vitest';
import { STARTER_PRESETS } from '../../data/seedPacks';
import { PAGE_FOOTER_STYLES, PAGE_HEADER_STYLES } from '../../types/formPack';
import { buildHtml } from '../exporters/exportHtml';
import { buildFooterChrome, buildHeaderChrome } from './chromeLayout';
import { FOOTER_HEIGHT_PT, HEADER_HEIGHT_PT } from './documentLayout';

describe('chromeLayout', () => {
  const basePack = STARTER_PRESETS[0]!;
  const basePage = basePack.pages[0]!;

  it('builds a valid header chrome layer and HTML for every header style', () => {
    for (const style of PAGE_HEADER_STYLES) {
      const page = { ...basePage, headerStyle: style };
      const layer = buildHeaderChrome(page, basePack.theme);
      expect(layer.height).toBe(HEADER_HEIGHT_PT[style]);
      expect(layer.nodes.length).toBeGreaterThan(0);
      expect(layer.nodes.some((n) => n.kind === 'text' && n.id === 'title')).toBe(true);

      const html = buildHtml({ ...basePack, pages: [page] });
      expect(html).toContain('ff-chrome-header');
      expect(html).toContain(`height:${HEADER_HEIGHT_PT[style]}pt`);
    }
  });

  it('builds a valid footer chrome layer and HTML for every footer style', () => {
    for (const style of PAGE_FOOTER_STYLES) {
      const page = { ...basePage, footerStyle: style };
      const layer = buildFooterChrome(page, basePack.theme, 0, 2);
      if (style === 'none') {
        expect(layer).toBeNull();
      } else {
        expect(layer).not.toBeNull();
        expect(layer!.height).toBe(FOOTER_HEIGHT_PT);
        expect(layer!.nodes.length).toBeGreaterThan(0);
        const html = buildHtml({ ...basePack, pages: [page] });
        expect(html).toContain('ff-chrome-footer');
      }
    }
  });
});
