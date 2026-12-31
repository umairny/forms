import { createBlankFormPage, createDefaultSectionCard, uid } from '../data/formPackPresets';
import {
  resolvePageTheme,
  type BrandTheme,
  type ColSpan,
  type FormBlock,
  type FormPack,
  type FormPage,
  type GridRow,
  type RowVerticalAlign,
  type SectionCard,
  type ThemeMode,
} from '../types/formPack';

/**
 * Pure, immutable editing operations for form packs. They never mutate their
 * input and have no React or DOM dependencies, so they can be unit-tested and
 * reused (undo/redo, import, AI edits, ...).
 */

export type RowSplitPreset = '12' | '6+6' | '7+5' | '5+7' | '8+4' | '4+8' | '4+4+4' | '3+3+3+3';

export const SPLIT_SPANS: Record<RowSplitPreset, ColSpan[]> = {
  '12': [12],
  '6+6': [6, 6],
  '7+5': [7, 5],
  '5+7': [5, 7],
  '8+4': [8, 4],
  '4+8': [4, 8],
  '4+4+4': [4, 4, 4],
  '3+3+3+3': [3, 3, 3, 3],
};

export interface CardAddress {
  rowId: string;
  colIndex: number;
  cardId: string;
}

/* -------------------------------------------------------------------------- */
/*  Lookups                                                                   */
/* -------------------------------------------------------------------------- */

export function findCard(page: FormPage, addr: CardAddress): SectionCard | undefined {
  return page.rows
    .find((r) => r.id === addr.rowId)
    ?.columns[addr.colIndex]?.cards.find((c) => c.id === addr.cardId);
}

export function findCardAddressById(page: FormPage, cardId: string): CardAddress | null {
  for (const row of page.rows) {
    for (let colIndex = 0; colIndex < row.columns.length; colIndex += 1) {
      const col = row.columns[colIndex];
      if (col?.cards.some((c) => c.id === cardId)) {
        return { rowId: row.id, colIndex, cardId };
      }
    }
  }
  return null;
}

/* -------------------------------------------------------------------------- */
/*  Pack / page operations                                                    */
/* -------------------------------------------------------------------------- */

export function updatePackById(
  packs: FormPack[],
  packId: string,
  updater: (pack: FormPack) => FormPack,
): FormPack[] {
  return packs.map((p) => (p.id === packId ? updater(p) : p));
}

export function updatePageAt(
  pack: FormPack,
  pageIndex: number,
  updater: (page: FormPage) => FormPage,
): FormPack {
  return {
    ...pack,
    pages: pack.pages.map((page, idx) => (idx === pageIndex ? updater(page) : page)),
  };
}

export function clonePageWithFreshIds(source: FormPage, idFn = uid): FormPage {
  const cloned = structuredClone(source);
  cloned.id = idFn('page');
  cloned.title = `${source.title} (Copy)`;
  cloned.rows = cloned.rows.map((row) => ({
    ...row,
    id: idFn('row'),
    columns: row.columns.map((col) => ({
      ...col,
      cards: col.cards.map((card) => ({ ...card, id: idFn('card') })),
    })),
  }));
  return cloned;
}

export function insertPage(pack: FormPack, page: FormPage, index: number): FormPack {
  const pages = [...pack.pages];
  pages.splice(Math.min(Math.max(0, index), pages.length), 0, page);
  return { ...pack, pages };
}

/** Returns the pack unchanged if it only has one page. */
export function deletePageAt(pack: FormPack, index: number): FormPack {
  if (pack.pages.length <= 1 || index < 0 || index >= pack.pages.length) return pack;
  return { ...pack, pages: pack.pages.filter((_, i) => i !== index) };
}

export function isValidReorder(length: number, from: number, to: number): boolean {
  return from !== to && from >= 0 && to >= 0 && from < length && to < length;
}

export function reorderPages(pack: FormPack, from: number, to: number): FormPack {
  if (!isValidReorder(pack.pages.length, from, to)) return pack;
  const pages = [...pack.pages];
  const [moved] = pages.splice(from, 1);
  if (!moved) return pack;
  pages.splice(to, 0, moved);
  return { ...pack, pages };
}

