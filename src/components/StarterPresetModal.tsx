import { useRef } from 'react';
import {
  CalendarCheck,
  CheckSquare,
  ClipboardList,
  FilePlus2,
  FileSignature,
  MessageSquareHeart,
  PenTool,
  Receipt,
  Sparkles,
  Wallet,
  Wrench,
  X,
} from 'lucide-react';
import { STARTER_PRESETS, type StarterPreset } from '../data/seedPacks';
import { useFocusTrap } from '../lib/useFocusTrap';

interface StarterPresetModalProps {
  open: boolean;
  isFirstVisit?: boolean;
  onSelectPreset: (preset: StarterPreset) => void;
  onOpenAi: () => void;
  onClose: () => void;
}

const PRESET_ICONS: Record<string, typeof FilePlus2> = {
  'preset-blank': FilePlus2,
  'preset-intake': ClipboardList,
  'preset-invoice': Receipt,
  'preset-waiver': FileSignature,
  'preset-checklist': CheckSquare,
  'preset-work-order': Wrench,
  'preset-event-booking': CalendarCheck,
  'preset-feedback': MessageSquareHeart,
  'preset-expense': Wallet,
  'preset-creative-brief': PenTool,
};

export function StarterPresetModal({
  open,
  isFirstVisit = false,
  onSelectPreset,
  onOpenAi,
  onClose,
}: StarterPresetModalProps) {
  const dialogRef = useRef<HTMLDivElement>(null);
  useFocusTrap(dialogRef, open);

  if (!open) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Choose a starting preset"
      className="fixed inset-0 z-50 bg-slate-950/55 backdrop-blur-xs flex items-center justify-center p-4"
      onClick={onClose}
    >
      <div
        ref={dialogRef}
        tabIndex={-1}
        className="w-full max-w-2xl bg-white rounded-xl shadow-2xl border border-slate-200 overflow-hidden focus:outline-none"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="px-5 py-4 border-b border-slate-200 flex items-center justify-between gap-3">
          <div>
            <h2 className="text-base font-bold text-slate-900">
              {isFirstVisit ? 'Start a New Form' : 'New Form from Preset'}
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Pick a clean single-page layout preset to start editing right away.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close preset picker"
            className="h-8 w-8 rounded-lg border border-slate-200 hover:bg-slate-50 text-slate-600 inline-flex items-center justify-center cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-5 max-h-[72vh] overflow-y-auto grid grid-cols-1 sm:grid-cols-2 gap-3">
          {STARTER_PRESETS.map((preset) => {
            const Icon = PRESET_ICONS[preset.id] ?? FilePlus2;
            return (
              <button
                key={preset.id}
                type="button"
                onClick={() => onSelectPreset(preset)}
                className="text-left p-3.5 rounded-lg border border-slate-200 bg-white hover:border-slate-900 hover:bg-slate-50/70 transition flex items-start gap-3 cursor-pointer"
              >
                <div
                  className="w-9 h-9 rounded-lg flex items-center justify-center shrink-0"
                  style={{
                    backgroundColor: preset.theme.palette.cardHeaderBg,
                    color: preset.theme.palette.cardHeaderText,
                  }}
                >
                  <Icon className="w-4 h-4" />
                </div>
                <div className="min-w-0 flex-1">
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-1.5 min-w-0">
                      <span className="text-xs font-bold text-slate-900 truncate">
                        {preset.name}
                      </span>
                      {preset.theme.mode === 'dark' && (
                        <span className="px-1 py-0.25 text-[10px] font-medium bg-slate-900 text-white rounded shrink-0">
                          Dark
                        </span>
                      )}
                    </div>
                    <span className="flex items-center border border-slate-200 shrink-0">
                      <span
                        className="w-2.5 h-2.5"
                        style={{ backgroundColor: preset.theme.palette.pageBg }}
                      />
                      <span
                        className="w-2.5 h-2.5"
                        style={{ backgroundColor: preset.theme.palette.cardHeaderBg }}
                      />
                      <span
                        className="w-2.5 h-2.5"
                        style={{ backgroundColor: preset.theme.palette.accent }}
                      />
                    </span>
                  </div>
                  <p className="text-xs text-slate-500 mt-1 leading-snug">{preset.description}</p>
                </div>
              </button>
            );
          })}

          <button
            type="button"
            onClick={() => {
              onClose();
              onOpenAi();
            }}
            className="text-left p-3.5 rounded-lg border border-amber-300 bg-amber-50/70 hover:bg-amber-100/70 transition flex items-start gap-3 cursor-pointer"
          >
            <div className="w-9 h-9 rounded-lg bg-amber-500 text-white flex items-center justify-center shrink-0">
              <Sparkles className="w-4 h-4" />
            </div>
            <div className="min-w-0 flex-1">
              <span className="block text-xs font-bold text-slate-900">Generate with AI</span>
              <p className="text-xs text-slate-600 mt-1 leading-snug">
                Describe any business or niche and generate a custom multi-page pack.
              </p>
            </div>
          </button>
        </div>
      </div>
    </div>
  );
}
