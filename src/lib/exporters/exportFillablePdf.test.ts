import { readFile } from 'node:fs/promises';
import path from 'node:path';
import { PDFCheckBox, PDFDocument, PDFName, PDFTextField } from 'pdf-lib';
import { describe, expect, it } from 'vitest';
import { STARTER_PRESETS } from '../../data/seedPacks';
import type { FormPack } from '../../types/formPack';
import { buildFillablePdf, type FontLoader } from './exportFillablePdf';

const clone = (i = 0): FormPack => structuredClone(STARTER_PRESETS[i]!);

// Load the real bundled fonts from disk so tests exercise font embedding.
const diskFonts: FontLoader = async (url) => {
  const file = path.join(process.cwd(), 'public', url);
  const buf = await readFile(file);
  return buf.buffer.slice(buf.byteOffset, buf.byteOffset + buf.byteLength) as ArrayBuffer;
};

const failingFonts: FontLoader = async () => {
  throw new Error('offline');
};

async function load(bytes: Uint8Array) {
  return PDFDocument.load(bytes);
}

describe('buildFillablePdf', () => {
  it.each(STARTER_PRESETS.map((p, i) => [p.name, i] as const))(
    'builds a valid PDF with one letter page per form page: %s',
    async (_name, i) => {
      const pack = clone(i);
      const doc = await load(await buildFillablePdf(pack, { fontLoader: diskFonts }));
      expect(doc.getPageCount()).toBe(pack.pages.length);
      for (const page of doc.getPages()) {
        expect(page.getSize()).toEqual({ width: 612, height: 792 });
      }
    },
    30_000,
  );

  it('creates uniquely named, fillable fields', async () => {
    const doc = await load(await buildFillablePdf(clone(), { fontLoader: diskFonts }));
    const fields = doc.getForm().getFields();
    expect(fields.length).toBeGreaterThan(0);
    const names = fields.map((f) => f.getName());
    expect(new Set(names).size).toBe(names.length);
    for (const f of fields) {
      expect(f instanceof PDFTextField || f instanceof PDFCheckBox).toBe(true);
    }
  }, 30_000);

  it('keeps the field-name contract stable (golden)', async () => {
    const doc = await load(await buildFillablePdf(clone(), { fontLoader: diskFonts }));
    const names = doc
      .getForm()
      .getFields()
      .map((f) => f.getName());
    expect(names).toMatchSnapshot();
  }, 30_000);

  it('falls back to built-in fonts when font files cannot be loaded', async () => {
    const doc = await load(await buildFillablePdf(clone(), { fontLoader: failingFonts }));
    expect(doc.getPageCount()).toBeGreaterThan(0);
    expect(doc.getForm().getFields().length).toBeGreaterThan(0);
  }, 30_000);

  it('renders corner radius without changing the field set', async () => {
    const square = clone();
    square.theme.blockRadius = 0;
    square.theme.inputRadius = 0;
    const round = clone();
    round.theme.blockRadius = 14;
    round.theme.inputRadius = 14;
    round.theme.inputStyle = 'bordered_cell';
    square.theme.inputStyle = 'bordered_cell';

    const a = await load(await buildFillablePdf(square, { fontLoader: diskFonts }));
    const b = await load(await buildFillablePdf(round, { fontLoader: diskFonts }));
    const namesA = a
      .getForm()
      .getFields()
      .map((f) => f.getName());
    const namesB = b
      .getForm()
      .getFields()
      .map((f) => f.getName());
    expect(namesB).toEqual(namesA);
  }, 60_000);

  it('supports A4 Landscape page size, watermark, required fields, and quote auto-calculations', async () => {
    const invoicePreset = STARTER_PRESETS.find((p) => p.id === 'preset-invoice')!;
    const pack: FormPack = structuredClone(invoicePreset);
    pack.pages[0]!.size = 'a4';
    pack.pages[0]!.orientation = 'landscape';
    pack.pages[0]!.watermark = 'DRAFT';

    // Mark first field_grid item as required
    for (const row of pack.pages[0]!.rows) {
      for (const col of row.columns) {
        for (const card of col.cards) {
          for (const blk of card.blocks) {
            if (blk.type === 'field_grid' && blk.fields[0]) {
              blk.fields[0].required = true;
            }
          }
        }
      }
    }

    const doc = await load(await buildFillablePdf(pack, { fontLoader: diskFonts }));
    const { width, height } = doc.getPage(0).getSize();
    expect(Math.round(width)).toBe(842);
    expect(Math.round(height)).toBe(595);

    // Quote & Invoice has line items + totals_stack, so AcroForm /CO should be populated
    const co = doc.getForm().acroForm.dict.get(PDFName.of('CO'));
    expect(co).toBeDefined();
  }, 30_000);
});