/** Where the active page index ends up after moving a page from -> to. */
export function activeIndexAfterReorder(active: number, from: number, to: number): number {
  if (active === from) return to;
  if (from < active && to >= active) return active - 1;
  if (from > active && to <= active) return active + 1;
  return active;
}

/* -------------------------------------------------------------------------- */
/*  Row operations                                                            */
/* -------------------------------------------------------------------------- */

export function appendRow(page: FormPage, row: GridRow): FormPage {
  return { ...page, rows: [...page.rows, row] };
}

export function insertRowAt(page: FormPage, row: GridRow, index: number): FormPage {
  const rows = [...page.rows];
  const clamped = Math.min(Math.max(0, index), rows.length);
  rows.splice(clamped, 0, row);
  return { ...page, rows };
}

export function cloneRowWithFreshIds(source: GridRow, idFn = uid): GridRow {
  const cloned = structuredClone(source);
  cloned.id = idFn('row');
  cloned.columns = cloned.columns.map((col) => ({
    ...col,
    cards: col.cards.map((card) => ({ ...card, id: idFn('card') })),
  }));
  return cloned;
}

export function duplicateRow(page: FormPage, rowIndex: number, idFn = uid): FormPage {
  const source = page.rows[rowIndex];
  if (!source) return page;
  return insertRowAt(page, cloneRowWithFreshIds(source, idFn), rowIndex + 1);
}

export function updateRow(
  page: FormPage,
  rowIndex: number,
  updater: (row: GridRow) => GridRow,
): FormPage {
  if (rowIndex < 0 || rowIndex >= page.rows.length) return page;
  return {
    ...page,
    rows: page.rows.map((r, idx) => (idx === rowIndex ? updater(r) : r)),
  };
}

export function moveRow(page: FormPage, rowIndex: number, direction: -1 | 1): FormPage {
  const target = rowIndex + direction;
  if (rowIndex < 0 || rowIndex >= page.rows.length) return page;
  if (target < 0 || target >= page.rows.length) return page;
  const rows = [...page.rows];
  const [moved] = rows.splice(rowIndex, 1);
  if (!moved) return page;
  rows.splice(target, 0, moved);
  return { ...page, rows };
}

export function deleteRow(page: FormPage, rowIndex: number): FormPage {
  if (!page.rows[rowIndex]) return page;
  return { ...page, rows: page.rows.filter((_, i) => i !== rowIndex) };
}

/**
 * Moves a row from `fromPageIndex` to `toPageIndex` (creating a new page when
 * `toPageIndex >= pack.pages.length`). Never leaves the source page with zero rows.
 */
export function moveRowToPage(
  pack: FormPack,
  fromPageIndex: number,
  rowIndex: number,
  toPageIndex: number,
  idFn = uid,
): FormPack {
  const fromPage = pack.pages[fromPageIndex];
  const row = fromPage?.rows[rowIndex];
  if (!fromPage || !row || fromPageIndex === toPageIndex) return pack;

  const remainingRows = fromPage.rows.filter((_, i) => i !== rowIndex);
  const nextFromRows =
    remainingRows.length > 0
      ? remainingRows
      : [
          {
            id: idFn('row'),
            columns: [{ colSpan: 12 as ColSpan, cards: [createDefaultSectionCard('New Section')] }],
          },
        ];

  const pages = pack.pages.map((p, idx) =>
    idx === fromPageIndex ? { ...p, rows: nextFromRows } : p,
  );

  if (toPageIndex >= pages.length) {
    const freshPage = createBlankFormPage(pages.length + 1, pack.theme);
    freshPage.rows = [row];
    return { ...pack, pages: [...pages, freshPage] };
  }

  if (toPageIndex < 0) return pack;
  return {
    ...pack,
    pages: pages.map((p, idx) => (idx === toPageIndex ? { ...p, rows: [...p.rows, row] } : p)),
  };
}

/**
 * Adjusts adjacent columns `(dividerIndex, dividerIndex + 1)` by `deltaCols`
 * (positive widens left column and shrinks right column). Clamps each column
 * to at least `minSpan` (default 3) so the 12-column sum is preserved.
 */
