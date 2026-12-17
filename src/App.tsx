import { useEffect, useMemo, useState } from 'react';
import { useHistoryState } from './lib/useHistoryState';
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
  FileCode2,
  FileDown,
  Layers,
  Loader2,
  PanelLeft,
  PanelRight,
  Redo2,
  ShoppingBag,
  Sparkles,
  Undo2,
  X,
} from 'lucide-react';
import { AiFormPackModal } from './components/AiFormPackModal';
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
import {
  createBlankFormPage,
  createDefaultFormBlock,
  createDefaultSectionCard,
  uid,
  type FormPackThemePreset,
} from './data/formPackPresets';
import { SEED_FORM_PACKS } from './data/seedPacks';
import {
  resolvePageTheme,
  type BrandTheme,
  type ColSpan,
  type FormBlock,
  type FormBlockType,
  type FormPack,
  type FormPage,
  type GeneratedFormPackPayload,
  type GridRow,
  type MarketplaceListingKit,
  type SectionCard,
  type ThemeMode,
} from './types/formPack';

const SPLIT_SPANS: Record<RowSplitPreset, ColSpan[]> = {
  '12': [12],
  '6+6': [6, 6],
  '7+5': [7, 5],
  '8+4': [8, 4],
};

function clonePageWithFreshIds(source: FormPage): FormPage {
  const cloned = structuredClone(source);
  cloned.id = uid('page');
  cloned.title = `${source.title} (Copy)`;
  cloned.rows = cloned.rows.map((row) => ({
    ...row,
    id: uid('row'),
    columns: row.columns.map((col) => ({
      ...col,
      cards: col.cards.map((card) => ({
        ...card,
        id: uid('card'),
      })),
    })),
  }));
  return cloned;
}

