import { Suspense, lazy, useEffect, useMemo, useState } from 'react';
import { useHistoryState } from './lib/useHistoryState';
import { LOCALE_OPTIONS, useLocale } from './lib/i18n';
import { useAutosave } from './lib/storage/useAutosave';
import {
  downloadWorkspaceBackup,
  loadWorkspace,
  type LoadResult,
} from './lib/storage/workspaceStore';
import { parseWorkspaceJson, type Workspace } from './lib/storage/workspace';
import {
  AlertCircle,
  Check,
  Copy,
  Eye,
  FileCode2,
  FileDown,
  FileText,
  HelpCircle,
  Layers,
  Loader2,
  MoreHorizontal,
  PanelLeft,
  PanelRight,
  Redo2,
  ShoppingBag,
  SlidersHorizontal,
  Sparkles,
  Undo2,
  X,
} from 'lucide-react';
const AiFormPackModal = lazy(() =>
  import('./components/AiFormPackModal').then((m) => ({
    default: m.AiFormPackModal,
  })),
);
const PdfPreviewModal = lazy(() =>
  import('./components/PdfPreviewModal').then((m) => ({
    default: m.PdfPreviewModal,
  })),
);
import {
  FormForgeCanvas,
  type RowSplitPreset,
  type SelectedCardTarget,
} from './components/FormForgeCanvas';
import { FormForgeInspector } from './components/FormForgeInspector';
import { FormForgeSidebar } from './components/FormForgeSidebar';
import {
  MarketplaceKitDrawer,
  buildDefaultMarketplaceKit,
} from './components/MarketplaceKitDrawer';
import { StarterPresetModal } from './components/StarterPresetModal';
import { ShortcutsModal } from './components/ShortcutsModal';
import { RecoveryModal } from './components/RecoveryModal';
import {
  createBlankFormPage,
  createDefaultFormBlock,
  createDefaultSectionCard,
  createQuickSectionRow,
  uid,
  type FormPackThemePreset,
  type QuickSectionPresetId,
} from './data/formPackPresets';
import { SEED_FORM_PACKS, type StarterPreset } from './data/seedPacks';
import {
  activeIndexAfterReorder,
  appendBlock,
  applyThemePreset,
  changeRowSplit,
  clonePageWithFreshIds,
  collectPackFieldNames,
  deleteCard,
  deleteCardsByIds,
  deletePageAt,
  deleteRow,
  duplicateCard,
  duplicateRow,
  findCard,
  findCardAddressById,
  insertCardRelative,
  insertCardsAt,
  insertPage,
  insertRowAt,
  isValidReorder,
  moveCard,
  moveCardsByIds,
  moveCardTo,
  moveOrCopyCardToPage,
  moveRow,
  moveRowToPage,
  removeBlockAt,
  reorderPages,
  resizeRowColumns,
  setPackMode,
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
} from './lib/packOps';
import {
  deleteUserSnippet,
  loadSavedSnippets,
  saveUserSnippet,
  type SavedCardSnippet,
} from './lib/storage/snippetStore';
import {
  type BrandTheme,
  type FormBlock,
  type FormBlockType,
  type FormPack,
  type FormPage,
  type GeneratedFormPackPayload,
  type GridRow,
  type MarketplaceListingKit,
  type PageFooterStyle,
  type PageHeaderStyle,
  type RowVerticalAlign,
  type SectionCard,
  type SectionCardVariant,
  type ThemeMode,
} from './types/formPack';