export function resizeRowColumns(
  page: FormPage,
  rowIndex: number,
  dividerIndex: number,
  deltaCols: number,
  minSpan = 3,
): FormPage {
  const row = page.rows[rowIndex];
  if (!row || deltaCols === 0) return page;
  const left = row.columns[dividerIndex];
  const right = row.columns[dividerIndex + 1];
  if (!left || !right) return page;

  const combined = left.colSpan + right.colSpan;
  const maxLeft = combined - minSpan;
  const nextLeft = Math.min(maxLeft, Math.max(minSpan, left.colSpan + deltaCols));
  const nextRight = combined - nextLeft;
  if (nextLeft === left.colSpan) return page;

  return updateRow(page, rowIndex, (r) => ({
    ...r,
    columns: r.columns.map((c, i) =>
      i === dividerIndex
        ? { ...c, colSpan: nextLeft as ColSpan }
        : i === dividerIndex + 1
          ? { ...c, colSpan: nextRight as ColSpan }
          : c,
    ),
  }));
}

export function changeRowSplit(page: FormPage, rowIndex: number, split: RowSplitPreset): FormPage {
  const spans = SPLIT_SPANS[split];
  if (!page.rows[rowIndex]) return page;

  return {
    ...page,
    rows: page.rows.map((row, idx) => {
      if (idx !== rowIndex) return row;

      const targetCount = spans.length;

      // Shrinking or 1-column: stack all overflow columns' cards in order into the last kept column
      if (targetCount === 1) {
        const allCards = row.columns.flatMap((c) => c.cards);
        return {
          ...row,
          columns: [
            {
              colSpan: 12,
              cards: allCards.length > 0 ? allCards : [createDefaultSectionCard('Section')],
            },
          ],
        };
      }

      if (row.columns.length >= targetCount) {
        return {
          ...row,
          columns: spans.map((span, cIdx) => {
            const cards =
              cIdx === targetCount - 1
                ? row.columns.slice(cIdx).flatMap((c) => c.cards)
                : (row.columns[cIdx]?.cards ?? []);
            return {
              colSpan: span,
              cards: cards.length > 0 ? cards : [createDefaultSectionCard(`Column ${cIdx + 1}`)],
            };
          }),
        };
      }

      // Expanding column count (e.g. 1 -> 2, 1 -> 3, 2 -> 4): keep existing cards in order
      const allCards = row.columns.flatMap((c) => c.cards);
      if (row.columns.length === 1 && allCards.length >= targetCount) {
        const base = Math.floor(allCards.length / targetCount);
        const rem = allCards.length % targetCount;
        let offset = 0;
        return {
          ...row,
          columns: spans.map((span, cIdx) => {
            const count = base + (cIdx < rem ? 1 : 0);
            const slice = allCards.slice(offset, offset + count);
            offset += count;
            return { colSpan: span, cards: slice };
          }),
        };
      }

      return {
        ...row,
        columns: spans.map((span, cIdx) => {
          const existing = row.columns[cIdx]?.cards;
          return {
            colSpan: span,
            cards:
              existing && existing.length > 0
                ? existing
                : [createDefaultSectionCard(`Column ${cIdx + 1}`)],
          };
        }),
      };
    }),
  };
}

/* -------------------------------------------------------------------------- */
/*  Card operations                                                           */
/* -------------------------------------------------------------------------- */

function mapColumn(
  page: FormPage,
  rowId: string,
  colIndex: number,
  fn: (cards: SectionCard[]) => SectionCard[],
): FormPage {
  return {
    ...page,
    rows: page.rows.map((row) =>
      row.id !== rowId
        ? row
        : {
            ...row,
            columns: row.columns.map((col, cIdx) =>
              cIdx !== colIndex ? col : { ...col, cards: fn(col.cards) },
            ),
          },
    ),
  };
}

export function moveCard(page: FormPage, addr: CardAddress, direction: -1 | 1): FormPage {
  return mapColumn(page, addr.rowId, addr.colIndex, (cards) => {
    const current = cards.findIndex((c) => c.id === addr.cardId);
    const next = current + direction;
    if (current < 0 || next < 0 || next >= cards.length) return cards;
    const out = [...cards];
    const [moved] = out.splice(current, 1);
    if (!moved) return cards;
    out.splice(next, 0, moved);
    return out;
  });
}

