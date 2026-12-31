import { describe, expect, it } from 'vitest';
import {
  FORM_PACK_PRESETS,
  QUICK_SECTION_PRESETS,
  createDefaultFormBlock,
  createDefaultSectionCard,
  createQuickSectionRow,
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
  collectPackFieldNames,
  deleteCard,
  deleteCardsByIds,
  deletePageAt,
  deleteRow,
  deriveFieldName,
  duplicateBlockAt,
  duplicateCard,
  duplicateRow,
  findCard,
  findCardAddressById,
  insertCardRelative,
  insertCardsAt,
  insertPage,
  insertRowAt,
  isAutoFieldName,
  isValidReorder,
  moveBlockAt,
  moveCard,
  moveCardsByIds,
  moveCardTo,
  moveOrCopyCardToPage,
  moveRow,
  moveRowToPage,
  removeBlockAt,
  reorderPages,
  resizeRowColumns,
  setPageMode,
  setRowsAlignForCards,
  setSplitForCardRows,
  updateBlockAt,
  updateCard,
  updateCardsByIds,
  updatePackById,
  updatePackTheme,
  updatePageAt,
  updateRow,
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

describe('extended row layouts, options, and page moves', () => {
  it('supports 4+8, 5+7, 4+4+4, and 3+3+3+3 splits and preserves all cards when collapsing', () => {
    const basePage = clonePack().pages[0]!;
    const c1 = { ...createDefaultSectionCard('C1'), id: 'c1' };
    const c2 = { ...createDefaultSectionCard('C2'), id: 'c2' };
    const c3 = { ...createDefaultSectionCard('C3'), id: 'c3' };
    const c4 = { ...createDefaultSectionCard('C4'), id: 'c4' };
    const page: FormPage = {
      ...basePage,
      rows: [
        {
          id: 'r1',
          columns: [
            { colSpan: 3, cards: [c1] },
            { colSpan: 3, cards: [c2] },
            { colSpan: 3, cards: [c3] },
            { colSpan: 3, cards: [c4] },
          ],
        },
      ],
    };

    // Collapse 4 columns -> 2 columns (5+7): c1 stays in col 0, c2/c3/c4 stack in col 1
    const twoCol = changeRowSplit(page, 0, '5+7');
    expect(twoCol.rows[0]!.columns.map((c) => c.colSpan)).toEqual([5, 7]);
    expect(twoCol.rows[0]!.columns[0]!.cards.map((c) => c.id)).toEqual(['c1']);
    expect(twoCol.rows[0]!.columns[1]!.cards.map((c) => c.id)).toEqual(['c2', 'c3', 'c4']);
    expect(findCardAddressById(twoCol, 'c3')).toEqual({ rowId: 'r1', colIndex: 1, cardId: 'c3' });

    // Collapse 2 columns -> 1 column (12): all 4 cards preserved in order
    const oneCol = changeRowSplit(twoCol, 0, '12');
    expect(oneCol.rows[0]!.columns.map((c) => c.colSpan)).toEqual([12]);
    expect(oneCol.rows[0]!.columns[0]!.cards.map((c) => c.id)).toEqual(['c1', 'c2', 'c3', 'c4']);

    // Expand 1 column (4 cards) -> 3 columns (4+4+4) and 4 columns (3+3+3+3)
    const threeCol = changeRowSplit(oneCol, 0, '4+4+4');
    expect(threeCol.rows[0]!.columns.map((c) => c.colSpan)).toEqual([4, 4, 4]);
    expect(threeCol.rows[0]!.columns.flatMap((c) => c.cards.map((k) => k.id))).toEqual([
      'c1',
      'c2',
      'c3',
      'c4',
    ]);

    const fourCol = changeRowSplit(oneCol, 0, '3+3+3+3');
    expect(fourCol.rows[0]!.columns.map((c) => c.colSpan)).toEqual([3, 3, 3, 3]);
    expect(fourCol.rows[0]!.columns.flatMap((c) => c.cards.map((k) => k.id))).toEqual([
      'c1',
      'c2',
      'c3',
      'c4',
    ]);
  });

  it('inserts, duplicates, resizes columns, updates row options, and moves rows across pages', () => {
    const pack = clonePack();
    const page = pack.pages[0]!;
    const newRow: GridRow = {
      id: 'inserted-row',
      columns: [
        { colSpan: 6, cards: [createDefaultSectionCard('Left')] },
        { colSpan: 6, cards: [createDefaultSectionCard('Right')] },
      ],
    };

    const withInsert = insertRowAt(page, newRow, 0);
    expect(withInsert.rows[0]!.id).toBe('inserted-row');

    const withDup = duplicateRow(withInsert, 0, (p) => `${p}_dup`);
    expect(withDup.rows[1]!.id).toBe('row_dup');
    expect(withDup.rows[1]!.columns[0]!.cards[0]!.id).toBe('card_dup');

    // Resize divider between col 0 and col 1 by +2 -> [8, 4], clamp at min 3
    const resized = resizeRowColumns(withDup, 0, 0, 2);
    expect(resized.rows[0]!.columns.map((c) => c.colSpan)).toEqual([8, 4]);
    const clamped = resizeRowColumns(resized, 0, 0, 10);
    expect(clamped.rows[0]!.columns.map((c) => c.colSpan)).toEqual([9, 3]);

    // Update row options
    const withOpts = updateRow(clamped, 0, (r) => ({
      ...r,
      align: 'top',
      gapPt: 18,
      keepTogether: true,
      pageBreakBefore: true,
    }));
    expect(withOpts.rows[0]!.align).toBe('top');
    expect(withOpts.rows[0]!.gapPt).toBe(18);
    expect(withOpts.rows[0]!.keepTogether).toBe(true);
    expect(withOpts.rows[0]!.pageBreakBefore).toBe(true);

    // Move row to a new next page (pack initially has 1 page)
    const packWithRows = { ...pack, pages: [withOpts] };
    const moved = moveRowToPage(packWithRows, 0, 0, 1);
    expect(moved.pages).toHaveLength(2);
    expect(moved.pages[1]!.rows[0]!.id).toBe('inserted-row');
    expect(moved.pages[0]!.rows.length).toBeGreaterThanOrEqual(1);
  });
});

describe('card relative insert, cross-page move/copy, bulk actions, and stable field names', () => {
  it('inserts a card directly above or below a target card', () => {
    const page = makeTwoCardPage();
    const above = { ...createDefaultSectionCard('Above A'), id: 'c_above' };
    const afterAbove = insertCardRelative(
      page,
      { rowId: 'r1', colIndex: 0, cardId: 'c1' },
      'above',
      above,
    );
    expect(afterAbove.rows[0]!.columns[0]!.cards.map((c) => c.id)).toEqual(['c_above', 'c1', 'c2']);

    const below = { ...createDefaultSectionCard('Below A'), id: 'c_below' };
    const afterBelow = insertCardRelative(
      afterAbove,
      { rowId: 'r1', colIndex: 0, cardId: 'c1' },
      'below',
      below,
    );
    expect(afterBelow.rows[0]!.columns[0]!.cards.map((c) => c.id)).toEqual([
      'c_above',
      'c1',
      'c_below',
      'c2',
    ]);
  });

  it('moves and copies cards across pages including creating a new page', () => {
    const base = clonePack();
    const p1 = makeTwoCardPage();
    const pack: FormPack = { ...base, pages: [p1] };

    // Copy c1 to a new page (targetPageIndex = 1)
    let idSeq = 0;
    const copied = moveOrCopyCardToPage(
      pack,
      0,
      { rowId: 'r1', colIndex: 0, cardId: 'c1' },
      1,
      'copy',
      (p) => `${p}_${++idSeq}`,
    );
    expect(copied.pages).toHaveLength(2);
    // Original c1 remains on page 0
    expect(copied.pages[0]!.rows[0]!.columns[0]!.cards.map((c) => c.id)).toEqual(['c1', 'c2']);
    // Cloned copy is on page 1 with fresh ID
    expect(copied.pages[1]!.rows[0]!.columns[0]!.cards[0]!.title).toBe('Card A');
    expect(copied.pages[1]!.rows[0]!.columns[0]!.cards[0]!.id).not.toBe('c1');

    // Move c2 from page 0 to existing page 1
    const moved = moveOrCopyCardToPage(
      copied,
      0,
      { rowId: 'r1', colIndex: 0, cardId: 'c2' },
      1,
      'move',
      (p) => `${p}_${++idSeq}`,
    );
    expect(moved.pages[0]!.rows[0]!.columns[0]!.cards.map((c) => c.id)).toEqual(['c1']);
    expect(moved.pages[1]!.rows).toHaveLength(2);
    expect(moved.pages[1]!.rows[1]!.columns[0]!.cards[0]!.id).toBe('c2');
  });

  it('supports bulk variant update, move, row align, and row split on selected cards', () => {
    const page = makeTwoCardPage();
    const selected = new Set(['c1', 'c3']);

    const styled = updateCardsByIds(page, selected, (c) => ({
      ...c,
      variant: 'tinted_callout',
    }));
    expect(findCard(styled, { rowId: 'r1', colIndex: 0, cardId: 'c1' })?.variant).toBe(
      'tinted_callout',
    );
    expect(findCard(styled, { rowId: 'r1', colIndex: 0, cardId: 'c2' })?.variant).toBe(
      'header_bar_card',
    );
    expect(findCard(styled, { rowId: 'r2', colIndex: 0, cardId: 'c3' })?.variant).toBe(
      'tinted_callout',
    );

    const movedDown = moveCardsByIds(styled, new Set(['c1']), 1);
    expect(movedDown.rows[0]!.columns[0]!.cards.map((c) => c.id)).toEqual(['c2', 'c1']);

    const aligned = setRowsAlignForCards(movedDown, new Set(['c3']), 'top');
    expect(aligned.rows[0]!.align).toBeUndefined();
    expect(aligned.rows[1]!.align).toBe('top');

    const resplit = setSplitForCardRows(aligned, new Set(['c3']), '8+4');
    expect(resplit.rows[1]!.columns.map((c) => c.colSpan)).toEqual([8, 4]);
  });

  it('derives unique stable field names from labels and detects auto-generated names', () => {
    const used = new Set(['client_name', 'client_name_2']);
    expect(deriveFieldName('Client Name', used)).toBe('client_name_3');
    expect(deriveFieldName('Project Start Date!', used)).toBe('project_start_date');
    expect(deriveFieldName('   ', used)).toBe('field');

    expect(isAutoFieldName('field_ab12', 'Phone Number')).toBe(true);
    expect(isAutoFieldName('phone_number', 'Phone Number')).toBe(true);
    expect(isAutoFieldName('phone_number_2', 'Phone Number')).toBe(true);
    expect(isAutoFieldName('custom_crm_id', 'Phone Number')).toBe(false);

    const pack = clonePack(1);
    const names = collectPackFieldNames(pack);
    expect(names.size).toBeGreaterThan(0);
  });

  it('duplicates and moves blocks inside a card and builds all quick-section presets', () => {
    const card = createDefaultSectionCard('Multi-block');
    const withNotes = appendBlock(card, createDefaultFormBlock('ruled_notes'));
    const duped = duplicateBlockAt(withNotes, 0);
    expect(duped.blocks).toHaveLength(3);
    expect(duped.blocks[0]!.type).toBe('field_grid');
    expect(duped.blocks[1]!.type).toBe('field_grid');
    expect(duped.blocks[2]!.type).toBe('ruled_notes');

    const movedUp = moveBlockAt(duped, 2, -1);
    expect(movedUp.blocks.map((b) => b.type)).toEqual(['field_grid', 'ruled_notes', 'field_grid']);
    // Out of bounds is a no-op
    expect(moveBlockAt(movedUp, 0, -1)).toBe(movedUp);

    // Every quick-section preset produces a valid 12-col row with at least one card and block
    for (const preset of QUICK_SECTION_PRESETS) {
      const row = createQuickSectionRow(preset.id);
      const totalSpan = row.columns.reduce((sum, c) => sum + c.colSpan, 0);
      expect(totalSpan).toBe(12);
      expect(row.columns.every((c) => c.cards.length > 0 && c.cards[0]!.blocks.length > 0)).toBe(
        true,
      );
    }
  });
});
