import { describe, expect, it } from 'vitest';
import {
  FORM_PACK_PRESETS,
  createDefaultFormBlock,
  createDefaultSectionCard,
} from '../data/formPackPresets';
import { SEED_FORM_PACKS, STARTER_PRESETS } from '../data/seedPacks';
import type { FormPack, FormPage, GridRow } from '../types/formPack';
import {
  activeIndexAfterReorder,
  appendBlock,
  appendRow,
  applyThemePreset,
  changeRowSplit,
  clonePageWithFreshIds,
  deleteCard,
  deleteCardsByIds,
  deletePageAt,
  deleteRow,
  duplicateCard,
  findCard,
  insertCardsAt,
  insertPage,
  isValidReorder,
  moveCard,
  moveCardTo,
  moveRow,
  removeBlockAt,
  reorderPages,
  setPageMode,
  updateBlockAt,
  updateCard,
  updatePackById,
  updatePackTheme,
  updatePageAt,
} from './packOps';

const clonePack = (i = 0): FormPack => structuredClone(STARTER_PRESETS[i] ?? SEED_FORM_PACKS[0]!);

function makeTwoCardPage(): FormPage {
  const c1 = { ...createDefaultSectionCard('Card A'), id: 'c1' };
  const c2 = { ...createDefaultSectionCard('Card B'), id: 'c2' };
  const c3 = { ...createDefaultSectionCard('Card C'), id: 'c3' };
  const rows: GridRow[] = [
    { id: 'r1', columns: [{ colSpan: 12, cards: [c1, c2] }] },
    {
      id: 'r2',
      columns: [
        { colSpan: 6, cards: [c3] },
        { colSpan: 6, cards: [{ ...createDefaultSectionCard('Card D'), id: 'c4' }] },
      ],
    },
  ];
  return { ...clonePack().pages[0]!, id: 'p1', rows };
}

describe('page operations', () => {
  it('reorders pages and computes the new active index', () => {
    const base = clonePack();
    const p1 = base.pages[0]!;
    const p2: FormPage = { ...structuredClone(p1), id: 'p2', title: 'Page 2' };
    const p3: FormPage = { ...structuredClone(p1), id: 'p3', title: 'Page 3' };
    const pack: FormPack = { ...base, pages: [p1, p2, p3] };
    const ids = pack.pages.map((p) => p.id);

    const moved = reorderPages(pack, 0, 2);
    expect(moved.pages.map((p) => p.id)).toEqual([ids[1], ids[2], ids[0]]);
    expect(activeIndexAfterReorder(0, 0, 2)).toBe(2);
    expect(activeIndexAfterReorder(1, 0, 2)).toBe(0);
    expect(activeIndexAfterReorder(2, 2, 0)).toBe(0);
    expect(activeIndexAfterReorder(1, 2, 0)).toBe(2);
    expect(isValidReorder(3, 1, 1)).toBe(false);
    expect(isValidReorder(3, -1, 1)).toBe(false);
  });

  it('inserts and deletes pages, never deleting the last page', () => {
    const pack = clonePack();
    const firstPage = pack.pages[0]!;
    const copy = clonePageWithFreshIds(firstPage, (p) => `fresh_${p}`);
    expect(copy.id).toBe('fresh_page');
    expect(copy.title).toContain('(Copy)');
    expect(copy.rows[0]!.id).toBe('fresh_row');
    expect(copy.rows[0]!.columns[0]!.cards[0]!.id).toBe('fresh_card');

    const added = insertPage(pack, copy, 1);
    expect(added.pages[1]!.id).toBe('fresh_page');

    const deleted = deletePageAt(added, 1);
    expect(deleted.pages.length).toBe(pack.pages.length);

    const single: FormPack = { ...pack, pages: [firstPage] };
    expect(deletePageAt(single, 0).pages).toHaveLength(1);
  });

  it('updates pack by id and page by index immutably', () => {
    const packs = [clonePack(0), clonePack(1)];
    const updated = updatePackById(packs, packs[0]!.id, (p) =>
      updatePageAt(p, 0, (pg) => ({ ...pg, title: 'Renamed' })),
    );
    expect(updated[0]!.pages[0]!.title).toBe('Renamed');
    expect(packs[0]!.pages[0]!.title).not.toBe('Renamed');
    expect(updated[1]).toBe(packs[1]);
  });
});