/** Inserts a deep copy of the card right after it, using `newCardId` as its id. */
export function duplicateCard(page: FormPage, addr: CardAddress, newCardId: string): FormPage {
  return mapColumn(page, addr.rowId, addr.colIndex, (cards) => {
    const idx = cards.findIndex((c) => c.id === addr.cardId);
    const original = cards[idx];
    if (!original) return cards;
    const clone: SectionCard = { ...structuredClone(original), id: newCardId };
    const out = [...cards];
    out.splice(idx + 1, 0, clone);
    return out;
  });
}

/**
 * Removes a card. Empty columns are dropped, a row with no cards disappears and
 * a row left with a single column expands to full width.
 */
export function deleteCard(page: FormPage, addr: CardAddress): FormPage {
  const rows: GridRow[] = [];
  for (const row of page.rows) {
    if (row.id !== addr.rowId) {
      rows.push(row);
      continue;
    }
    const updatedCols = row.columns.map((col, cIdx) =>
      cIdx === addr.colIndex
        ? { ...col, cards: col.cards.filter((c) => c.id !== addr.cardId) }
        : col,
    );
    const nonEmpty = updatedCols.filter((c) => c.cards.length > 0);
    if (nonEmpty.length === 0) continue;
    const firstNonEmpty = nonEmpty[0];
    if (nonEmpty.length === 1 && updatedCols.length > 1 && firstNonEmpty) {
      rows.push({ ...row, columns: [{ ...firstNonEmpty, colSpan: 12 }] });
    } else {
      rows.push({ ...row, columns: updatedCols });
    }
  }
  return { ...page, rows };
}

export function updateCard(
  page: FormPage,
  addr: CardAddress,
  updater: (card: SectionCard) => SectionCard,
): FormPage {
  return mapColumn(page, addr.rowId, addr.colIndex, (cards) =>
    cards.map((card) => (card.id === addr.cardId ? updater(card) : card)),
  );
}

/** Inserts a card directly above or below `addr` in the same column. */
export function insertCardRelative(
  page: FormPage,
  addr: CardAddress,
  position: 'above' | 'below',
  card: SectionCard,
): FormPage {
  return mapColumn(page, addr.rowId, addr.colIndex, (cards) => {
    const idx = cards.findIndex((c) => c.id === addr.cardId);
    if (idx === -1) return cards;
    const out = [...cards];
    out.splice(position === 'above' ? idx : idx + 1, 0, card);
    return out;
  });
}

/**
 * Moves or copies a card from `fromPageIndex` to `toPageIndex` (creating a new page if
 * `toPageIndex >= pack.pages.length`). Never leaves the source page with zero rows.
 */
export function moveOrCopyCardToPage(
  pack: FormPack,
  fromPageIndex: number,
  addr: CardAddress,
  toPageIndex: number,
  mode: 'move' | 'copy',
  idFn = uid,
): FormPack {
  const fromPage = pack.pages[fromPageIndex];
  if (!fromPage) return pack;
  const sourceCard = findCard(fromPage, addr);
  if (!sourceCard) return pack;
  if (mode === 'move' && fromPageIndex === toPageIndex) return pack;

  const placedCard: SectionCard =
    mode === 'copy'
      ? { ...structuredClone(sourceCard), id: idFn('card') }
      : structuredClone(sourceCard);

  const newRow: GridRow = {
    id: idFn('row'),
    columns: [{ colSpan: 12, cards: [placedCard] }],
  };

  let pages = pack.pages;
  if (mode === 'move') {
    const afterDelete = deleteCard(fromPage, addr);
    const safeRows =
      afterDelete.rows.length > 0
        ? afterDelete.rows
        : [
            {
              id: idFn('row'),
              columns: [
                { colSpan: 12 as ColSpan, cards: [createDefaultSectionCard('New Section')] },
              ],
            },
          ];
    pages = pages.map((p, idx) => (idx === fromPageIndex ? { ...p, rows: safeRows } : p));
  }

  if (toPageIndex >= pages.length) {
    const freshPage = createBlankFormPage(pages.length + 1, pack.theme);
    freshPage.rows = [newRow];
    return { ...pack, pages: [...pages, freshPage] };
  }
  if (toPageIndex < 0) return pack;

  return {
    ...pack,
    pages: pages.map((p, idx) => (idx === toPageIndex ? { ...p, rows: [...p.rows, newRow] } : p)),
  };
}

