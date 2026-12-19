import { useRef } from 'react';
import { Keyboard, X } from 'lucide-react';
import { useFocusTrap } from '../lib/useFocusTrap';

interface ShortcutsModalProps {
  open: boolean;
  onClose: () => void;
}

const SHORTCUT_GROUPS: Array<{
  title: string;
  items: Array<{ keys: string[]; action: string }>;
}> = [
  {
    title: 'History & General',
    items: [
      { keys: ['Ctrl', 'Z'], action: 'Undo last change' },
      { keys: ['Ctrl', 'Y'], action: 'Redo change (or Ctrl + Shift + Z)' },
      { keys: ['?'], action: 'Open / close this shortcuts guide' },
      { keys: ['Esc'], action: 'Close open modal/drawer, or deselect card' },
    ],
  },
  {
    title: 'Selected Card on Canvas',
    items: [
      { keys: ['Tab'], action: 'Move focus between section cards' },
      { keys: ['Enter'], action: 'Select focused card (or Space)' },
      { keys: ['Shift', 'Click'], action: 'Multi-select multiple cards' },
      { keys: ['Drag'], action: 'Drag & drop card to reorder across columns/rows' },
      { keys: ['Alt', '↑ / ↓'], action: 'Move selected card up or down in its column' },
      { keys: ['Ctrl', 'C'], action: 'Copy selected card(s)' },
      { keys: ['Ctrl', 'V'], action: 'Paste copied card(s)' },
      { keys: ['Ctrl', 'D'], action: 'Duplicate selected card' },
      { keys: ['Delete'], action: 'Delete selected card(s) (or Backspace)' },
    ],
  },
];

export function ShortcutsModal({ open, onClose }: ShortcutsModalProps) {
  const dialogRef = useRef<HTMLDivElement>(null);
  useFocusTrap(dialogRef, open);

  if (!open) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Keyboard shortcuts"
      className="fixed inset-0 z-50 bg-slate-950/55 backdrop-blur-xs flex items-center justify-center p-4"
      onClick={onClose}
    >
      <div
        ref={dialogRef}
        tabIndex={-1}
        className="w-full max-w-md bg-white rounded-xl shadow-2xl border border-slate-200 overflow-hidden focus:outline-none"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="px-5 py-3.5 border-b border-slate-200 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Keyboard className="w-4 h-4 text-slate-700" />
            <h2 className="text-sm font-bold text-slate-900">Keyboard Shortcuts</h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close keyboard shortcuts"
            className="h-8 w-8 rounded-lg border border-slate-200 hover:bg-slate-50 text-slate-600 inline-flex items-center justify-center cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-5 space-y-5">
          {SHORTCUT_GROUPS.map((group) => (
            <div key={group.title} className="space-y-2">
              <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                {group.title}
              </h3>
              <ul className="divide-y divide-slate-100 border border-slate-200 rounded-lg">
                {group.items.map((item) => (
                  <li
                    key={item.action}
                    className="px-3 py-2 flex items-center justify-between gap-3 text-xs"
                  >
                    <span className="text-slate-700">{item.action}</span>
                    <span className="flex items-center gap-1 shrink-0">
                      {item.keys.map((k) => (
                        <kbd
                          key={k}
                          className="px-1.5 py-0.5 rounded border border-slate-300 bg-slate-50 text-slate-800 font-mono text-xs"
                        >
                          {k}
                        </kbd>
                      ))}
                    </span>
                  </li>
                ))}
              </ul>
            </div>
          ))}
          <p className="text-xs text-slate-400">
            On macOS, use Cmd instead of Ctrl. Shortcuts pause while typing inside text fields.
          </p>
        </div>
      </div>
    </div>
  );
}