describe('row operations', () => {
  it('appends, moves, and deletes rows', () => {
    const page = makeTwoCardPage();
    const extra: GridRow = { id: 'r3', columns: [{ colSpan: 12, cards: [] }] };
    const appended = appendRow(page, extra);
    expect(appended.rows.map((r) => r.id)).toEqual(['r1', 'r2', 'r3']);

    const moved = moveRow(appended, 0, 1);
    expect(moved.rows.map((r) => r.id)).toEqual(['r2', 'r1', 'r3']);
    // Out-of-bounds move is a no-op
    expect(moveRow(appended, 0, -1)).toBe(appended);

    const removed = deleteRow(moved, 1);
    expect(removed.rows.map((r) => r.id)).toEqual(['r2', 'r3']);
  });

  it('splits a 1-column multi-card row into 2 columns and merges back', () => {
    const page = makeTwoCardPage();
    const split = changeRowSplit(page, 0, '7+5');
    expect(split.rows[0]!.columns.map((c) => c.colSpan)).toEqual([7, 5]);
    expect(split.rows[0]!.columns[0]!.cards.map((c) => c.id)).toEqual(['c1']);
    expect(split.rows[0]!.columns[1]!.cards.map((c) => c.id)).toEqual(['c2']);

    const merged = changeRowSplit(split, 0, '12');
    expect(merged.rows[0]!.columns).toHaveLength(1);
    expect(merged.rows[0]!.columns[0]!.colSpan).toBe(12);
    expect(merged.rows[0]!.columns[0]!.cards.map((c) => c.id)).toEqual(['c1', 'c2']);
  });
});