/** Updates every card whose id is in `cardIds` in a single pass. */
export function updateCardsByIds(
  page: FormPage,
  cardIds: ReadonlySet<string>,
  updater: (card: SectionCard) => SectionCard,
): FormPage {
  if (cardIds.size === 0) return page;
  return {
    ...page,
    rows: page.rows.map((row) => ({
      ...row,
      columns: row.columns.map((col) => ({
        ...col,
        cards: col.cards.map((c) => (cardIds.has(c.id) ? updater(c) : c)),
      })),
    })),
  };
}

/** Moves every selected card one step up or down within its column. */
export function moveCardsByIds(
  page: FormPage,
  cardIds: ReadonlySet<string>,
  direction: -1 | 1,
): FormPage {
  if (cardIds.size === 0) return page;
  return {
    ...page,
    rows: page.rows.map((row) => ({
      ...row,
      columns: row.columns.map((col) => {
        const next = [...col.cards];
        if (direction === -1) {
          for (let i = 1; i < next.length; i += 1) {
            const cur = next[i];
            const prev = next[i - 1];
            if (cur && prev && cardIds.has(cur.id) && !cardIds.has(prev.id)) {
              next[i - 1] = cur;
              next[i] = prev;
            }
          }
        } else {
          for (let i = next.length - 2; i >= 0; i -= 1) {
            const cur = next[i];
            const nxt = next[i + 1];
            if (cur && nxt && cardIds.has(cur.id) && !cardIds.has(nxt.id)) {
              next[i + 1] = cur;
              next[i] = nxt;
            }
          }
        }
        return { ...col, cards: next };
      }),
    })),
  };
}

/** Sets vertical alignment on every row that contains at least one card in `cardIds`. */
export function setRowsAlignForCards(
  page: FormPage,
  cardIds: ReadonlySet<string>,
  align: RowVerticalAlign,
): FormPage {
  if (cardIds.size === 0) return page;
  return {
    ...page,
    rows: page.rows.map((row) => {
      const hasAny = row.columns.some((col) => col.cards.some((c) => cardIds.has(c.id)));
      return hasAny ? { ...row, align: align === 'stretch' ? undefined : align } : row;
    }),
  };
}

/** Applies a column split to every row containing at least one card in `cardIds`. */
export function setSplitForCardRows(
  page: FormPage,
  cardIds: ReadonlySet<string>,
  split: RowSplitPreset,
): FormPage {
  if (cardIds.size === 0) return page;
  let next = page;
  for (let rIdx = 0; rIdx < next.rows.length; rIdx += 1) {
    const row = next.rows[rIdx];
    if (row?.columns.some((col) => col.cards.some((c) => cardIds.has(c.id)))) {
      next = changeRowSplit(next, rIdx, split);
    }
  }
  return next;
}

/** Derives a clean, unique snake_case PDF field name from a human label. */
export function deriveFieldName(label: string, usedNames?: ReadonlySet<string>): string {
  const base =
    label
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '_')
      .replace(/^_+|_+$/g, '')
      .slice(0, 40) || 'field';
  if (!usedNames || !usedNames.has(base)) return base;
  let suffix = 2;
  while (usedNames.has(`${base}_${suffix}`)) {
    suffix += 1;
  }
  return `${base}_${suffix}`;
}

/** Returns true if `currentName` still looks auto-derived from `previousLabel` or legacy random. */
export function isAutoFieldName(currentName: string, previousLabel: string): boolean {
  const trimmed = currentName.trim();
  if (!trimmed || /^(field|fee)_[a-z0-9]{4,}$/i.test(trimmed)) return true;
  const derived = deriveFieldName(previousLabel);
  return trimmed === derived || new RegExp(`^${derived}_\\d+$`).test(trimmed);
}

/** Collects all explicit field names across a pack for pack-wide uniqueness. */
export function collectPackFieldNames(pack: FormPack): Set<string> {
  const names = new Set<string>();
  for (const page of pack.pages) {
    for (const row of page.rows) {
      for (const col of row.columns) {
        for (const card of col.cards) {
          for (const block of card.blocks) {
            if (block.type === 'field_grid') {
              for (const f of block.fields) {
                if (f.name.trim()) names.add(f.name.trim());
              }
            } else if (block.type === 'totals_stack') {
              for (const r of block.rows) {
                if (r.fieldName.trim()) names.add(r.fieldName.trim());
              }
            } else if (block.type === 'ruled_notes' && block.fieldName.trim()) {
              names.add(block.fieldName.trim());
            }
          }
        }
      }
    }
  }
  return names;
}

