import { describe, expect, it } from 'vitest';
import { SEED_FORM_PACKS } from '../../data/seedPacks';
import type { FormPack } from '../../types/formPack';
import { buildHtml } from './exportHtml';

const clone = (): FormPack => structuredClone(SEED_FORM_PACKS[0]!);

/** The page markup only (CSS and scripts excluded) so snapshots stay reviewable. */
function pageMarkup(html: string): string {
  const start = html.indexOf('<article');
  const end = html.lastIndexOf('</article>') + '</article>'.length;
  return html.slice(start, end);
}

describe('buildHtml', () => {
  it('produces a complete document with one sheet per page', () => {
    const pack = clone();
    const html = buildHtml(pack);
    expect(html.startsWith('<!DOCTYPE html>')).toBe(true);
    expect(html.match(/class="ff-sheet/g)).toHaveLength(pack.pages.length);
  });

  it('matches the golden page markup for the first seed page', () => {
    const pack = clone();
    pack.pages = pack.pages.slice(0, 1);
    expect(pageMarkup(buildHtml(pack))).toMatchSnapshot();
  });

  it('escapes user-controlled text', () => {
    const pack = clone();
    pack.theme.companyName = '<script>alert(1)</script>';
    pack.name = '"><img src=x onerror=alert(1)>';
    const html = buildHtml(pack);
    expect(html).not.toContain('<script>alert(1)</script>');
    expect(html).not.toContain('<img src=x onerror');
  });

  it('only emits radius variables when radii are set', () => {
    const pack = clone();
    delete pack.theme.blockRadius;
    delete pack.theme.inputRadius;
    expect(buildHtml(pack)).not.toContain('--block-radius:');

    pack.theme.blockRadius = 12;
    pack.theme.inputRadius = 8;
    const html = buildHtml(pack);
    // 12px / 8px on the 612px-wide preview == 9px / 6px on the 816px-wide HTML page
    expect(html).toContain('--block-radius:9px');
    expect(html).toContain('--input-radius:6px');
  });

  it('renders A4 Landscape dimensions, watermark, and required/currency fields', () => {
    const pack = clone();
    pack.pages[0]!.size = 'a4';
    pack.pages[0]!.orientation = 'landscape';
    pack.pages[0]!.marginPreset = 'narrow';
    pack.pages[0]!.densityScale = 'compact';
    pack.pages[0]!.watermark = 'CONFIDENTIAL';
    const firstBlock = pack.pages[0]!.rows[0]!.columns[0]!.cards[0]!.blocks[0]!;
    if (firstBlock.type === 'field_grid' && firstBlock.fields[0]) {
      firstBlock.fields[0].required = true;
      firstBlock.fields[0].type = 'currency';
      firstBlock.fields[0].placeholder = '$250.00';
    }

    const html = buildHtml(pack);
    expect(html).toContain('width:842pt;min-height:595pt');
    expect(html).toContain('class="ff-watermark"');
    expect(html).toContain('CONFIDENTIAL');
    expect(html).toContain('required');
    expect(html).toContain('inputmode="decimal"');
    expect(html).toContain('placeholder="$250.00"');
    expect(html).toContain('id="ffSaveDataBtn"');
    expect(html).toContain('id="ffLoadDataBtn"');

    // Corner rubber stamp & tiled watermark variants
    pack.pages[0]!.watermark = 'APPROVED';
    pack.pages[0]!.watermarkStyle = {
      variant: 'stamp_top_right',
      color: '#047857',
      opacity: 0.36,
      framed: true,
    };
    const stampHtml = buildHtml(pack);
    expect(stampHtml).toContain('ff-watermark is-stamp');
    expect(stampHtml).toContain('#047857');

    pack.pages[0]!.watermarkStyle = { variant: 'tiled', size: 'sm' };
    pack.pages[0]!.verticalLayout = 'stretch';
    pack.pages[0]!.rowGapPt = 20;
    const tiledHtml = buildHtml(pack);
    expect(tiledHtml).toContain('ff-watermark is-tiled');
    expect(tiledHtml).toContain('class="ff-body is-v-stretch"');
    expect(tiledHtml).toContain('gap:20pt');
  });
});
