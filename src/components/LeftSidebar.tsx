import { useState } from 'react';
import { ChevronDown, Plus, RotateCcw } from 'lucide-react';
import {
  ADD_BLOCK_OPTIONS,
  FONT_PAIR_OPTIONS,
  THEME_PRESETS,
} from '../data/presets';
import {
  DOCUMENT_DIMENSIONS,
  type BrandConfig,
  type BrandPalette,
  type KitDocument,
  type PageBlockType,
} from '../types/kit';

interface LeftSidebarProps {
  brand: BrandConfig;
  documents: KitDocument[];
  selectedDocId: string;
  onSelectDocument: (docId: string) => void;
  onUpdateBrand: (updater: (prev: BrandConfig) => BrandConfig) => void;
  onAddBlock: (blockType: PageBlockType) => void;
  onResetSeed: () => void;
}

const DOC_SHORT_LABELS: Record<string, string> = {
  intake: 'Intake & Consent',
  consent: 'Consent Waiver',
  cards: 'Care Cards',
  menu: 'Service Menu',
  delivery_sheet: 'Delivery Sheet',
};

export function LeftSidebar({
  brand,
  documents,
  selectedDocId,
  onSelectDocument,
  onUpdateBrand,
  onAddBlock,
  onResetSeed,
}: LeftSidebarProps) {
  const [addMenuOpen, setAddMenuOpen] = useState(false);

  const activeFontPairId =
    FONT_PAIR_OPTIONS.find(
      (opt) =>
        opt.headingFont === brand.headingFont && opt.bodyFont === brand.bodyFont,
    )?.id ?? FONT_PAIR_OPTIONS[0].id;

  const updatePaletteField = (key: keyof BrandPalette, value: string) => {
    onUpdateBrand((prev) => ({
      ...prev,
      palette: {
        ...prev.palette,
        [key]: value,
        ...(key === 'text' ? { accent: value } : {}),
      },
    }));
  };

  const applyPreset = (palette: BrandPalette) => {
    onUpdateBrand((prev) => ({
      ...prev,
      palette: { ...palette },
    }));
  };

  const handleFontPairChange = (pairId: string) => {
    const pair = FONT_PAIR_OPTIONS.find((opt) => opt.id === pairId);
    if (!pair) return;
    onUpdateBrand((prev) => ({
      ...prev,
      headingFont: pair.headingFont,
      bodyFont: pair.bodyFont,
    }));
  };

  const colorPickers: Array<{
    key: keyof BrandPalette;
    label: string;
    value: string;
  }> = [
    { key: 'background', label: 'Background', value: brand.palette.background },
    { key: 'cardBg', label: 'Card Accent', value: brand.palette.cardBg },
    { key: 'text', label: 'Primary Text', value: brand.palette.text },
    { key: 'muted', label: 'Muted Text', value: brand.palette.muted },
  ];

  return (
    <aside className="w-full lg:w-[280px] xl:w-[292px] shrink-0 bg-[#FBF9F6] border-b lg:border-b-0 lg:border-r border-[#2B2420]/12 flex flex-col lg:h-[calc(100vh-56px)] lg:overflow-y-auto">
      <div className="p-5 space-y-7 flex-1">
        {/* Document Switcher */}
        <section className="space-y-2.5">
          <div className="flex items-baseline justify-between">
            <h2 className="text-xs font-medium text-[#2B2420]">Studio Documents</h2>
            <span className="text-xs text-[#7A6F68] tabular-nums">
              {documents.length} templates
            </span>
          </div>

          <div className="divide-y divide-[#2B2420]/10 border-t border-b border-[#2B2420]/10">
            {documents.map((doc) => {
              const isSelected = doc.id === selectedDocId;
              const dims = DOCUMENT_DIMENSIONS[doc.size];
              return (
                <button
                  key={doc.id}
                  type="button"
                  onClick={() => onSelectDocument(doc.id)}
                  className={`w-full text-left py-2.5 px-2.5 transition-colors cursor-pointer ${
                    isSelected
                      ? 'bg-[#EFEAE2] text-[#2B2420]'
                      : 'text-[#2B2420] hover:bg-[#EFEAE2]/55'
                  }`}
                >
                  <div className="flex items-baseline justify-between gap-2">
                    <span
                      className={`text-xs truncate ${
                        isSelected ? 'font-semibold' : 'font-medium'
                      }`}
                    >
                      {DOC_SHORT_LABELS[doc.docType] ?? doc.title}
                    </span>
                    <span className="text-xs text-[#7A6F68] tabular-nums shrink-0">
                      {doc.pages.length}p
                    </span>
                  </div>
                  <p className="text-xs text-[#7A6F68] truncate mt-0.5 tabular-nums">
                    {dims.widthIn}×{dims.heightIn} in · {doc.title}
                  </p>
                </button>
              );
            })}
          </div>
        </section>

        {/* Add Block Control */}
        <section className="space-y-2">
          <button
            type="button"
            onClick={() => setAddMenuOpen((open) => !open)}
            aria-expanded={addMenuOpen}
            className="w-full flex items-center justify-between gap-2 px-3.5 py-2.5 bg-[#2B2420] text-[#F8F5F0] text-xs font-medium hover:bg-[#3E342E] transition-colors cursor-pointer"
          >
            <span className="inline-flex items-center gap-2 whitespace-nowrap">
              <Plus className="w-3.5 h-3.5 shrink-0" strokeWidth={2} />
              Add Block to Page
            </span>
            <ChevronDown
              className={`w-3.5 h-3.5 shrink-0 transition-transform ${
                addMenuOpen ? 'rotate-180' : ''
              }`}
              strokeWidth={1.75}
            />
          </button>

          {addMenuOpen && (
            <div className="border border-[#2B2420]/15 bg-[#F8F5F0] divide-y divide-[#2B2420]/10">
              {ADD_BLOCK_OPTIONS.map((opt) => (
                <button
                  key={opt.type}
                  type="button"
                  onClick={() => {
                    onAddBlock(opt.type);
                    setAddMenuOpen(false);
                  }}
                  className="w-full text-left px-3 py-2 hover:bg-[#EFEAE2] transition-colors cursor-pointer"
                >
                  <p className="text-xs font-medium text-[#2B2420]">{opt.label}</p>
                  <p className="text-xs text-[#7A6F68] mt-0.5">{opt.shortDesc}</p>
                </button>
              ))}
            </div>
          )}
        </section>

        {/* Live Brand Controls */}
        <section className="pt-5 border-t border-[#2B2420]/12 space-y-4">
          <h2 className="text-xs font-medium text-[#2B2420]">Brand Identity</h2>

          <div className="space-y-1.5">
            <label
              htmlFor="studio-name-input"
              className="block text-xs text-[#7A6F68]"
            >
              Studio Name
            </label>
            <input
              id="studio-name-input"
              type="text"
              value={brand.studioName}
              onChange={(e) =>
                onUpdateBrand((prev) => ({ ...prev, studioName: e.target.value }))
              }
              className="w-full px-3 py-2 text-xs bg-white border border-[#2B2420]/18 text-[#2B2420] focus:outline-none focus:border-[#2B2420]"
            />
          </div>

          <div className="space-y-1.5">
            <label
              htmlFor="font-pair-select"
              className="block text-xs text-[#7A6F68]"
            >
              Font Pairing
            </label>
            <select
              id="font-pair-select"
              value={activeFontPairId}
              onChange={(e) => handleFontPairChange(e.target.value)}
              className="w-full px-2.5 py-2 text-xs bg-white border border-[#2B2420]/18 text-[#2B2420] focus:outline-none focus:border-[#2B2420] cursor-pointer"
            >
              {FONT_PAIR_OPTIONS.map((opt) => (
                <option key={opt.id} value={opt.id}>
                  {opt.label}
                </option>
              ))}
            </select>
          </div>
        </section>

        {/* Curated One-Click Theme Presets */}
        <section className="pt-5 border-t border-[#2B2420]/12 space-y-2.5">
          <h2 className="text-xs font-medium text-[#2B2420]">Theme Presets</h2>
          <div className="grid grid-cols-1 gap-1.5">
            {THEME_PRESETS.map((preset) => {
              const isCurrent =
                preset.palette.background.toLowerCase() ===
                  brand.palette.background.toLowerCase() &&
                preset.palette.text.toLowerCase() ===
                  brand.palette.text.toLowerCase();

              return (
                <button
                  key={preset.id}
                  type="button"
                  onClick={() => applyPreset(preset.palette)}
                  className={`flex items-center justify-between gap-2 px-2.5 py-2 text-left border transition-colors cursor-pointer ${
                    isCurrent
                      ? 'border-[#2B2420] bg-[#EFEAE2]'
                      : 'border-[#2B2420]/12 bg-white hover:border-[#2B2420]/35'
                  }`}
                >
                  <span className="text-xs text-[#2B2420] truncate">
                    {preset.name}
                  </span>
                  <span className="flex items-center shrink-0 border border-[#2B2420]/15">
                    <span
                      className="w-3.5 h-3.5"
                      style={{ backgroundColor: preset.palette.background }}
                    />
                    <span
                      className="w-3.5 h-3.5"
                      style={{ backgroundColor: preset.palette.cardBg }}
                    />
                    <span
                      className="w-3.5 h-3.5"
                      style={{ backgroundColor: preset.palette.muted }}
                    />
                    <span
                      className="w-3.5 h-3.5"
                      style={{ backgroundColor: preset.palette.text }}
                    />
                  </span>
                </button>
              );
            })}
          </div>
        </section>

        {/* 4 Color Pickers */}
        <section className="pt-5 border-t border-[#2B2420]/12 space-y-3">
          <h2 className="text-xs font-medium text-[#2B2420]">Palette Colors</h2>
          <div className="grid grid-cols-2 gap-2.5">
            {colorPickers.map((picker) => (
              <label
                key={picker.key}
                className="block space-y-1 cursor-pointer"
              >
                <span className="block text-xs text-[#7A6F68]">
                  {picker.label}
                </span>
                <div className="flex items-center gap-2 px-2 py-1.5 bg-white border border-[#2B2420]/18">
                  <input
                    type="color"
                    value={picker.value}
                    onChange={(e) => updatePaletteField(picker.key, e.target.value)}
                    className="w-5 h-5 border-0 p-0 bg-transparent cursor-pointer shrink-0"
                  />
                  <span className="text-xs font-mono tabular-nums text-[#2B2420] uppercase">
                    {picker.value}
                  </span>
                </div>
              </label>
            ))}
          </div>
        </section>
      </div>

      {/* Subtle Reset Footer */}
      <div className="p-4 border-t border-[#2B2420]/10">
        <button
          type="button"
          onClick={onResetSeed}
          className="w-full flex items-center justify-center gap-1.5 py-2 text-xs text-[#7A6F68] hover:text-[#2B2420] transition-colors cursor-pointer"
        >
          <RotateCcw className="w-3.5 h-3.5" strokeWidth={1.6} />
          Restore Default Studio Kit
        </button>
      </div>
    </aside>
  );
}