describe('card and block operations', () => {
  it('finds, moves, duplicates, updates, and deletes cards', () => {
    const page = makeTwoCardPage();
    expect(findCard(page, { rowId: 'r1', colIndex: 0, cardId: 'c1' })?.title).toBe('Card A');

    const moved = moveCard(page, { rowId: 'r1', colIndex: 0, cardId: 'c1' }, 1);
    expect(moved.rows[0]!.columns[0]!.cards.map((c) => c.id)).toEqual(['c2', 'c1']);

    const duped = duplicateCard(page, { rowId: 'r1', colIndex: 0, cardId: 'c1' }, 'c1_copy');
    expect(duped.rows[0]!.columns[0]!.cards.map((c) => c.id)).toEqual(['c1', 'c1_copy', 'c2']);

    const renamed = updateCard(page, { rowId: 'r1', colIndex: 0, cardId: 'c1' }, (c) => ({
      ...c,
      title: 'Updated',
    }));
    expect(findCard(renamed, { rowId: 'r1', colIndex: 0, cardId: 'c1' })?.title).toBe('Updated');
  });

  it('collapses a 2-column row to full width when one column empties, and removes an empty row', () => {
    const page = makeTwoCardPage();
    const afterColEmpty = deleteCard(page, { rowId: 'r2', colIndex: 1, cardId: 'c4' });
    expect(afterColEmpty.rows[1]!.columns).toHaveLength(1);
    expect(afterColEmpty.rows[1]!.columns[0]!.colSpan).toBe(12);
    expect(afterColEmpty.rows[1]!.columns[0]!.cards.map((c) => c.id)).toEqual(['c3']);

    const afterRowEmpty = deleteCard(afterColEmpty, { rowId: 'r2', colIndex: 0, cardId: 'c3' });
    expect(afterRowEmpty.rows.map((r) => r.id)).toEqual(['r1']);
  });

  it('moves cards via drag-and-drop, pastes clones, and deletes multiple selected cards', () => {
    const page = makeTwoCardPage();
    // Drag c1 across rows into r2 col 0 before c3
    const dragged = moveCardTo(
      page,
      { rowId: 'r1', colIndex: 0, cardId: 'c1' },
      { rowId: 'r2', colIndex: 0, beforeCardId: 'c3' },
    );
    expect(dragged.rows[0]!.columns[0]!.cards.map((c) => c.id)).toEqual(['c2']);
    expect(dragged.rows[1]!.columns[0]!.cards.map((c) => c.id)).toEqual(['c1', 'c3']);

    // Paste a cloned copy after c2
    const c2 = findCard(dragged, { rowId: 'r1', colIndex: 0, cardId: 'c2' })!;
    const { page: pasted, insertedIds } = insertCardsAt(
      dragged,
      { rowId: 'r1', colIndex: 0, afterCardId: 'c2' },
      [c2],
      (p) => `${p}_pasted`,
    );
    expect(insertedIds).toEqual(['card_pasted']);
    expect(pasted.rows[0]!.columns[0]!.cards.map((c) => c.id)).toEqual(['c2', 'card_pasted']);

    // Multi-delete c1 and c3
    const multiDeleted = deleteCardsByIds(pasted, new Set(['c1', 'c3']));
    expect(multiDeleted.rows[1]!.columns).toHaveLength(1);
    expect(multiDeleted.rows[1]!.columns[0]!.cards.map((c) => c.id)).toEqual(['c4']);
  });

  it('appends, updates, and removes blocks while keeping at least one block', () => {
    const card = createDefaultSectionCard('Test');
    const b2 = createDefaultFormBlock('ruled_notes');
    const withTwo = appendBlock(card, b2);
    expect(withTwo.blocks).toHaveLength(2);

    const updated = updateBlockAt(withTwo, 1, (b) =>
      b.type === 'ruled_notes' ? { ...b, lineCount: 9 } : b,
    );
    const blk1 = updated.blocks[1]!;
    expect(blk1.type === 'ruled_notes' && blk1.lineCount).toBe(9);

    const backToOne = removeBlockAt(updated, 1);
    expect(backToOne.blocks).toHaveLength(1);
    expect(removeBlockAt(backToOne, 0).blocks).toHaveLength(1);
  });
});

describe('theme operations', () => {
  it('clears active page palette overrides only for keys changed on the pack theme', () => {
    const pack = clonePack();
    pack.pages[0] = {
      ...pack.pages[0]!,
      themeOverrides: {
        mode: 'dark',
        palette: { accent: '#111111', pageBg: '#222222' },
      },
    };

    const next = updatePackTheme(pack, 0, (t) => ({
      ...t,
      palette: { ...t.palette, accent: '#ABCDEF' },
    }));
    expect(next.theme.palette.accent).toBe('#ABCDEF');
    expect(next.pages[0]!.themeOverrides?.palette).toEqual({ pageBg: '#222222' });
  });

  it('applies a preset and clears active page overrides', () => {
    const pack = clonePack();
    pack.pages[0] = { ...pack.pages[0]!, themeOverrides: { mode: 'dark' } };
    const preset = FORM_PACK_PRESETS[0]!;
    const next = applyThemePreset(pack, 0, preset);
    expect(next.theme.headingFont).toBe(preset.headingFont);
    expect(next.pages[0]!.themeOverrides).toBeUndefined();
  });

  it('toggles page mode between dark and light', () => {
    const pack = clonePack();
    const darkPage = setPageMode(pack, 0, 'dark');
    expect(darkPage.themeOverrides?.mode).toBe('dark');

    const packWithDark = updatePageAt(pack, 0, () => darkPage);
    const backToLight = setPageMode(packWithDark, 0, 'light');
    expect(backToLight.themeOverrides).toBeUndefined();
  });
});