function Studio({
  initial,
  loadNotice,
  saveBlocked,
}: {
  initial: Workspace;
  loadNotice?: string;
  saveBlocked: boolean;
}) {
  const {
    state: packs,
    set: setPacks,
    undo: undoPacks,
    redo: redoPacks,
    canUndo,
    canRedo,
  } = useHistoryState<FormPack[]>(() => initial.packs);
  const [marketplaceKits, setMarketplaceKits] = useState<
    Record<string, MarketplaceListingKit>
  >(() => initial.marketplaceKits);
  const [storageNotice, setStorageNotice] = useState<string | undefined>(
    loadNotice,
  );
  const workspace = useMemo(
    () => ({ packs, marketplaceKits }),
    [packs, marketplaceKits],
  );
  const autosave = useAutosave(workspace, saveBlocked);
  const [activePackId, setActivePackId] = useState<string>(
    () => packs[0]?.id ?? SEED_FORM_PACKS[0].id,
  );
  const [activePageIndex, setActivePageIndex] = useState<number>(0);
  const [selection, setSelection] = useState<SelectedCardTarget | null>(null);
  const [zoom, setZoom] = useState<number>(0.88);
  const [exportState, setExportState] = useState<
    'idle' | 'pdf' | 'html' | 'pdf-done' | 'html-done'
  >('idle');
  const [exportError, setExportError] = useState<string | null>(null);
  const [aiModalOpen, setAiModalOpen] = useState(false);
  const [marketplaceDrawerOpen, setMarketplaceDrawerOpen] = useState(false);
  const [generatedNotice, setGeneratedNotice] = useState<string | null>(null);
  const [leftPanelOpen, setLeftPanelOpen] = useState(true);
  const [rightPanelOpen, setRightPanelOpen] = useState(true);

  const activePack =
    packs.find((p) => p.id === activePackId) ?? packs[0] ?? SEED_FORM_PACKS[0];
  const safePageIndex = Math.min(
    Math.max(0, activePageIndex),
    Math.max(0, activePack.pages.length - 1),
  );
  const activePage = activePack.pages[safePageIndex] ?? activePack.pages[0];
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

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        if (aiModalOpen) setAiModalOpen(false);
        else if (marketplaceDrawerOpen) setMarketplaceDrawerOpen(false);
        else if (selection) setSelection(null);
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
      if (aiModalOpen || marketplaceDrawerOpen) return;

      // Card keyboard controls (when a card is selected on the canvas)
      if (selection && !e.ctrlKey && !e.metaKey) {
        const { rowId, colIndex, cardId } = selection;
        if (e.key === 'Delete' || e.key === 'Backspace') {
          e.preventDefault();
          handleDeleteCard(rowId, colIndex, cardId);
          return;
        }
        if (e.altKey && (e.key === 'ArrowUp' || e.key === 'ArrowDown')) {
          e.preventDefault();
          handleMoveCard(rowId, colIndex, cardId, e.key === 'ArrowUp' ? -1 : 1);
          return;
        }
      }
      if (!(e.ctrlKey || e.metaKey)) return;
      const k = e.key.toLowerCase();
      if (k === 'd' && selection) {
        e.preventDefault();
        handleDuplicateCard(
          selection.rowId,
          selection.colIndex,
          selection.cardId,
        );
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

  const handleExportBackup = () => downloadWorkspaceBackup(workspace);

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
    setPacks(outcome.workspace.packs);
    setMarketplaceKits(outcome.workspace.marketplaceKits);
    setActivePackId(outcome.workspace.packs[0].id);
    setActivePageIndex(0);
    setSelection(null);
    setStorageNotice(
      outcome.skipped.length > 0
        ? `Imported ${outcome.workspace.packs.length} pack(s); ${outcome.skipped.length} item(s) were invalid and skipped. Use Undo to revert the import.`
        : `Imported ${outcome.workspace.packs.length} pack(s). Use Undo to revert the import.`,
    );
  };

  const updateActivePack = (updater: (prev: FormPack) => FormPack) => {
    setPacks((prev) =>
      prev.map((pack) => (pack.id === activePack.id ? updater(pack) : pack)),
    );
  };

  const updateActivePage = (updater: (prev: FormPage) => FormPage) => {
    updateActivePack((pack) => ({
      ...pack,
      pages: pack.pages.map((page, idx) =>
        idx === safePageIndex ? updater(page) : page,
      ),
    }));
  };

  /* ------------------------------------------------------------------------ */
  /*  Pack & Page Navigation                                                  */
  /* ------------------------------------------------------------------------ */

  const handleSelectPack = (packId: string) => {
    setActivePackId(packId);
    setActivePageIndex(0);
    setSelection(null);
    setExportError(null);
  };

  const handleSelectPage = (index: number) => {
    const clamped = Math.min(
      Math.max(0, index),
      Math.max(0, activePack.pages.length - 1),
    );
    setActivePageIndex(clamped);
    setSelection(null);
  };

  const handleReorderPages = (fromIndex: number, toIndex: number) => {
    if (
      fromIndex === toIndex ||
      fromIndex < 0 ||
      toIndex < 0 ||
      fromIndex >= activePack.pages.length ||
      toIndex >= activePack.pages.length
    ) {
      return;
    }

    updateActivePack((pack) => {
      const nextPages = [...pack.pages];
      const [moved] = nextPages.splice(fromIndex, 1);
      nextPages.splice(toIndex, 0, moved);
      return { ...pack, pages: nextPages };
    });

    if (safePageIndex === fromIndex) {
      setActivePageIndex(toIndex);
    } else if (fromIndex < safePageIndex && toIndex >= safePageIndex) {
      setActivePageIndex(safePageIndex - 1);
    } else if (fromIndex > safePageIndex && toIndex <= safePageIndex) {
      setActivePageIndex(safePageIndex + 1);
    }
    setSelection(null);
  };

  const handleAddBlankPage = () => {
    const newPage = createBlankFormPage(
      activePack.pages.length + 1,
      activePack.theme,
    );
    const nextIdx = activePack.pages.length;
    updateActivePack((pack) => ({
      ...pack,
      pages: [...pack.pages, newPage],
    }));
    setActivePageIndex(nextIdx);
    setSelection(null);
  };

  const handleDuplicatePage = () => {
    const duplicated = clonePageWithFreshIds(activePage);
    const insertIdx = safePageIndex + 1;
    updateActivePack((pack) => {
      const nextPages = [...pack.pages];
      nextPages.splice(insertIdx, 0, duplicated);
      return { ...pack, pages: nextPages };
    });
    setActivePageIndex(insertIdx);
    setSelection(null);
  };

  const handleDeletePage = () => {
    if (activePack.pages.length <= 1) return;
    updateActivePack((pack) => ({
      ...pack,
      pages: pack.pages.filter((_, idx) => idx !== safePageIndex),
    }));
    setActivePageIndex(Math.max(0, safePageIndex - 1));
    setSelection(null);
  };

  const handleResetSeeds = () => {
    const fresh = structuredClone(SEED_FORM_PACKS);
    setPacks(fresh);
    setActivePackId(fresh[0].id);
    setActivePageIndex(0);
    setSelection(null);
    setExportError(null);
  };

  /* ------------------------------------------------------------------------ */
  /*  Brand & Theme Controls                                                  */
  /* ------------------------------------------------------------------------ */

  const handleUpdatePackTheme = (updater: (prev: BrandTheme) => BrandTheme) => {
    updateActivePack((pack) => {
      const nextTheme = updater(pack.theme);
      // Keep active page overrides synchronized when user explicitly picks colors
      const changedPaletteKeys = (
        Object.keys(nextTheme.palette) as Array<keyof BrandTheme['palette']>
      ).filter((k) => nextTheme.palette[k] !== pack.theme.palette[k]);

      const pages = pack.pages.map((page, idx) => {
        if (idx !== safePageIndex || !page.themeOverrides?.palette) return page;
        if (changedPaletteKeys.length === 0) return page;
        const nextOverridePalette = { ...page.themeOverrides.palette };
        for (const key of changedPaletteKeys) {
          delete nextOverridePalette[key];
        }
        const hasRemaining = Object.keys(nextOverridePalette).length > 0;
        return {
          ...page,
          themeOverrides: {
            ...page.themeOverrides,
            palette: hasRemaining ? nextOverridePalette : undefined,
          },
        };
      });

      return {
        ...pack,
        theme: nextTheme,
        pages,
      };
    });
  };

  const handleApplyPreset = (preset: FormPackThemePreset) => {
    updateActivePack((pack) => ({
      ...pack,
      theme: {
        ...pack.theme,
        mode: preset.mode,
        headingFont: preset.headingFont,
        bodyFont: preset.bodyFont,
        inputStyle: preset.inputStyle,
        cornerAccent: preset.cornerAccent,
        palette: { ...preset.palette },
      },
      pages: pack.pages.map((page, idx) =>
        idx === safePageIndex ? { ...page, themeOverrides: undefined } : page,
      ),
    }));
  };

  const handleSetPageMode = (mode: ThemeMode) => {
    const current = resolvePageTheme(activePack.theme, activePage);
    if (mode === 'dark') {
      updateActivePage((page) => ({
        ...page,
        themeOverrides: {
          ...page.themeOverrides,
          mode: 'dark',
          palette: {
            ...page.themeOverrides?.palette,
            pageBg: '#0F161B',
            cardBg: '#162129',
            cardHeaderBg: current.palette.accent,
            cardHeaderText: '#0F161B',
            border: '#2B3A45',
            primaryText: '#F4EFE8',
            mutedText: '#9AA8B3',
            accent: current.palette.accent,
            inputFill: '#1B2832',
          },
        },
      }));
    } else {
      const lightBasePalette =
        activePack.theme.mode === 'light'
          ? activePack.theme.palette
          : {
              pageBg: '#FFFFFF',
              cardBg: '#F7F9FC',
              cardHeaderBg: '#122938',
              cardHeaderText: '#FFFFFF',
              border: '#CBD5E1',
              primaryText: '#122938',
              mutedText: '#5B6B7C',
              accent: current.palette.accent,
              inputFill: '#F4F7FA',
            };
      updateActivePage((page) => ({
        ...page,
        themeOverrides:
          activePack.theme.mode === 'light'
            ? undefined
            : {
                ...page.themeOverrides,
                mode: 'light',
                palette: { ...lightBasePalette },
              },
      }));
    }
  };

  /* ------------------------------------------------------------------------ */
  /*  Row, Card & Block Editing                                               */
  /* ------------------------------------------------------------------------ */

  const handleAddRow = () => {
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
    updateActivePage((page) => ({
      ...page,
      rows: [...page.rows, newRow],
    }));
    setSelection({
      rowId: newRow.id,
      colIndex: 0,
      cardId: newCard.id,
      blockIndex: 0,
    });
  };

  const handleMoveRow = (rowIndex: number, direction: -1 | 1) => {
    const target = rowIndex + direction;
    if (target < 0 || target >= activePage.rows.length) return;
    updateActivePage((page) => {
      const nextRows = [...page.rows];
      const [moved] = nextRows.splice(rowIndex, 1);
      nextRows.splice(target, 0, moved);
      return { ...page, rows: nextRows };
    });
  };

  const handleDeleteRow = (rowIndex: number) => {
    const removedRow = activePage.rows[rowIndex];
    if (!removedRow) return;
    updateActivePage((page) => ({
      ...page,
      rows: page.rows.filter((_, idx) => idx !== rowIndex),
    }));
    if (selection?.rowId === removedRow.id) {
      setSelection(null);
    }
  };

  const handleChangeRowSplit = (rowIndex: number, split: RowSplitPreset) => {
    const spans = SPLIT_SPANS[split];
    const targetRow = activePage.rows[rowIndex];
    if (!targetRow) return;

    updateActivePage((page) => ({
      ...page,
      rows: page.rows.map((row, idx) => {
        if (idx !== rowIndex) return row;

        if (spans.length === 1) {
          const allCards = row.columns.flatMap((c) => c.cards);
          return {
            ...row,
            columns: [
              {
                colSpan: 12,
                cards:
                  allCards.length > 0
                    ? allCards
                    : [createDefaultSectionCard('Section')],
              },
            ],
          };
        }

        // Two-column split: 6+6, 7+5, or 8+4
        if (row.columns.length >= 2) {
          const col0Cards = row.columns[0].cards;
          const col1Cards = row.columns.slice(1).flatMap((c) => c.cards);
          return {
            ...row,
            columns: [
              { colSpan: spans[0], cards: col0Cards },
              {
                colSpan: spans[1],
                cards:
                  col1Cards.length > 0
                    ? col1Cards
                    : [createDefaultSectionCard('Additional Details')],
              },
            ],
          };
        }

        const existingCards = row.columns[0]?.cards ?? [];
        if (existingCards.length >= 2) {
          const splitPoint = Math.ceil(existingCards.length / 2);
          return {
            ...row,
            columns: [
              { colSpan: spans[0], cards: existingCards.slice(0, splitPoint) },
              { colSpan: spans[1], cards: existingCards.slice(splitPoint) },
            ],
          };
        }

        return {
          ...row,
          columns: [
            {
              colSpan: spans[0],
              cards:
                existingCards.length > 0
                  ? existingCards
                  : [createDefaultSectionCard('Primary Details')],
            },
            {
              colSpan: spans[1],
              cards: [createDefaultSectionCard('Secondary Details')],
            },
          ],
        };
      }),
    }));

    if (selection?.rowId === targetRow.id) {
      setSelection(null);
    }
  };

  const handleMoveCard = (
    rowId: string,
    colIndex: number,
    cardId: string,
    direction: -1 | 1,
  ) => {
    updateActivePage((page) => ({
      ...page,
      rows: page.rows.map((row) => {
        if (row.id !== rowId) return row;
        return {
          ...row,
          columns: row.columns.map((col, cIdx) => {
            if (cIdx !== colIndex) return col;
            const currentIdx = col.cards.findIndex((c) => c.id === cardId);
            const nextIdx = currentIdx + direction;
            if (
              currentIdx < 0 ||
              nextIdx < 0 ||
              nextIdx >= col.cards.length
            ) {
              return col;
            }
            const nextCards = [...col.cards];
            const [moved] = nextCards.splice(currentIdx, 1);
            nextCards.splice(nextIdx, 0, moved);
            return { ...col, cards: nextCards };
          }),
        };
      }),
    }));
  };

  const handleDuplicateCard = (
    rowId: string,
    colIndex: number,
    cardId: string,
  ) => {
    let createdId = '';
    updateActivePage((page) => ({
      ...page,
      rows: page.rows.map((row) => {
        if (row.id !== rowId) return row;
        return {
          ...row,
          columns: row.columns.map((col, cIdx) => {
            if (cIdx !== colIndex) return col;
            const idx = col.cards.findIndex((c) => c.id === cardId);
            if (idx < 0) return col;
            const clone: SectionCard = {
              ...structuredClone(col.cards[idx]),
              id: uid('card'),
            };
            createdId = clone.id;
            const nextCards = [...col.cards];
            nextCards.splice(idx + 1, 0, clone);
            return { ...col, cards: nextCards };
          }),
        };
      }),
    }));
    if (createdId) {
      setSelection({ rowId, colIndex, cardId: createdId, blockIndex: 0 });
    }
  };

  const handleDeleteCard = (
    rowId: string,
    colIndex: number,
    cardId: string,
  ) => {
    updateActivePage((page) => {
      const nextRows: GridRow[] = [];
      for (const row of page.rows) {
        if (row.id !== rowId) {
          nextRows.push(row);
          continue;
        }
        const updatedCols = row.columns.map((col, cIdx) =>
          cIdx === colIndex
            ? { ...col, cards: col.cards.filter((c) => c.id !== cardId) }
            : col,
        );
        const nonEmptyCols = updatedCols.filter((c) => c.cards.length > 0);
        if (nonEmptyCols.length === 0) {
          continue;
        }
        if (nonEmptyCols.length === 1 && updatedCols.length > 1) {
          nextRows.push({
            ...row,
            columns: [{ ...nonEmptyCols[0], colSpan: 12 }],
          });
        } else {
          nextRows.push({ ...row, columns: updatedCols });
        }
      }
      return { ...page, rows: nextRows };
    });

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
    updateActivePage((page) => ({
      ...page,
      rows: page.rows.map((row) =>
        row.id !== rowId
          ? row
          : {
              ...row,
              columns: row.columns.map((col, cIdx) =>
                cIdx !== colIndex
                  ? col
                  : {
                      ...col,
                      cards: col.cards.map((card) =>
                        card.id === cardId ? updater(card) : card,
                      ),
                    },
              ),
            },
      ),
    }));
  };

  const handleAddBlockToCard = (
    rowId: string,
    colIndex: number,
    cardId: string,
    blockType: FormBlockType,
  ) => {
    const newBlock = createDefaultFormBlock(blockType);
    let nextBlockIndex = 0;

    handleUpdateCard(rowId, colIndex, cardId, (card) => {
      nextBlockIndex = card.blocks.length;
      return {
        ...card,
        blocks: [...card.blocks, newBlock],
      };
    });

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
    handleUpdateCard(rowId, colIndex, cardId, (card) => ({
      ...card,
      blocks: card.blocks.map((block, idx) =>
        idx === blockIndex ? updater(block) : block,
      ),
    }));
  };

  const handleDeleteBlock = (
    rowId: string,
    colIndex: number,
    cardId: string,
    blockIndex: number,
  ) => {
    handleUpdateCard(rowId, colIndex, cardId, (card) => {
      if (card.blocks.length <= 1) return card;
      return {
        ...card,
        blocks: card.blocks.filter((_, idx) => idx !== blockIndex),
      };
    });
    setSelection((prev) =>
      prev && prev.cardId === cardId
        ? { ...prev, blockIndex: Math.max(0, blockIndex - 1) }
        : prev,
    );
  };

  /* ------------------------------------------------------------------------ */
  /*  Exporters                                                               */
  /* ------------------------------------------------------------------------ */

  const handleExportPdf = async () => {
    setExportError(null);
    setExportState('pdf');
    try {
      const { exportFillablePdf } = await import(
        './lib/exporters/exportFillablePdf'
      );
      await exportFillablePdf(activePack);
      setExportState('pdf-done');
      window.setTimeout(() => setExportState('idle'), 2200);
    } catch (err) {
      setExportState('idle');
      setExportError(
        err instanceof Error
          ? err.message
          : 'Failed to generate fillable PDF.',
      );
    }
  };

  const handleExportHtml = async () => {
    setExportError(null);
    setExportState('html');
    try {
      const { exportHtml } = await import('./lib/exporters/exportHtml');
      exportHtml(activePack);
      setExportState('html-done');
      window.setTimeout(() => setExportState('idle'), 2200);
    } catch (err) {
      setExportState('idle');
      setExportError(
        err instanceof Error
          ? err.message
          : 'Failed to export print-ready HTML.',
      );
    }
  };

  const handlePackGenerated = (payload: GeneratedFormPackPayload) => {
    setPacks((prev) => [payload.pack, ...prev]);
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
    <div className="min-h-screen lg:h-screen flex flex-col bg-[#E8ECEF] text-slate-900">
      {/* Top Studio Toolbar */}
      <header className="h-14 shrink-0 bg-white border-b border-slate-200 px-4 flex items-center justify-between gap-4 z-30">
        {/* Brand Mark */}
        <div className="flex items-center gap-2.5 min-w-0">
          <div className="w-8 h-8 rounded-lg bg-[#103254] text-white flex items-center justify-center shrink-0">
            <Layers className="w-4 h-4" />
          </div>
          <div className="flex items-baseline gap-2 min-w-0">
            <span className="text-sm font-bold tracking-tight text-slate-900 whitespace-nowrap">
              FormForge Studio
            </span>
            <span className="hidden sm:inline text-xs text-slate-400 whitespace-nowrap">
              Operational Form Pack Builder
            </span>
          </div>
        </div>

        {/* Center Contextual Breadcrumb */}
        <div className="hidden xl:flex items-center gap-2 text-xs text-slate-500 min-w-0 truncate">
          <span className="font-medium text-slate-800 truncate max-w-[180px]">
            {activePack.theme.companyName}
          </span>
          <span className="text-slate-300">/</span>
          <span className="truncate max-w-[180px]">{activePack.name}</span>
          <span className="text-slate-300">/</span>
          <span className="tabular-nums text-slate-700 font-medium whitespace-nowrap">
            Page {safePageIndex + 1} of {activePack.pages.length}
          </span>
        </div>

        {/* Right Primary Actions */}
        <div className="flex items-center gap-2 shrink-0">
          <span
            role="status"
            aria-live="polite"
            className={`hidden md:inline-flex items-center gap-1 text-xs whitespace-nowrap ${
              autosave.status === 'error' || saveBlocked
                ? 'text-red-600'
                : 'text-slate-500'
            }`}
            title={autosave.error ?? undefined}
          >
            {saveBlocked ? (
              'Not saving'
            ) : autosave.status === 'saving' ? (
              <>
                <Loader2 className="w-3 h-3 animate-spin" /> Saving...
              </>
            ) : autosave.status === 'error' ? (
              'Save failed'
            ) : (
              <>
                <Check className="w-3 h-3 text-emerald-600" /> Saved
              </>
            )}
          </span>
          <button
            type="button"
            onClick={() => setAiModalOpen(true)}
            className="h-9 px-3 rounded-lg border border-amber-300/90 bg-amber-50 hover:bg-amber-100/80 text-slate-900 text-xs font-semibold inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 transition cursor-pointer"
          >
            <Sparkles className="w-3.5 h-3.5 text-amber-600" />
            AI Form Pack
          </button>

          <button
            type="button"
            onClick={() => setMarketplaceDrawerOpen(true)}
            className="h-9 px-3 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 text-xs font-medium inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 transition cursor-pointer"
          >
            <ShoppingBag className="w-3.5 h-3.5 text-slate-500" />
            Marketplace Kit
          </button>

          <button
            type="button"
            onClick={() => setLeftPanelOpen((v) => !v)}
            aria-pressed={leftPanelOpen}
            aria-label="Toggle left panel"
            title="Toggle left panel"
            className="hidden lg:inline-flex h-9 w-9 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 items-center justify-center shrink-0 transition cursor-pointer"
          >
            <PanelLeft className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={() => setRightPanelOpen((v) => !v)}
            aria-pressed={rightPanelOpen}
            aria-label="Toggle inspector panel"
            title="Toggle inspector panel"
            className="hidden lg:inline-flex h-9 w-9 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 items-center justify-center shrink-0 transition cursor-pointer"
          >
            <PanelRight className="w-4 h-4" />
          </button>

          <div className="hidden md:block h-5 w-px bg-slate-200 mx-0.5" />

          <button
            type="button"
            onClick={handleUndo}
            disabled={!canUndo}
            aria-label="Undo (Ctrl+Z)"
            title="Undo (Ctrl+Z)"
            className="h-9 w-9 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 inline-flex items-center justify-center shrink-0 transition cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed"
          >
            <Undo2 className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={handleRedo}
            disabled={!canRedo}
            aria-label="Redo (Ctrl+Y)"
            title="Redo (Ctrl+Y)"
            className="h-9 w-9 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 inline-flex items-center justify-center shrink-0 transition cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed"
          >
            <Redo2 className="w-4 h-4" />
          </button>

          <button
            type="button"
            onClick={handleDuplicatePage}
            className="h-9 px-3 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 text-xs font-medium inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 transition cursor-pointer"
          >
            <Copy className="w-3.5 h-3.5 text-slate-500" />
            Duplicate Page
          </button>

          <button
            type="button"
            onClick={handleExportHtml}
            disabled={exportState === 'pdf' || exportState === 'html'}
            className="h-9 px-3.5 rounded-lg border border-slate-300 bg-white hover:bg-slate-50 text-slate-800 text-xs font-medium inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 transition disabled:opacity-50 cursor-pointer"
          >
            {exportState === 'html-done' ? (
              <Check className="w-3.5 h-3.5 text-emerald-600" />
            ) : (
              <FileCode2 className="w-3.5 h-3.5 text-slate-600" />
            )}
            {exportState === 'html-done' ? 'HTML Saved' : 'Export Print HTML'}
          </button>

          <button
            type="button"
            onClick={handleExportPdf}
            disabled={exportState === 'pdf' || exportState === 'html'}
            className="h-9 px-4 rounded-lg bg-[#103254] hover:bg-[#0B243E] text-white text-xs font-semibold inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 shadow-xs transition disabled:opacity-60 cursor-pointer"
          >
            {exportState === 'pdf' ? (
              <Loader2 className="w-3.5 h-3.5 animate-spin" />
            ) : exportState === 'pdf-done' ? (
              <Check className="w-3.5 h-3.5 text-emerald-300" />
            ) : (
              <FileDown className="w-3.5 h-3.5" />
            )}
            {exportState === 'pdf'
              ? 'Building PDF...'
              : exportState === 'pdf-done'
                ? 'PDF Saved'
                : 'Export Fillable PDF'}
          </button>
        </div>
      </header>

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

      {/* 3-Pane Studio Workspace */}
      <div className="flex-1 flex flex-col lg:flex-row min-h-0">
        <div className={leftPanelOpen ? 'contents' : 'max-lg:contents lg:hidden'}>
          <FormForgeSidebar
          packs={packs}
          activePack={activePack}
          activePage={activePage}
          activePageIndex={safePageIndex}
          onSelectPack={handleSelectPack}
          onSelectPage={handleSelectPage}
          onReorderPages={handleReorderPages}
          onAddBlankPage={handleAddBlankPage}
          onUpdatePackTheme={handleUpdatePackTheme}
          onApplyPreset={handleApplyPreset}
          onUpdatePage={updateActivePage}
          onSetPageMode={handleSetPageMode}
          onResetSeeds={handleResetSeeds}
          onExportBackup={handleExportBackup}
          onImportBackup={handleImportBackup}
        />
        </div>

        <FormForgeCanvas
          packTheme={activePack.theme}
          page={activePage}
          pageIndex={safePageIndex}
          totalPages={activePack.pages.length}
          zoom={zoom}
          selection={selection}
          onChangeZoom={setZoom}
          onChangePage={handleSelectPage}
          onSelect={setSelection}
          onUpdatePageMeta={(patch) =>
            updateActivePage((prev) => ({ ...prev, ...patch }))
          }
          onAddRow={handleAddRow}
          onMoveRow={handleMoveRow}
          onDeleteRow={handleDeleteRow}
          onChangeRowSplit={handleChangeRowSplit}
          onMoveCard={handleMoveCard}
          onDuplicateCard={handleDuplicateCard}
          onDeleteCard={handleDeleteCard}
          onAddBlockToCard={handleAddBlockToCard}
          onUpdateCard={handleUpdateCard}
          onUpdateBlock={handleUpdateBlock}
        />

        <div className={rightPanelOpen ? 'contents' : 'max-lg:contents lg:hidden'}>
        <FormForgeInspector
          page={activePage}
          totalPages={activePack.pages.length}
          selection={selection}
          onSelect={setSelection}
          onUpdatePage={updateActivePage}
          onDeletePage={handleDeletePage}
          onUpdateCard={handleUpdateCard}
          onUpdateBlock={handleUpdateBlock}
          onAddBlockToCard={handleAddBlockToCard}
          onDeleteBlock={handleDeleteBlock}
        />
        </div>
      </div>

      {/* AI Form Pack Generator Modal */}
      <AiFormPackModal
        open={aiModalOpen}
        onClose={() => setAiModalOpen(false)}
        onGenerated={handlePackGenerated}
      />

      {/* Marketplace Listing Kit Slide-Over Drawer */}
      <MarketplaceKitDrawer
        open={marketplaceDrawerOpen}
        onClose={() => setMarketplaceDrawerOpen(false)}
        pack={activePack}
        kit={activeMarketplaceKit}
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
    />
  );
}

export default App;