function Studio({
  initial,
  loadNotice,
  saveBlocked,
  isFirstVisit,
}: {
  initial: Workspace;
  loadNotice?: string;
  saveBlocked: boolean;
  isFirstVisit: boolean;
}) {
  const {
    state: packs,
    set: setPacks,
    undo: undoPacks,
    redo: redoPacks,
    canUndo,
    canRedo,
  } = useHistoryState<FormPack[]>(() => initial.packs);
  const [marketplaceKits, setMarketplaceKits] = useState<Record<string, MarketplaceListingKit>>(
    () => initial.marketplaceKits,
  );
  const [storageNotice, setStorageNotice] = useState<string | undefined>(loadNotice);
  const workspace = useMemo(() => ({ packs, marketplaceKits }), [packs, marketplaceKits]);
  const autosave = useAutosave(workspace, saveBlocked);
  const [activePackId, setActivePackId] = useState<string>(
    () => packs[0]?.id ?? SEED_FORM_PACKS[0]!.id,
  );
  const [activePageIndex, setActivePageIndex] = useState<number>(0);
  const [selection, setSelection] = useState<SelectedCardTarget | null>(null);
  const [selectedCardIds, setSelectedCardIds] = useState<Set<string>>(() => new Set());
  const [clipboardCards, setClipboardCards] = useState<SectionCard[]>([]);
  const [snippets, setSnippets] = useState<SavedCardSnippet[]>(() => loadSavedSnippets());
  const [zoom, setZoom] = useState<number>(0.88);
  const [exportState, setExportState] = useState<
    'idle' | 'pdf' | 'html' | 'pdf-done' | 'html-done'
  >('idle');
  const [exportError, setExportError] = useState<string | null>(null);
  const [aiModalOpen, setAiModalOpen] = useState(false);
  const [marketplaceDrawerOpen, setMarketplaceDrawerOpen] = useState(false);
  const [pdfPreviewOpen, setPdfPreviewOpen] = useState(false);
  const [starterModalOpen, setStarterModalOpen] = useState(isFirstVisit);
  const [shortcutsOpen, setShortcutsOpen] = useState(false);
  const [recoveryOpen, setRecoveryOpen] = useState(false);
  const [mobilePane, setMobilePane] = useState<'setup' | 'canvas' | 'inspector'>('canvas');
  const [moreMenuOpen, setMoreMenuOpen] = useState(false);
  const { locale, setLocale, t } = useLocale();
  const [generatedNotice, setGeneratedNotice] = useState<string | null>(null);
  const [leftPanelOpen, setLeftPanelOpen] = useState(true);
  const [rightPanelOpen, setRightPanelOpen] = useState(true);

  const activePack = packs.find((p) => p.id === activePackId) ?? packs[0] ?? SEED_FORM_PACKS[0]!;
  const safePageIndex = Math.min(
    Math.max(0, activePageIndex),
    Math.max(0, activePack.pages.length - 1),
  );
  const activePage = activePack.pages[safePageIndex] ?? activePack.pages[0]!;
  const activeMarketplaceKit =
    marketplaceKits[activePack.id] ?? buildDefaultMarketplaceKit(activePack);

  const handleUndo = () => {
    undoPacks();
    setSelection(null);
  };
  const handleRedo = () => {
    redoPacks();
    setSelection(null);
  };

  const handleExportBackup = () => void downloadWorkspaceBackup(workspace);

  const handleImportBackup = async (file: File) => {
    const outcome = parseWorkspaceJson(await file.text());
    if (!outcome.ok) {
      setStorageNotice(
        outcome.reason === 'too_new'
          ? 'That backup was created by a newer version of this app.'
          : `Could not import backup: ${outcome.message}`,
      );
      return;
    }
    setPacks(outcome.workspace.packs, { coalesce: false });
    setMarketplaceKits(outcome.workspace.marketplaceKits);
    setActivePackId(outcome.workspace.packs[0]!.id);
    setActivePageIndex(0);
    setSelection(null);
    setStorageNotice(
      outcome.skipped.length > 0
        ? `Imported ${outcome.workspace.packs.length} pack(s); ${outcome.skipped.length} item(s) were invalid and skipped. Use Undo to revert the import.`
        : `Imported ${outcome.workspace.packs.length} pack(s). Use Undo to revert the import.`,
    );
  };

  const updateActivePack = (updater: (prev: FormPack) => FormPack) => {
    setPacks((prev) => updatePackById(prev, activePack.id, updater));
  };

  const updateActivePage = (updater: (prev: FormPage) => FormPage) => {
    updateActivePack((pack) => updatePageAt(pack, safePageIndex, updater));
  };

  /* ------------------------------------------------------------------------ */
  /*  Starter Presets & Page Navigation                                       */
  /* ------------------------------------------------------------------------ */

  const handleLoadStarterPreset = (preset: StarterPreset) => {
    const fresh: FormPack = {
      ...structuredClone(preset),
      id: uid('pack'),
    };
    const isInitialBlankOnly = packs.length === 1 && packs[0]?.id === SEED_FORM_PACKS[0]?.id;
    if (isInitialBlankOnly) {
      setPacks([fresh], { coalesce: false });
    } else {
      setPacks((prev) => [fresh, ...prev], { coalesce: false });
    }
    setActivePackId(fresh.id);
    setActivePageIndex(0);
    setSelection(null);
    setSelectedCardIds(new Set());
    setExportError(null);
    setStarterModalOpen(false);
    setMobilePane('canvas');
  };

  const handleSelectPack = (packId: string) => {
    if (packId === activePack.id) return;
    setActivePackId(packId);
    setActivePageIndex(0);
    setSelection(null);
    setSelectedCardIds(new Set());
    setExportError(null);
  };

  const handleRenamePack = (packId: string, name: string) => {
    setPacks((prev) => updatePackById(prev, packId, (p) => ({ ...p, name })));
  };

  const handleDuplicatePack = (packId: string) => {
    const source = packs.find((p) => p.id === packId);
    if (!source) return;
    const copy: FormPack = {
      ...structuredClone(source),
      id: uid('pack'),
      name: `${source.name} (Copy)`,
    };
    const idx = packs.findIndex((p) => p.id === packId);
    setPacks(
      (prev) => {
        const next = [...prev];
        next.splice(idx + 1, 0, copy);
        return next;
      },
      { coalesce: false },
    );
    setActivePackId(copy.id);
    setActivePageIndex(0);
    setSelection(null);
    setSelectedCardIds(new Set());
  };

  const handleDeletePack = (packId: string) => {
    if (packs.length <= 1) return;
    const idx = packs.findIndex((p) => p.id === packId);
    if (idx < 0) return;
    const remaining = packs.filter((p) => p.id !== packId);
    setPacks(remaining, { coalesce: false });
    if (activePack.id === packId) {
      const nextActive = remaining[Math.max(0, idx - 1)] ?? remaining[0];
      if (nextActive) setActivePackId(nextActive.id);
      setActivePageIndex(0);
      setSelection(null);
      setSelectedCardIds(new Set());
    }
  };

  const handleSelectPage = (index: number) => {
    const clamped = Math.min(Math.max(0, index), Math.max(0, activePack.pages.length - 1));
    setActivePageIndex(clamped);
    setSelection(null);
  };

  const handleReorderPages = (fromIndex: number, toIndex: number) => {
    if (!isValidReorder(activePack.pages.length, fromIndex, toIndex)) return;
    updateActivePack((pack) => reorderPages(pack, fromIndex, toIndex));
    setActivePageIndex(activeIndexAfterReorder(safePageIndex, fromIndex, toIndex));
    setSelection(null);
  };

  const handleAddBlankPage = () => {
    const newPage = createBlankFormPage(activePack.pages.length + 1, activePack.theme);
    const nextIdx = activePack.pages.length;
    updateActivePack((pack) => insertPage(pack, newPage, pack.pages.length));
    setActivePageIndex(nextIdx);
    setSelection(null);
  };

  const handleDuplicatePageAt = (index: number) => {
    const source = activePack.pages[index];
    if (!source) return;
    const duplicated = clonePageWithFreshIds(source);
    const insertIdx = index + 1;
    updateActivePack((pack) => insertPage(pack, duplicated, insertIdx));
    setActivePageIndex(insertIdx);
    setSelection(null);
  };

  const handleDuplicatePage = () => {
    handleDuplicatePageAt(safePageIndex);
  };

  const handleDeletePageAt = (index: number) => {
    if (activePack.pages.length <= 1 || index < 0 || index >= activePack.pages.length) return;
    updateActivePack((pack) => deletePageAt(pack, index));
    if (safePageIndex > index) {
      setActivePageIndex(safePageIndex - 1);
    } else if (safePageIndex === index) {
      setActivePageIndex(Math.max(0, index - 1));
    }
    setSelection(null);
  };

  const handleDeletePage = () => {
    handleDeletePageAt(safePageIndex);
  };

  const handleResetSeeds = () => {
    const fresh = structuredClone(SEED_FORM_PACKS);
    setPacks(fresh, { coalesce: false });
    setActivePackId(fresh[0]!.id);
    setActivePageIndex(0);
    setSelection(null);
    setExportError(null);
  };

  /* ------------------------------------------------------------------------ */
  /*  Brand & Theme Controls                                                  */
  /* ------------------------------------------------------------------------ */

  const handleUpdatePackTheme = (updater: (prev: BrandTheme) => BrandTheme) => {
    updateActivePack((pack) => updatePackTheme(pack, safePageIndex, updater));
  };

  const handleApplyPreset = (preset: FormPackThemePreset) => {
    updateActivePack((pack) => applyThemePreset(pack, safePageIndex, preset));
  };

  const handleSetPageMode = (mode: ThemeMode) => {
    updateActivePack((pack) =>
      updatePageAt(pack, safePageIndex, () => setPageMode(pack, safePageIndex, mode)),
    );
  };

  const handleSetPackMode = (mode: ThemeMode) => {
    updateActivePack((pack) => setPackMode(pack, mode));
  };

  const handleApplyHeaderStyleAll = (headerStyle: PageHeaderStyle) => {
    updateActivePack((pack) => ({
      ...pack,
      pages: pack.pages.map((pg) => ({ ...pg, headerStyle })),
    }));
  };

  const handleApplyFooterStyleAll = (footerStyle: PageFooterStyle) => {
    updateActivePack((pack) => ({
      ...pack,
      pages: pack.pages.map((pg) => ({ ...pg, footerStyle })),
    }));
  };

  const handleApplyCardVariantAll = (variant: SectionCardVariant) => {
    updateActivePack((pack) => ({
      ...pack,
      pages: pack.pages.map((pg) => ({
        ...pg,
        rows: pg.rows.map((row) => ({
          ...row,
          columns: row.columns.map((col) => ({
            ...col,
            cards: col.cards.map((card) => ({ ...card, variant })),
          })),
        })),
      })),
    }));
  };

  /* ------------------------------------------------------------------------ */
  /*  Row, Card & Block Editing                                               */
  /* ------------------------------------------------------------------------ */

  const handleInsertRowAt = (index: number) => {
    const newCard = createDefaultSectionCard('New Section');
    const newRow: GridRow = {
      id: uid('row'),
      columns: [
        {
          colSpan: 12,
          cards: [newCard],
        },
      ],
    };
    updateActivePage((page) => insertRowAt(page, newRow, index));
    setSelection({
      rowId: newRow.id,
      colIndex: 0,
      cardId: newCard.id,
      blockIndex: 0,
    });
  };

  const handleAddRow = () => {
    handleInsertRowAt(activePage.rows.length);
  };

  const handleAddQuickSection = (presetId: QuickSectionPresetId) => {
    const newRow = createQuickSectionRow(presetId);
    updateActivePage((page) => insertRowAt(page, newRow, page.rows.length));
    const firstCard = newRow.columns[0]?.cards[0];
    if (firstCard) {
      setSelection({ rowId: newRow.id, colIndex: 0, cardId: firstCard.id, blockIndex: 0 });
      setSelectedCardIds(new Set([firstCard.id]));
    }
  };

  const handleDuplicateRow = (rowIndex: number) => {
    updateActivePage((page) => duplicateRow(page, rowIndex));
  };

  const handleMoveRow = (rowIndex: number, direction: -1 | 1) => {
    updateActivePage((page) => moveRow(page, rowIndex, direction));
  };

  const handleMoveRowToPage = (rowIndex: number, targetPageIndex: number) => {
    const movedRow = activePage.rows[rowIndex];
    if (!movedRow || targetPageIndex === safePageIndex) return;
    updateActivePack((pack) => moveRowToPage(pack, safePageIndex, rowIndex, targetPageIndex));
    setActivePageIndex(targetPageIndex);
    setSelection(null);
  };

  const handleUpdateRow = (rowIndex: number, updater: (row: GridRow) => GridRow) => {
    updateActivePage((page) => updateRow(page, rowIndex, updater));
  };

  const handleResizeRowColumns = (rowIndex: number, dividerIndex: number, deltaCols: number) => {
    const targetRow = activePage.rows[rowIndex];
    if (!targetRow) return;
    updateActivePage((page) => resizeRowColumns(page, rowIndex, dividerIndex, deltaCols));
  };

  const handleDeleteRow = (rowIndex: number) => {
    const removedRow = activePage.rows[rowIndex];
    if (!removedRow) return;
    updateActivePage((page) => deleteRow(page, rowIndex));
    if (selection?.rowId === removedRow.id) {
      setSelection(null);
    }
  };

  const handleChangeRowSplit = (rowIndex: number, split: RowSplitPreset) => {
    const targetRow = activePage.rows[rowIndex];
    if (!targetRow) return;
    const nextPage = changeRowSplit(activePage, rowIndex, split);
    updateActivePage((page) => changeRowSplit(page, rowIndex, split));
    if (selection?.rowId === targetRow.id) {
      const relocated = findCardAddressById(nextPage, selection.cardId);
      setSelection(relocated ? { ...relocated, blockIndex: selection.blockIndex } : null);
    }
  };

  const handleMoveCard = (rowId: string, colIndex: number, cardId: string, direction: -1 | 1) => {
    updateActivePage((page) => moveCard(page, { rowId, colIndex, cardId }, direction));
  };

  const handleAddCardRelative = (
    rowId: string,
    colIndex: number,
    cardId: string,
    position: 'above' | 'below',
  ) => {
    const newCard = createDefaultSectionCard('New Section');
    updateActivePage((page) =>
      insertCardRelative(page, { rowId, colIndex, cardId }, position, newCard),
    );
    setSelection({ rowId, colIndex, cardId: newCard.id, blockIndex: 0 });
  };

  const handleMoveOrCopyCardToPage = (
    rowId: string,
    colIndex: number,
    cardId: string,
    targetPageIndex: number,
    mode: 'move' | 'copy',
  ) => {
    if (mode === 'move' && targetPageIndex === safePageIndex) return;
    updateActivePack((pack) =>
      moveOrCopyCardToPage(pack, safePageIndex, { rowId, colIndex, cardId }, targetPageIndex, mode),
    );
    setActivePageIndex(targetPageIndex);
    setSelection(null);
  };

  const handleSaveSnippet = (name: string, card: SectionCard) => {
    setSnippets(saveUserSnippet(name, card));
  };

  const handleDeleteSnippet = (snippetId: string) => {
    setSnippets(deleteUserSnippet(snippetId));
  };

  const handleInsertSnippet = (snippet: SavedCardSnippet) => {
    const freshCard: SectionCard = { ...structuredClone(snippet.card), id: uid('card') };
    if (selection) {
      updateActivePage((page) =>
        insertCardRelative(
          page,
          { rowId: selection.rowId, colIndex: selection.colIndex, cardId: selection.cardId },
          'below',
          freshCard,
        ),
      );
      setSelection({
        rowId: selection.rowId,
        colIndex: selection.colIndex,
        cardId: freshCard.id,
        blockIndex: 0,
      });
    } else {
      const newRow: GridRow = {
        id: uid('row'),
        columns: [{ colSpan: 12, cards: [freshCard] }],
      };
      updateActivePage((page) => insertRowAt(page, newRow, page.rows.length));
      setSelection({ rowId: newRow.id, colIndex: 0, cardId: freshCard.id, blockIndex: 0 });
    }
  };

  const handleBulkVariant = (variant: SectionCardVariant) => {
    if (selectedCardIds.size === 0) return;
    updateActivePage((page) =>
      updateCardsByIds(page, selectedCardIds, (card) => ({ ...card, variant })),
    );
  };

  const handleBulkMove = (direction: -1 | 1) => {
    if (selectedCardIds.size === 0) return;
    updateActivePage((page) => moveCardsByIds(page, selectedCardIds, direction));
  };

  const handleBulkSplit = (split: RowSplitPreset) => {
    if (selectedCardIds.size === 0) return;
    updateActivePage((page) => setSplitForCardRows(page, selectedCardIds, split));
  };

  const handleBulkAlign = (align: RowVerticalAlign) => {
    if (selectedCardIds.size === 0) return;
    updateActivePage((page) => setRowsAlignForCards(page, selectedCardIds, align));
  };

  const handleBulkDelete = () => {
    if (selectedCardIds.size === 0) return;
    updateActivePage((page) => deleteCardsByIds(page, selectedCardIds));
    setSelection(null);
    setSelectedCardIds(new Set());
  };

  const usedFieldNames = useMemo(() => collectPackFieldNames(activePack), [activePack]);

  const handleDuplicateCard = (rowId: string, colIndex: number, cardId: string) => {
    const addr = { rowId, colIndex, cardId };
    if (!findCard(activePage, addr)) return;
    const createdId = uid('card');
    updateActivePage((page) => duplicateCard(page, addr, createdId));
    setSelection({ rowId, colIndex, cardId: createdId, blockIndex: 0 });
  };

  const handleDeleteCard = (rowId: string, colIndex: number, cardId: string) => {
    updateActivePage((page) => deleteCard(page, { rowId, colIndex, cardId }));
    if (selection?.cardId === cardId) {
      setSelection(null);
    }
  };

  const handleUpdateCard = (
    rowId: string,
    colIndex: number,
    cardId: string,
    updater: (prev: SectionCard) => SectionCard,
  ) => {
    updateActivePage((page) => updateCard(page, { rowId, colIndex, cardId }, updater));
  };

  const handleAddBlockToCard = (
    rowId: string,
    colIndex: number,
    cardId: string,
    blockType: FormBlockType,
  ) => {
    const addr = { rowId, colIndex, cardId };
    const existing = findCard(activePage, addr);
    if (!existing) return;
    const nextBlockIndex = existing.blocks.length;
    const newBlock = createDefaultFormBlock(blockType);
    handleUpdateCard(rowId, colIndex, cardId, (card) => appendBlock(card, newBlock));
    setSelection({
      rowId,
      colIndex,
      cardId,
      blockIndex: nextBlockIndex,
    });
  };

  const handleUpdateBlock = (
    rowId: string,
    colIndex: number,
    cardId: string,
    blockIndex: number,
    updater: (prev: FormBlock) => FormBlock,
  ) => {
    handleUpdateCard(rowId, colIndex, cardId, (card) => updateBlockAt(card, blockIndex, updater));
  };

  const handleDeleteBlock = (
    rowId: string,
    colIndex: number,
    cardId: string,
    blockIndex: number,
  ) => {
    handleUpdateCard(rowId, colIndex, cardId, (card) => removeBlockAt(card, blockIndex));
    setSelection((prev) =>
      prev && prev.cardId === cardId ? { ...prev, blockIndex: Math.max(0, blockIndex - 1) } : prev,
    );
  };

  const handleSelectCard = (next: SelectedCardTarget | null, additive = false) => {
    if (!next) {
      setSelection(null);
      setSelectedCardIds(new Set());
      return;
    }
    if (additive) {
      setSelectedCardIds((prev) => {
        const updated = new Set(prev);
        if (selection && !updated.has(selection.cardId)) {
          updated.add(selection.cardId);
        }
        if (updated.has(next.cardId)) {
          updated.delete(next.cardId);
        } else {
          updated.add(next.cardId);
        }
        return updated;
      });
      setSelection(next);
    } else {
      setSelection(next);
      setSelectedCardIds(new Set([next.cardId]));
    }
  };

  const handleDropCard = (
    from: { rowId: string; colIndex: number; cardId: string },
    to: { rowId: string; colIndex: number; beforeCardId?: string },
  ) => {
    updateActivePage((page) => moveCardTo(page, from, to));
    setSelection({ rowId: to.rowId, colIndex: to.colIndex, cardId: from.cardId, blockIndex: 0 });
    setSelectedCardIds(new Set([from.cardId]));
  };

  const handleCopySelectedCards = () => {
    const ids =
      selectedCardIds.size > 0
        ? selectedCardIds
        : selection
          ? new Set([selection.cardId])
          : new Set<string>();
    if (ids.size === 0) return;
    const found: SectionCard[] = [];
    for (const row of activePage.rows) {
      for (const col of row.columns) {
        for (const card of col.cards) {
          if (ids.has(card.id)) found.push(structuredClone(card));
        }
      }
    }
    if (found.length > 0) setClipboardCards(found);
  };

  const handlePasteCards = () => {
    if (clipboardCards.length === 0) return;
    const target = selection
      ? { rowId: selection.rowId, colIndex: selection.colIndex, afterCardId: selection.cardId }
      : null;
    const { page: nextPage, insertedIds } = insertCardsAt(activePage, target, clipboardCards);
    if (insertedIds.length === 0) return;
    updateActivePage(() => nextPage);
    setSelectedCardIds(new Set(insertedIds));
  };

  const handleRestoreRecoveredWorkspace = (recovered: Workspace) => {
    setPacks(recovered.packs);
    setMarketplaceKits(recovered.marketplaceKits);
    setActivePackId(recovered.packs[0]!.id);
    setActivePageIndex(0);
    setSelection(null);
    setSelectedCardIds(new Set());
    setStorageNotice('Restored recovery snapshot. Use Undo to revert if needed.');
  };

  /* ------------------------------------------------------------------------ */
  /*  Keyboard Shortcuts                                                      */
  /* ------------------------------------------------------------------------ */

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        if (recoveryOpen) setRecoveryOpen(false);
        else if (shortcutsOpen) setShortcutsOpen(false);
        else if (starterModalOpen) setStarterModalOpen(false);
        else if (pdfPreviewOpen) setPdfPreviewOpen(false);
        else if (aiModalOpen) setAiModalOpen(false);
        else if (marketplaceDrawerOpen) setMarketplaceDrawerOpen(false);
        else if (selection || selectedCardIds.size > 0) {
          setSelection(null);
          setSelectedCardIds(new Set());
        }
        return;
      }
      const t = e.target as HTMLElement | null;
      if (
        t &&
        (t.tagName === 'INPUT' ||
          t.tagName === 'TEXTAREA' ||
          t.tagName === 'SELECT' ||
          t.isContentEditable)
      ) {
        return; // keep native text undo inside fields
      }
      if (e.key === '?' && !e.ctrlKey && !e.metaKey && !e.altKey) {
        if (
          !recoveryOpen &&
          !starterModalOpen &&
          !pdfPreviewOpen &&
          !aiModalOpen &&
          !marketplaceDrawerOpen
        ) {
          e.preventDefault();
          setShortcutsOpen((v) => !v);
          return;
        }
      }
      if (
        recoveryOpen ||
        shortcutsOpen ||
        starterModalOpen ||
        pdfPreviewOpen ||
        aiModalOpen ||
        marketplaceDrawerOpen
      )
        return;

      // Card keyboard controls (when one or more cards are selected on the canvas)
      if ((selection || selectedCardIds.size > 0) && !e.ctrlKey && !e.metaKey) {
        if (e.key === 'Delete' || e.key === 'Backspace') {
          e.preventDefault();
          if (selectedCardIds.size > 1) {
            updateActivePage((page) => deleteCardsByIds(page, selectedCardIds));
            setSelection(null);
            setSelectedCardIds(new Set());
          } else if (selection) {
            handleDeleteCard(selection.rowId, selection.colIndex, selection.cardId);
            setSelectedCardIds(new Set());
          }
          return;
        }
        if (selection && e.altKey && (e.key === 'ArrowUp' || e.key === 'ArrowDown')) {
          e.preventDefault();
          handleMoveCard(
            selection.rowId,
            selection.colIndex,
            selection.cardId,
            e.key === 'ArrowUp' ? -1 : 1,
          );
          return;
        }
      }
      if (!(e.ctrlKey || e.metaKey)) return;
      const k = e.key.toLowerCase();
      if (k === 'c' && (selection || selectedCardIds.size > 0)) {
        e.preventDefault();
        handleCopySelectedCards();
        return;
      }
      if (k === 'v' && clipboardCards.length > 0) {
        e.preventDefault();
        handlePasteCards();
        return;
      }
      if (k === 'd' && selection) {
        e.preventDefault();
        handleDuplicateCard(selection.rowId, selection.colIndex, selection.cardId);
        return;
      }
      if (k === 'z' && !e.shiftKey) {
        e.preventDefault();
        handleUndo();
      } else if (k === 'y' || (k === 'z' && e.shiftKey)) {
        e.preventDefault();
        handleRedo();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  });

  /* ------------------------------------------------------------------------ */
  /*  Exporters                                                               */
  /* ------------------------------------------------------------------------ */

  const handleExportPdf = async () => {
    setExportError(null);
    setExportState('pdf');
    try {
      const { exportFillablePdf } = await import('./lib/exporters/exportFillablePdf');
      await exportFillablePdf(activePack);
      setExportState('pdf-done');
      window.setTimeout(() => setExportState('idle'), 2200);
    } catch (err) {
      setExportState('idle');
      setExportError(err instanceof Error ? err.message : 'Failed to generate fillable PDF.');
    }
  };

  const handleExportHtml = async () => {
    setExportError(null);
    setExportState('html');
    try {
      const { exportHtml } = await import('./lib/exporters/exportHtml');
      await exportHtml(activePack);
      setExportState('html-done');
      window.setTimeout(() => setExportState('idle'), 2200);
    } catch (err) {
      setExportState('idle');
      setExportError(err instanceof Error ? err.message : 'Failed to export print-ready HTML.');
    }
  };

  const handlePackGenerated = (payload: GeneratedFormPackPayload) => {
    setPacks((prev) => [payload.pack, ...prev], { coalesce: false });
    setMarketplaceKits((prev) => ({
      ...prev,
      [payload.pack.id]: payload.marketplaceKit,
    }));
    setActivePackId(payload.pack.id);
    setActivePageIndex(0);
    setSelection(null);
    setExportError(null);
    setGeneratedNotice(
      `Generated ${payload.pack.pages.length}-page "${payload.pack.name}" + Etsy/Gumroad Marketplace Listing Kit.`,
    );
  };

  return (
    <div className="h-dvh overflow-hidden flex flex-col bg-[#E8ECEF] text-slate-900">
      {/* Skip link for keyboard accessibility */}
      <a
        href="#canvas-main"
        className="sr-only focus:not-sr-only focus:fixed focus:top-2 focus:left-2 focus:z-50 focus:px-3 focus:py-2 focus:rounded-lg focus:bg-[#103254] focus:text-white focus:text-xs focus:font-semibold focus:shadow-lg"
      >
        Skip to form canvas
      </a>

      {/* Compact Responsive Top Studio Toolbar */}
      <header className="h-10 shrink-0 bg-white border-b border-slate-200 px-2.5 flex items-center justify-between gap-2 z-30">
        {/* Brand Mark */}
        <div className="flex items-center gap-1.5 sm:gap-2 min-w-0">
          <div className="w-7 h-7 rounded-md bg-[#103254] text-white flex items-center justify-center shrink-0">
            <Layers className="w-3.5 h-3.5" />
          </div>
          <div className="hidden min-[380px]:flex items-baseline gap-1.5 min-w-0">
            <span className="text-xs sm:text-sm font-bold tracking-tight text-slate-900 whitespace-nowrap">
              FormForge
              <span className="hidden sm:inline"> Studio</span>
            </span>
          </div>
        </div>

        {/* Center Contextual Breadcrumb (wide desktop only) */}
        <div className="hidden 2xl:flex items-center gap-1.5 text-[11px] text-slate-500 min-w-0 truncate">
          <span className="font-medium text-slate-800 truncate max-w-[160px]">
            {activePack.theme.companyName}
          </span>
          <span className="text-slate-300">/</span>
          <span className="truncate max-w-[160px]">{activePack.name}</span>
          <span className="text-slate-300">/</span>
          <span className="tabular-nums text-slate-700 font-medium whitespace-nowrap">
            Page {safePageIndex + 1}/{activePack.pages.length}
          </span>
        </div>

        {/* Right Compact Action Bar */}
        <div className="flex items-center gap-1 sm:gap-1.5 shrink-0">
          <span
            role="status"
            aria-live="polite"
            className={`hidden xl:inline-flex items-center gap-1 text-[11px] whitespace-nowrap mr-1 ${
              autosave.status === 'error' || saveBlocked ? 'text-red-600' : 'text-slate-500'
            }`}
            title={autosave.error ?? undefined}
          >
            {saveBlocked ? (
              t('notSaving')
            ) : autosave.status === 'saving' ? (
              <>
                <Loader2 className="w-3 h-3 animate-spin" /> {t('saving')}
              </>
            ) : autosave.status === 'error' ? (
              t('saveFailed')
            ) : (
              <>
                <Check className="w-3 h-3 text-emerald-600" /> {t('saved')}
              </>
            )}
          </span>

          <button
            type="button"
            onClick={() => setAiModalOpen(true)}
            aria-label={t('aiFormPack')}
            title={t('aiFormPack')}
            className="hidden sm:inline-flex h-7 px-2 rounded-md border border-amber-300/90 bg-amber-50 hover:bg-amber-100/80 text-slate-900 text-[11px] font-semibold items-center gap-1 whitespace-nowrap shrink-0 transition cursor-pointer"
          >
            <Sparkles className="w-3.5 h-3.5 text-amber-600" />
            <span className="hidden md:inline">{t('aiPack')}</span>
          </button>

          <button
            type="button"
            onClick={() => setMarketplaceDrawerOpen(true)}
            title={t('marketplaceKit')}
            className="hidden xl:inline-flex h-7 px-2 rounded-md border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 text-[11px] font-medium items-center gap-1 whitespace-nowrap shrink-0 transition cursor-pointer"
          >
            <ShoppingBag className="w-3.5 h-3.5 text-slate-500" />
            {t('kit')}
          </button>

          {/* Desktop Panel Toggles */}
          <div className="hidden lg:inline-flex items-center rounded-md border border-slate-200 bg-white overflow-hidden shrink-0">
            <button
              type="button"
              onClick={() => setLeftPanelOpen((v) => !v)}
              aria-pressed={leftPanelOpen}
              aria-label="Toggle left panel"
              title="Toggle left panel"
              className={`h-7 w-7 inline-flex items-center justify-center transition cursor-pointer ${
                leftPanelOpen
                  ? 'bg-slate-100 text-slate-900'
                  : 'text-slate-500 hover:bg-slate-50 hover:text-slate-800'
              }`}
            >
              <PanelLeft className="w-3.5 h-3.5" />
            </button>
            <button
              type="button"
              onClick={() => setRightPanelOpen((v) => !v)}
              aria-pressed={rightPanelOpen}
              aria-label="Toggle inspector panel"
              title="Toggle inspector panel"
              className={`h-7 w-7 border-l border-slate-200 inline-flex items-center justify-center transition cursor-pointer ${
                rightPanelOpen
                  ? 'bg-slate-100 text-slate-900'
                  : 'text-slate-500 hover:bg-slate-50 hover:text-slate-800'
              }`}
            >
              <PanelRight className="w-3.5 h-3.5" />
            </button>
          </div>

          {/* Undo / Redo Segmented Group */}
          <div className="inline-flex items-center rounded-md border border-slate-200 bg-white overflow-hidden shrink-0">
            <button
              type="button"
              onClick={handleUndo}
              disabled={!canUndo}
              aria-label="Undo (Ctrl+Z)"
              title="Undo (Ctrl+Z)"
              className="h-7 w-7 hover:bg-slate-50 text-slate-700 inline-flex items-center justify-center transition cursor-pointer disabled:opacity-35 disabled:cursor-not-allowed"
            >
              <Undo2 className="w-3.5 h-3.5" />
            </button>
            <button
              type="button"
              onClick={handleRedo}
              disabled={!canRedo}
              aria-label="Redo (Ctrl+Y)"
              title="Redo (Ctrl+Y)"
              className="h-7 w-7 border-l border-slate-200 hover:bg-slate-50 text-slate-700 inline-flex items-center justify-center transition cursor-pointer disabled:opacity-35 disabled:cursor-not-allowed"
            >
              <Redo2 className="w-3.5 h-3.5" />
            </button>
          </div>

          <button
            type="button"
            onClick={handleDuplicatePage}
            title="Duplicate current page"
            className="hidden xl:inline-flex h-7 px-2 rounded-md border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 text-[11px] font-medium items-center gap-1 whitespace-nowrap shrink-0 transition cursor-pointer"
          >
            <Copy className="w-3.5 h-3.5 text-slate-500" />
            Duplicate
          </button>

          <button
            type="button"
            onClick={handleExportHtml}
            disabled={exportState === 'pdf' || exportState === 'html'}
            title="Export Print HTML"
            className="hidden lg:inline-flex h-7 px-2 rounded-md border border-slate-300 bg-white hover:bg-slate-50 text-slate-800 text-[11px] font-medium items-center gap-1 whitespace-nowrap shrink-0 transition disabled:opacity-50 cursor-pointer"
          >
            {exportState === 'html-done' ? (
              <Check className="w-3.5 h-3.5 text-emerald-600" />
            ) : (
              <FileCode2 className="w-3.5 h-3.5 text-slate-600" />
            )}
            {exportState === 'html-done' ? 'Saved' : 'HTML'}
          </button>

          <button
            type="button"
            onClick={() => setPdfPreviewOpen(true)}
            disabled={exportState === 'pdf' || exportState === 'html'}
            aria-label={t('previewPdf')}
            title={t('previewPdf')}
            className="h-7 px-2 rounded-md border border-slate-300 bg-white hover:bg-slate-50 text-slate-800 text-[11px] font-medium inline-flex items-center gap-1 whitespace-nowrap shrink-0 transition disabled:opacity-50 cursor-pointer"
          >
            <Eye className="w-3.5 h-3.5 text-slate-600" />
            <span className="hidden sm:inline">{t('previewPdf')}</span>
          </button>

          <button
            type="button"
            onClick={handleExportPdf}
            disabled={exportState === 'pdf' || exportState === 'html'}
            title={t('exportPdf')}
            className="h-7 px-2.5 rounded-md bg-[#103254] hover:bg-[#0B243E] text-white text-[11px] font-semibold inline-flex items-center gap-1 whitespace-nowrap shrink-0 shadow-xs transition disabled:opacity-60 cursor-pointer"
          >
            {exportState === 'pdf' ? (
              <Loader2 className="w-3.5 h-3.5 animate-spin" />
            ) : exportState === 'pdf-done' ? (
              <Check className="w-3.5 h-3.5 text-emerald-300" />
            ) : (
              <FileDown className="w-3.5 h-3.5" />
            )}
            <span>
              {exportState === 'pdf' ? (
                t('building')
              ) : exportState === 'pdf-done' ? (
                t('saved')
              ) : (
                <>
                  <span className="hidden sm:inline">{t('exportPdf')}</span>
                  <span className="sm:hidden">{t('pdfShort')}</span>
                </>
              )}
            </span>
          </button>

          {/* Compact Overflow / Tools Menu */}
          <div className="relative">
            <button
              type="button"
              onClick={() => setMoreMenuOpen((v) => !v)}
              aria-expanded={moreMenuOpen}
              aria-label="More actions"
              title="More actions & shortcuts"
              className="h-7 w-7 rounded-md border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 inline-flex items-center justify-center shrink-0 transition cursor-pointer"
            >
              <MoreHorizontal className="w-3.5 h-3.5" />
            </button>
            {moreMenuOpen && (
              <>
                <div
                  className="fixed inset-0 z-40"
                  onClick={() => setMoreMenuOpen(false)}
                  aria-hidden="true"
                />
                <div className="absolute right-0 top-8 z-50 w-48 bg-white border border-slate-200 rounded-lg shadow-xl py-1 text-xs text-slate-700">
                  <button
                    type="button"
                    onClick={() => {
                      setMoreMenuOpen(false);
                      setAiModalOpen(true);
                    }}
                    className="sm:hidden w-full px-3 py-1.5 text-left hover:bg-slate-50 flex items-center gap-2 font-semibold text-amber-800 cursor-pointer"
                  >
                    <Sparkles className="w-3.5 h-3.5 text-amber-600" />
                    AI Form Pack
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setMoreMenuOpen(false);
                      setMarketplaceDrawerOpen(true);
                    }}
                    className="w-full px-3 py-1.5 text-left hover:bg-slate-50 flex items-center gap-2 cursor-pointer"
                  >
                    <ShoppingBag className="w-3.5 h-3.5 text-slate-500" />
                    Marketplace Kit
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setMoreMenuOpen(false);
                      handleDuplicatePage();
                    }}
                    className="w-full px-3 py-1.5 text-left hover:bg-slate-50 flex items-center gap-2 cursor-pointer"
                  >
                    <Copy className="w-3.5 h-3.5 text-slate-500" />
                    Duplicate Page
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setMoreMenuOpen(false);
                      void handleExportHtml();
                    }}
                    className="w-full px-3 py-1.5 text-left hover:bg-slate-50 flex items-center gap-2 cursor-pointer"
                  >
                    <FileCode2 className="w-3.5 h-3.5 text-slate-500" />
                    Export Print HTML
                  </button>
                  <div className="my-1 border-t border-slate-100" />
                  <button
                    type="button"
                    onClick={() => {
                      setMoreMenuOpen(false);
                      setShortcutsOpen(true);
                    }}
                    className="w-full px-3 py-1.5 text-left hover:bg-slate-50 flex items-center gap-2 cursor-pointer"
                  >
                    <HelpCircle className="w-3.5 h-3.5 text-slate-500" />
                    {t('shortcuts')}
                  </button>
                  <div className="my-1 border-t border-slate-100" />
                  <div className="px-3 py-1.5 flex items-center justify-between gap-2">
                    <span className="text-[11px] text-slate-500">{t('language')}</span>
                    <div className="inline-flex border border-slate-200 rounded overflow-hidden">
                      {LOCALE_OPTIONS.map((opt) => (
                        <button
                          key={opt.code}
                          type="button"
                          onClick={() => setLocale(opt.code)}
                          className={`px-1.5 py-0.5 text-[10px] font-semibold cursor-pointer ${
                            locale === opt.code
                              ? 'bg-slate-900 text-white'
                              : 'bg-white text-slate-600 hover:bg-slate-100'
                          }`}
                        >
                          {opt.label}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              </>
            )}
          </div>
        </div>
      </header>

      {/* Mobile & Tablet Bottom Navigation Bar (< 1024px) */}
      <nav
        aria-label="Workspace panels"
        className="order-last lg:hidden min-h-12 pb-[env(safe-area-inset-bottom)] shrink-0 bg-white border-t border-slate-200 grid grid-cols-3 text-[11px] font-semibold z-20"
      >
        <button
          type="button"
          onClick={() => setMobilePane('setup')}
          className={`flex flex-col items-center justify-center gap-0.5 py-1.5 transition-colors cursor-pointer ${
            mobilePane === 'setup'
              ? 'text-[#103254] bg-slate-50'
              : 'text-slate-500 hover:text-slate-800'
          }`}
        >
          <FileText className="w-4 h-4" />
          <span>{t('navSetup')}</span>
        </button>
        <button
          type="button"
          onClick={() => setMobilePane('canvas')}
          className={`flex flex-col items-center justify-center gap-0.5 py-1.5 transition-colors cursor-pointer ${
            mobilePane === 'canvas'
              ? 'text-[#103254] bg-slate-50'
              : 'text-slate-500 hover:text-slate-800'
          }`}
        >
          <Layers className="w-4 h-4" />
          <span>
            {t('navCanvas')}{' '}
            <span className="text-[10px] font-mono tabular-nums text-slate-400">
              {safePageIndex + 1}/{activePack.pages.length}
            </span>
          </span>
        </button>
        <button
          type="button"
          onClick={() => setMobilePane('inspector')}
          className={`relative flex flex-col items-center justify-center gap-0.5 py-1.5 transition-colors cursor-pointer ${
            mobilePane === 'inspector'
              ? 'text-[#103254] bg-slate-50'
              : 'text-slate-500 hover:text-slate-800'
          }`}
        >
          <div className="relative">
            <SlidersHorizontal className="w-4 h-4" />
            {selection && (
              <span
                className="absolute -top-0.5 -right-1.5 w-2 h-2 rounded-full bg-amber-500"
                aria-label="Card selected"
              />
            )}
          </div>
          <span>{selection ? t('navEditCard') : t('navInspector')}</span>
        </button>
      </nav>

      {/* Storage / Autosave Notices */}
      {(storageNotice || autosave.status === 'error' || saveBlocked) && (
        <div
          role="alert"
          className="bg-amber-50 border-b border-amber-200 text-amber-900 px-4 py-2 flex items-center justify-between gap-3 text-xs"
        >
          <div className="flex items-center gap-2 min-w-0">
            <AlertCircle className="w-4 h-4 shrink-0 text-amber-600" />
            <span>
              {autosave.status === 'error'
                ? autosave.error
                : saveBlocked
                  ? 'Saving is disabled to protect data from a newer app version.'
                  : storageNotice}
            </span>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            {autosave.status === 'error' && (
              <>
                <button
                  type="button"
                  onClick={autosave.retry}
                  className="px-2.5 py-1 rounded-md bg-amber-200 hover:bg-amber-300 font-semibold cursor-pointer"
                >
                  Retry
                </button>
                <button
                  type="button"
                  onClick={handleExportBackup}
                  className="px-2.5 py-1 rounded-md bg-amber-200 hover:bg-amber-300 font-semibold cursor-pointer"
                >
                  Download backup
                </button>
              </>
            )}
            {storageNotice && autosave.status !== 'error' && (
              <button
                type="button"
                onClick={() => setStorageNotice(undefined)}
                className="p-1 hover:text-amber-950 cursor-pointer"
                aria-label="Dismiss notice"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>
        </div>
      )}

      {/* AI Generation Success Banner */}
      {generatedNotice && (
        <div className="bg-slate-900 text-white px-4 py-2 flex items-center justify-between gap-3 text-xs">
          <div className="flex items-center gap-2 min-w-0">
            <Sparkles className="w-3.5 h-3.5 shrink-0 text-amber-400" />
            <span className="truncate">{generatedNotice}</span>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => {
                setMarketplaceDrawerOpen(true);
                setGeneratedNotice(null);
              }}
              className="px-2.5 py-1 rounded-md bg-amber-400 hover:bg-amber-300 text-slate-950 text-xs font-bold transition cursor-pointer"
            >
              Open Marketplace Kit
            </button>
            <button
              type="button"
              onClick={() => setGeneratedNotice(null)}
              className="p-1 text-slate-400 hover:text-white cursor-pointer"
              aria-label="Dismiss notice"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      )}

      {/* Inline Export Error Banner (if any) */}
      {exportError && (
        <div className="bg-red-50 border-b border-red-200 px-4 py-2 flex items-center justify-between gap-3 text-xs text-red-800">
          <div className="flex items-center gap-2">
            <AlertCircle className="w-4 h-4 shrink-0 text-red-600" />
            <span>{exportError}</span>
          </div>
          <button
            type="button"
            onClick={() => setExportError(null)}
            className="p-1 text-red-600 hover:text-red-900 cursor-pointer"
            aria-label="Dismiss error"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      )}

      {/* 3-Pane Studio Workspace (tabbed on mobile/tablet, 3-pane on lg+) */}
      <div className="flex-1 flex min-h-0 overflow-hidden">
        <div
          className={`${mobilePane === 'setup' ? 'flex w-full h-full' : 'hidden'} ${
            leftPanelOpen ? 'lg:flex lg:w-auto lg:h-full' : 'lg:hidden'
          }`}
        >
          <FormForgeSidebar
            packs={packs}
            activePack={activePack}
            activePage={activePage}
            activePageIndex={safePageIndex}
            onSelectPack={handleSelectPack}
            onRenamePack={handleRenamePack}
            onDuplicatePack={handleDuplicatePack}
            onDeletePack={handleDeletePack}
            onSelectStarterPreset={handleLoadStarterPreset}
            onOpenStarterModal={() => setStarterModalOpen(true)}
            onSelectPage={handleSelectPage}
            onReorderPages={handleReorderPages}
            onAddBlankPage={handleAddBlankPage}
            onDuplicatePageAt={handleDuplicatePageAt}
            onDeletePageAt={handleDeletePageAt}
            onUpdatePackTheme={handleUpdatePackTheme}
            onApplyPreset={handleApplyPreset}
            onUpdatePage={updateActivePage}
            onSetPageMode={handleSetPageMode}
            onSetPackMode={handleSetPackMode}
            onApplyHeaderStyleAll={handleApplyHeaderStyleAll}
            onApplyFooterStyleAll={handleApplyFooterStyleAll}
            onApplyCardVariantAll={handleApplyCardVariantAll}
            onResetSeeds={handleResetSeeds}
            onExportBackup={handleExportBackup}
            onImportBackup={handleImportBackup}
            onOpenRecovery={() => setRecoveryOpen(true)}
          />
        </div>

        <div
          className={`${mobilePane === 'canvas' ? 'flex flex-1 min-w-0 h-full' : 'hidden'} lg:flex lg:flex-1 lg:min-w-0 lg:h-full`}
        >
          <FormForgeCanvas
            packTheme={activePack.theme}
            page={activePage}
            pageIndex={safePageIndex}
            totalPages={activePack.pages.length}
            zoom={zoom}
            selection={selection}
            selectedCardIds={selectedCardIds}
            onChangeZoom={setZoom}
            onChangePage={handleSelectPage}
            onSelect={handleSelectCard}
            onUpdatePageMeta={(patch) => updateActivePage((prev) => ({ ...prev, ...patch }))}
            onAddRow={handleAddRow}
            onAddQuickSection={handleAddQuickSection}
            onInsertRowAt={handleInsertRowAt}
            onDuplicateRow={handleDuplicateRow}
            onMoveRow={handleMoveRow}
            onMoveRowToPage={handleMoveRowToPage}
            onUpdateRow={handleUpdateRow}
            onResizeRowColumns={handleResizeRowColumns}
            onDeleteRow={handleDeleteRow}
            onChangeRowSplit={handleChangeRowSplit}
            onMoveCard={handleMoveCard}
            onAddCardRelative={handleAddCardRelative}
            onDropCard={handleDropCard}
            onDuplicateCard={handleDuplicateCard}
            onDeleteCard={handleDeleteCard}
            onAddBlockToCard={handleAddBlockToCard}
            onUpdateCard={handleUpdateCard}
            onUpdateBlock={handleUpdateBlock}
            onBulkVariant={handleBulkVariant}
            onBulkMove={handleBulkMove}
            onBulkSplit={handleBulkSplit}
            onBulkAlign={handleBulkAlign}
            onBulkCopy={handleCopySelectedCards}
            onBulkDelete={handleBulkDelete}
            onClearSelection={() => {
              setSelection(null);
              setSelectedCardIds(new Set());
            }}
            snippets={snippets}
            onInsertSnippet={handleInsertSnippet}
            onOpenInspector={() => setMobilePane('inspector')}
          />
        </div>

        <div
          className={`${mobilePane === 'inspector' ? 'flex w-full h-full' : 'hidden'} ${
            rightPanelOpen ? 'lg:flex lg:w-auto lg:h-full' : 'lg:hidden'
          }`}
        >
          <FormForgeInspector
            packTheme={activePack.theme}
            page={activePage}
            pageIndex={safePageIndex}
            totalPages={activePack.pages.length}
            selection={selection}
            usedFieldNames={usedFieldNames}
            snippets={snippets}
            onSelect={setSelection}
            onUpdatePage={updateActivePage}
            onApplyHeaderStyleAll={handleApplyHeaderStyleAll}
            onApplyFooterStyleAll={handleApplyFooterStyleAll}
            onDuplicatePage={handleDuplicatePage}
            onDeletePage={handleDeletePage}
            onAddRow={handleAddRow}
            onAddCardRelative={handleAddCardRelative}
            onMoveOrCopyCardToPage={handleMoveOrCopyCardToPage}
            onSaveSnippet={handleSaveSnippet}
            onDeleteSnippet={handleDeleteSnippet}
            onInsertSnippet={handleInsertSnippet}
            onDuplicateCard={handleDuplicateCard}
            onDeleteCard={handleDeleteCard}
            onUpdateCard={handleUpdateCard}
            onUpdateBlock={handleUpdateBlock}
            onAddBlockToCard={handleAddBlockToCard}
            onDeleteBlock={handleDeleteBlock}
          />
        </div>
      </div>

      {/* AI Form Pack Generator Modal (lazy-loaded with blueprint data) */}
      {aiModalOpen && (
        <Suspense fallback={null}>
          <AiFormPackModal
            open={aiModalOpen}
            onClose={() => setAiModalOpen(false)}
            onGenerated={handlePackGenerated}
          />
        </Suspense>
      )}

      {/* Marketplace Listing Kit Slide-Over Drawer */}
      <MarketplaceKitDrawer
        open={marketplaceDrawerOpen}
        onClose={() => setMarketplaceDrawerOpen(false)}
        pack={activePack}
        kit={activeMarketplaceKit}
      />

      {/* Live PDF Preview & Preflight Modal (lazy-loaded) */}
      {pdfPreviewOpen && (
        <Suspense fallback={null}>
          <PdfPreviewModal
            open={pdfPreviewOpen}
            pack={activePack}
            onClose={() => setPdfPreviewOpen(false)}
            onSelectPage={handleSelectPage}
            onDownloadPdf={() => void handleExportPdf()}
          />
        </Suspense>
      )}

      {/* Starter Preset Picker Modal */}
      <StarterPresetModal
        open={starterModalOpen}
        isFirstVisit={isFirstVisit}
        onSelectPreset={handleLoadStarterPreset}
        onOpenAi={() => setAiModalOpen(true)}
        onClose={() => setStarterModalOpen(false)}
      />

      {/* Keyboard Shortcuts Help Modal */}
      <ShortcutsModal open={shortcutsOpen} onClose={() => setShortcutsOpen(false)} />

      {/* IndexedDB Recovery Snapshot Browser */}
      <RecoveryModal
        open={recoveryOpen}
        onRestoreWorkspace={handleRestoreRecoveredWorkspace}
        onClose={() => setRecoveryOpen(false)}
      />
    </div>
  );
}

/** Loads persisted data (IndexedDB, migrating legacy localStorage) before mounting the editor. */
export function App() {
  const [loaded, setLoaded] = useState<LoadResult | null>(null);
  const [fatal, setFatal] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    loadWorkspace()
      .then((r) => {
        if (!cancelled) setLoaded(r);
      })
      .catch((err: unknown) => {
        if (!cancelled) {
          setFatal(err instanceof Error ? err.message : 'Failed to load saved data');
        }
      });
    return () => {
      cancelled = true;
    };
  }, []);

  if (fatal) {
    return (
      <div className="min-h-screen flex items-center justify-center p-6 text-sm text-slate-700">
        Could not load saved data: {fatal}
      </div>
    );
  }
  if (!loaded) {
    return (
      <div
        className="min-h-screen flex items-center justify-center text-sm text-slate-500"
        role="status"
      >
        <Loader2 className="w-4 h-4 animate-spin mr-2" /> Loading your workspace...
      </div>
    );
  }
  return (
    <Studio
      initial={loaded.workspace}
      loadNotice={loaded.notice}
      saveBlocked={loaded.saveBlocked}
      isFirstVisit={loaded.source === 'seed'}
    />
  );
}

export default App;
