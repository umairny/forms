import { useEffect, useRef, useState } from 'react';
import { ArchiveRestore, Download, RotateCcw, Trash2, X } from 'lucide-react';
import { useFocusTrap } from '../lib/useFocusTrap';
import { parseWorkspace, type Workspace } from '../lib/storage/workspace';
import {
  deleteRecoveryRecord,
  listRecoveryRecords,
  type RecoveryRecordSummary,
} from '../lib/storage/workspaceStore';

interface RecoveryModalProps {
  open: boolean;
  onRestoreWorkspace: (workspace: Workspace) => void;
  onClose: () => void;
}

export function RecoveryModal({ open, onRestoreWorkspace, onClose }: RecoveryModalProps) {
  const dialogRef = useRef<HTMLDivElement>(null);
  useFocusTrap(dialogRef, open);
  const [records, setRecords] = useState<RecoveryRecordSummary[]>([]);
  const [loading, setLoading] = useState(false);
  const [notice, setNotice] = useState<string | null>(null);

  useEffect(() => {
    if (!open) return;
    let cancelled = false;
    const t = window.setTimeout(() => {
      setLoading(true);
      setNotice(null);
      listRecoveryRecords()
        .then((list) => {
          if (!cancelled) setRecords(list);
        })
        .finally(() => {
          if (!cancelled) setLoading(false);
        });
    }, 0);
    return () => {
      cancelled = true;
      window.clearTimeout(t);
    };
  }, [open]);

  if (!open) return null;

  const handleDownload = (rec: RecoveryRecordSummary) => {
    const json = JSON.stringify(rec.payload, null, 2);
    const blob = new Blob([json], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${rec.key.replace(/[:.]/g, '-')}.json`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    window.setTimeout(() => URL.revokeObjectURL(url), 1000);
  };

  const handleRestore = (rec: RecoveryRecordSummary) => {
    const outcome = parseWorkspace(rec.payload);
    if (!outcome.ok) {
      setNotice(
        `This recovery snapshot cannot be loaded directly (${
          outcome.reason === 'too_new' ? 'created by a newer version' : outcome.message
        }). Download its JSON to inspect or repair it.`,
      );
      return;
    }
    onRestoreWorkspace(outcome.workspace);
    onClose();
  };

  const handleDelete = async (key: string) => {
    await deleteRecoveryRecord(key);
    setRecords((prev) => prev.filter((r) => r.key !== key));
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Recovery snapshots"
      className="fixed inset-0 z-50 bg-slate-950/55 backdrop-blur-xs flex items-center justify-center p-4"
      onClick={onClose}
    >
      <div
        ref={dialogRef}
        tabIndex={-1}
        className="w-full max-w-lg bg-white rounded-xl shadow-2xl border border-slate-200 overflow-hidden focus:outline-none"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="px-5 py-3.5 border-b border-slate-200 flex items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <ArchiveRestore className="w-4 h-4 text-slate-700" />
            <h2 className="text-sm font-bold text-slate-900">Saved Recovery Snapshots</h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close recovery modal"
            className="h-8 w-8 rounded-lg border border-slate-200 hover:bg-slate-50 text-slate-600 inline-flex items-center justify-center cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-5 space-y-3 max-h-[70vh] overflow-y-auto">
          <p className="text-xs text-slate-500">
            Whenever saved data fails validation on load, a copy is stashed here in IndexedDB so
            nothing is ever silently deleted.
          </p>

          {notice && (
            <div className="p-2.5 rounded-lg bg-amber-50 border border-amber-200 text-xs text-amber-900">
              {notice}
            </div>
          )}

          {loading ? (
            <p className="text-xs text-slate-500 py-4 text-center">Checking IndexedDB...</p>
          ) : records.length === 0 ? (
            <div className="p-4 rounded-lg bg-slate-50 border border-slate-200 text-xs text-slate-600 text-center">
              No recovery snapshots found — your workspace has loaded cleanly.
            </div>
          ) : (
            <ul className="divide-y divide-slate-200 border border-slate-200 rounded-lg">
              {records.map((rec) => (
                <li key={rec.key} className="p-3 flex items-center justify-between gap-3 text-xs">
                  <div className="min-w-0">
                    <p className="font-mono font-semibold text-slate-800 truncate">
                      {rec.timestamp}
                    </p>
                    <p className="text-slate-500">{rec.sizeKb} KB</p>
                  </div>
                  <div className="flex items-center gap-1.5 shrink-0">
                    <button
                      type="button"
                      onClick={() => handleRestore(rec)}
                      className="px-2.5 py-1 rounded border border-slate-300 bg-white hover:bg-slate-50 text-slate-800 font-medium inline-flex items-center gap-1 cursor-pointer"
                    >
                      <RotateCcw className="w-3 h-3" />
                      Restore
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDownload(rec)}
                      aria-label={`Download ${rec.key}`}
                      title="Download JSON"
                      className="p-1.5 rounded border border-slate-200 hover:bg-slate-50 text-slate-700 cursor-pointer"
                    >
                      <Download className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => void handleDelete(rec.key)}
                      aria-label={`Delete ${rec.key}`}
                      title="Delete snapshot"
                      className="p-1.5 rounded border border-slate-200 hover:bg-red-50 text-red-700 cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </div>
  );
}