/**
 * Deletes multiple cards in a single immutable pass (used by multi-select Delete),
 * collapsing emptied columns and removing empty rows.
 */
export function deleteCardsByIds(page: FormPage, cardIds: ReadonlySet<string>): FormPage {
  if (cardIds.size === 0) return page;
  const rows: GridRow[] = [];
  for (const row of page.rows) {
    const updatedCols = row.columns.map((col) => ({
      ...col,
      cards: col.cards.filter((c) => !cardIds.has(c.id)),
    }));
    const nonEmpty = updatedCols.filter((c) => c.cards.length > 0);
    if (nonEmpty.length === 0) continue;
    const firstNonEmpty = nonEmpty[0];
    if (nonEmpty.length === 1 && updatedCols.length > 1 && firstNonEmpty) {
      rows.push({ ...row, columns: [{ ...firstNonEmpty, colSpan: 12 }] });
    } else {
      rows.push({ ...row, columns: updatedCols });
    }
  }
  return { ...page, rows };
}

/**
 * Moves a card from `from` to `to` (same column, different column, or different row).
 */
export function moveCardTo(
  page: FormPage,
  from: CardAddress,
  to: { rowId: string; colIndex: number; beforeCardId?: string },
): FormPage {
  if (from.rowId === to.rowId && from.colIndex === to.colIndex && from.cardId === to.beforeCardId) {
    return page;
  }
  const sourceCard = findCard(page, from);
  if (!sourceCard) return page;

  // Same-column reorder (keeps column structure intact)
  if (from.rowId === to.rowId && from.colIndex === to.colIndex) {
    return mapColumn(page, from.rowId, from.colIndex, (cards) => {
      const remaining = cards.filter((c) => c.id !== from.cardId);
      const insertIdx = to.beforeCardId
        ? remaining.findIndex((c) => c.id === to.beforeCardId)
        : remaining.length;
      const targetIdx = insertIdx < 0 ? remaining.length : insertIdx;
      const out = [...remaining];
      out.splice(targetIdx, 0, sourceCard);
      return out;
    });
  }

  // Cross-column / cross-row move: insert first, then remove original
  const withInserted = mapColumn(page, to.rowId, to.colIndex, (cards) => {
    const insertIdx = to.beforeCardId
      ? cards.findIndex((c) => c.id === to.beforeCardId)
      : cards.length;
    const targetIdx = insertIdx < 0 ? cards.length : insertIdx;
    const out = [...cards];
    out.splice(targetIdx, 0, sourceCard);
    return out;
  });

  // Remove the original card from its source column only
  const rows: GridRow[] = [];
  for (const row of withInserted.rows) {
    if (row.id !== from.rowId) {
      rows.push(row);
      continue;
    }
    const updatedCols = row.columns.map((col, cIdx) =>
      cIdx === from.colIndex
        ? { ...col, cards: col.cards.filter((c) => c.id !== from.cardId) }
        : col,
    );
    const nonEmpty = updatedCols.filter((c) => c.cards.length > 0);
    if (nonEmpty.length === 0) continue;
    const firstNonEmpty = nonEmpty[0];
    if (nonEmpty.length === 1 && updatedCols.length > 1 && firstNonEmpty) {
      rows.push({ ...row, columns: [{ ...firstNonEmpty, colSpan: 12 }] });
    } else {
      rows.push({ ...row, columns: updatedCols });
    }
  }
  return { ...withInserted, rows };
}

/**
 * Inserts deep-cloned copies of `cards` (with fresh IDs) after `target.afterCardId`,
 * or into the last row's first column when `target` is null.
 */
export function insertCardsAt(
  page: FormPage,
  target: { rowId: string; colIndex: number; afterCardId?: string } | null,
  cardsToInsert: SectionCard[],
  idFn = uid,
): { page: FormPage; insertedIds: string[] } {
  if (cardsToInsert.length === 0) return { page, insertedIds: [] };
  const clones = cardsToInsert.map((c) => ({
    ...structuredClone(c),
    id: idFn('card'),
  }));
  const insertedIds = clones.map((c) => c.id);

  const fallbackRow = page.rows[page.rows.length - 1];
  if (!target && !fallbackRow) {
    const newRow: GridRow = {
      id: idFn('row'),
      columns: [{ colSpan: 12, cards: clones }],
    };
    return { page: { ...page, rows: [newRow] }, insertedIds };
  }

  const destRowId = target?.rowId ?? fallbackRow!.id;
  const destColIdx = target?.colIndex ?? 0;

  const nextPage = mapColumn(page, destRowId, destColIdx, (cards) => {
    const afterIdx = target?.afterCardId ? cards.findIndex((c) => c.id === target.afterCardId) : -1;
    const insertIdx = afterIdx >= 0 ? afterIdx + 1 : cards.length;
    const out = [...cards];
    out.splice(insertIdx, 0, ...clones);
    return out;
  });

  return { page: nextPage, insertedIds };
}

/* -------------------------------------------------------------------------- */
/*  Block operations (pure on SectionCard)                                    */
/* -------------------------------------------------------------------------- */

export function appendBlock(card: SectionCard, block: FormBlock): SectionCard {
  return { ...card, blocks: [...card.blocks, block] };
}

export function updateBlockAt(
  card: SectionCard,
  blockIndex: number,
  updater: (block: FormBlock) => FormBlock,
): SectionCard {
  return {
    ...card,
    blocks: card.blocks.map((b, i) => (i === blockIndex ? updater(b) : b)),
  };
}

/** A card must keep at least one block. */
export function removeBlockAt(card: SectionCard, blockIndex: number): SectionCard {
  if (card.blocks.length <= 1) return card;
  return { ...card, blocks: card.blocks.filter((_, i) => i !== blockIndex) };
}

/** Moves a block one step up (-1) or down (+1) inside its card. */
export function moveBlockAt(card: SectionCard, blockIndex: number, direction: -1 | 1): SectionCard {
  const targetIdx = blockIndex + direction;
  if (blockIndex < 0 || targetIdx < 0 || targetIdx >= card.blocks.length) return card;
  const next = [...card.blocks];
  const item = next[blockIndex];
  const swap = next[targetIdx];
  if (!item || !swap) return card;
  next[blockIndex] = swap;
  next[targetIdx] = item;
  return { ...card, blocks: next };
}

/** Inserts a deep copy of the block immediately after `blockIndex`. */
export function duplicateBlockAt(card: SectionCard, blockIndex: number): SectionCard {
  const source = card.blocks[blockIndex];
  if (!source) return card;
  const next = [...card.blocks];
  next.splice(blockIndex + 1, 0, structuredClone(source));
  return { ...card, blocks: next };
}

/* -------------------------------------------------------------------------- */
/*  Theme operations                                                          */
/* -------------------------------------------------------------------------- */

/**
 * Applies a theme update to a pack. When palette colors are explicitly changed
 * the active page's per-page palette overrides for those keys are dropped, so
 * the user's choice isn't hidden by a stale override.
 */
export function updatePackTheme(
  pack: FormPack,
  activePageIndex: number,
  updater: (prev: BrandTheme) => BrandTheme,
): FormPack {
  const nextTheme = updater(pack.theme);
  const changedKeys = (Object.keys(nextTheme.palette) as Array<keyof BrandTheme['palette']>).filter(
    (k) => nextTheme.palette[k] !== pack.theme.palette[k],
  );
  const inputStyleChanged = nextTheme.inputStyle !== pack.theme.inputStyle;
  const cornerAccentChanged = nextTheme.cornerAccent !== pack.theme.cornerAccent;

  const pages = pack.pages.map((page, idx) => {
    if (idx !== activePageIndex || !page.themeOverrides) return page;
    let nextOverrides = { ...page.themeOverrides };
    let touched = false;

    if (changedKeys.length > 0 && nextOverrides.palette) {
      const nextPalette = { ...nextOverrides.palette };
      for (const key of changedKeys) delete nextPalette[key];
      nextOverrides = {
        ...nextOverrides,
        palette: Object.keys(nextPalette).length > 0 ? nextPalette : undefined,
      };
      touched = true;
    }
    if (inputStyleChanged && nextOverrides.inputStyle !== undefined) {
      nextOverrides = { ...nextOverrides, inputStyle: undefined };
      touched = true;
    }
    if (cornerAccentChanged && nextOverrides.cornerAccent !== undefined) {
      nextOverrides = { ...nextOverrides, cornerAccent: undefined };
      touched = true;
    }

    if (!touched) return page;
    const hasAnyOverride =
      nextOverrides.mode !== undefined ||
      nextOverrides.inputStyle !== undefined ||
      nextOverrides.cornerAccent !== undefined ||
      nextOverrides.palette !== undefined;
    return {
      ...page,
      themeOverrides: hasAnyOverride ? nextOverrides : undefined,
    };
  });

  return { ...pack, theme: nextTheme, pages };
}

export interface ThemePresetLike {
  mode: ThemeMode;
  headingFont: BrandTheme['headingFont'];
  bodyFont: BrandTheme['bodyFont'];
  inputStyle: BrandTheme['inputStyle'];
  cornerAccent: BrandTheme['cornerAccent'];
  blockRadius?: number;
  inputRadius?: number;
  palette: BrandTheme['palette'];
}

export function applyThemePreset(
  pack: FormPack,
  activePageIndex: number,
  preset: ThemePresetLike,
): FormPack {
  return {
    ...pack,
    theme: {
      ...pack.theme,
      mode: preset.mode,
      headingFont: preset.headingFont,
      bodyFont: preset.bodyFont,
      inputStyle: preset.inputStyle,
      cornerAccent: preset.cornerAccent,
      ...(preset.blockRadius !== undefined ? { blockRadius: preset.blockRadius } : {}),
      ...(preset.inputRadius !== undefined ? { inputRadius: preset.inputRadius } : {}),
      palette: { ...preset.palette },
    },
    pages: pack.pages.map((page, idx) =>
      idx === activePageIndex ? { ...page, themeOverrides: undefined } : page,
    ),
  };
}

const DARK_PAGE_PALETTE = {
  pageBg: '#0E141B',
  cardBg: '#161F29',
  cardHeaderBg: '#1E2A38',
  cardHeaderText: '#F8FAFC',
  border: '#2B3948',
  primaryText: '#F1F5F9',
  mutedText: '#94A3B8',
  inputFill: '#1C2733',
};

const LIGHT_FALLBACK_PALETTE = {
  pageBg: '#FFFFFF',
  cardBg: '#F8FAFC',
  cardHeaderBg: '#0F172A',
  cardHeaderText: '#FFFFFF',
  border: '#CBD5E1',
  primaryText: '#0F172A',
  mutedText: '#475569',
  inputFill: '#F1F5F9',
};

/** Switches a single page between light and dark via per-page theme overrides. */
export function setPageMode(pack: FormPack, pageIndex: number, mode: ThemeMode): FormPage {
  const page = pack.pages[pageIndex] ?? pack.pages[0]!;
  const current = resolvePageTheme(pack.theme, page);

  if (mode === pack.theme.mode) {
    return { ...page, themeOverrides: undefined };
  }

  if (mode === 'dark') {
    return {
      ...page,
      themeOverrides: {
        ...page.themeOverrides,
        mode: 'dark',
        palette: {
          ...page.themeOverrides?.palette,
          ...DARK_PAGE_PALETTE,
          accent: current.palette.accent,
        },
      },
    };
  }

  return {
    ...page,
    themeOverrides: {
      ...page.themeOverrides,
      mode: 'light',
      palette: { ...LIGHT_FALLBACK_PALETTE, accent: current.palette.accent },
    },
  };
}

/** Switches the entire pack (all pages) between light and dark mode cleanly. */
export function setPackMode(pack: FormPack, mode: ThemeMode): FormPack {
  const accent = pack.theme.palette.accent;
  const basePalette = mode === 'dark' ? DARK_PAGE_PALETTE : LIGHT_FALLBACK_PALETTE;
  return {
    ...pack,
    theme: {
      ...pack.theme,
      mode,
      palette: { ...basePalette, accent },
    },
    pages: pack.pages.map((p) => ({ ...p, themeOverrides: undefined })),
  };
}
