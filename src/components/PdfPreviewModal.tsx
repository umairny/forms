import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertCircle,
  AlertTriangle,
  CheckCircle2,
  FileDown,
  Info,
  Loader2,
  RefreshCw,
  X,
} from 'lucide-react';
import type { FormPack } from '../types/formPack';
import { runPreflightChecks } from '../lib/preflight';
import { useFocusTrap } from '../lib/useFocusTrap';

interface PdfPreviewModalProps {
  open: boolean;
  pack: FormPack;
  onClose: () => void;
  onSelectPage: (pageIndex: number) => void;
  onDownloadPdf: () => void;
}

export function PdfPreviewModal({
  open,
  pack,
  onClose,
  onSelectPage,
  onDownloadPdf,
}: PdfPreviewModalProps) {
  const [pdfUrl, setPdfUrl] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [sizeKb, setSizeKb] = useState<number | null>(null);
  const buildIdRef = useRef(0);
  const urlRef = useRef<string | null>(null);
  const dialogRef = useRef<HTMLDivElement>(null);
  useFocusTrap(dialogRef, open);

  const issues = useMemo(() => (open ? runPreflightChecks(pack) : []), [open, pack]);
  const warningCount = issues.filter(
    (i) => i.severity === 'warning' || i.severity === 'error',
  ).length;

  const revokeUrl = useCallback(() => {
    if (urlRef.current) {
      URL.revokeObjectURL(urlRef.current);
      urlRef.current = null;
    }
  }, []);

  const buildPreview = useCallback(async () => {
    const id = ++buildIdRef.current;
    setLoading(true);
    setError(null);
    try {
      const { buildFillablePdf } = await import(
        '../lib/exporters/exportFillablePdf'
      );
      const bytes = await buildFillablePdf(pack);
      if (buildIdRef.current !== id) return;
      const blob = new Blob([bytes as unknown as BlobPart], {
        type: 'application/pdf',
      });
      const nextUrl = URL.createObjectURL(blob);
      revokeUrl();
      urlRef.current = nextUrl;
      setPdfUrl(nextUrl);
      setSizeKb(Math.max(1, Math.round(bytes.byteLength / 1024)));
    } catch (err) {
      if (buildIdRef.current !== id) return;
      setError(
        err instanceof Error ? err.message : 'Failed to build PDF preview.',
      );
    } finally {
      if (buildIdRef.current === id) setLoading(false);
    }
  }, [pack, revokeUrl]);

  useEffect(() => {
    if (!open) {
      buildIdRef.current += 1;
      revokeUrl();
      setPdfUrl(null);
      setSizeKb(null);
      setError(null);
      setLoading(false);
      return;
    }
    void buildPreview();
    return () => {
      buildIdRef.current += 1;
      revokeUrl();
    };
  }, [open, buildPreview, revokeUrl]);

  if (!open) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Fillable PDF Preview and Preflight"
      className="fixed inset-0 z-50 bg-slate-950/60 backdrop-blur-xs flex items-center justify-center p-4"
      onClick={onClose}
    >
      <div
        ref={dialogRef}
        tabIndex={-1}
        className="w-full max-w-6xl h-[88vh] bg-white rounded-xl shadow-2xl border border-slate-200 flex flex-col overflow-hidden focus:outline-none"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="h-14 shrink-0 px-4 border-b border-slate-200 flex items-center justify-between gap-3">
          <div className="min-w-0">
            <h2 className="text-sm font-bold text-slate-900 truncate">
              PDF Preview &amp; Preflight — {pack.name}
            </h2>
            <p className="text-xs text-slate-500">
              {pack.pages.length} page{pack.pages.length === 1 ? '' : 's'}
              {sizeKb !== null ? ` · ${sizeKb} KB` : ''}
            </p>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => void buildPreview()}
              disabled={loading}
              className="h-9 px-3 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 text-xs font-medium inline-flex items-center gap-1.5 disabled:opacity-50 cursor-pointer"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
              Refresh
            </button>
            <button
              type="button"
              onClick={onDownloadPdf}
              className="h-9 px-3.5 rounded-lg bg-[#103254] hover:bg-[#0B243E] text-white text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer"
            >
              <FileDown className="w-3.5 h-3.5" />
              Download PDF
            </button>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close PDF preview"
              className="h-9 w-9 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 text-slate-600 inline-flex items-center justify-center cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Body: PDF iframe + Preflight sidebar */}
        <div className="flex-1 min-h-0 flex flex-col lg:flex-row">
          <div className="flex-1 min-h-0 bg-slate-100 relative flex items-center justify-center">
            {loading && (
              <div className="flex items-center gap-2 text-xs text-slate-600" role="status">
                <Loader2 className="w-4 h-4 animate-spin" />
                Rendering fillable PDF...
              </div>
            )}
            {!loading && error && (
              <div className="max-w-md p-4 bg-red-50 border border-red-200 rounded-lg text-xs text-red-800 flex items-start gap-2">
                <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-red-600" />
                <div>
                  <p className="font-semibold">Could not render preview</p>
                  <p className="mt-1">{error}</p>
                </div>
              </div>
            )}
            {!loading && !error && pdfUrl && (
              <iframe
                title="Fillable PDF preview"
                src={pdfUrl}
                className="w-full h-full border-0"
              />
            )}
          </div>

          {/* Preflight Panel */}
          <aside className="w-full lg:w-80 shrink-0 border-t lg:border-t-0 lg:border-l border-slate-200 bg-white flex flex-col max-h-60 lg:max-h-none">
            <div className="px-4 py-3 border-b border-slate-200 flex items-center justify-between">
              <span className="text-xs font-semibold text-slate-900">
                Preflight Checks
              </span>
              {warningCount === 0 ? (
                <span className="inline-flex items-center gap-1 text-xs font-medium text-emerald-700">
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  Ready
                </span>
              ) : (
                <span className="inline-flex items-center gap-1 text-xs font-medium text-amber-700">
                  <AlertTriangle className="w-3.5 h-3.5" />
                  {warningCount} warning{warningCount === 1 ? '' : 's'}
                </span>
              )}
            </div>

            <div className="flex-1 overflow-y-auto p-3 space-y-2">
              {issues.length === 0 ? (
                <div className="p-3 rounded-lg bg-emerald-50 border border-emerald-200 text-xs text-emerald-900">
                  All checks passed. Titles, field names, tables, and page density look good.
                </div>
              ) : (
                issues.map((issue) => {
                  const Icon =
                    issue.severity === 'error'
                      ? AlertCircle
                      : issue.severity === 'warning'
                        ? AlertTriangle
                        : Info;
                  const tone =
                    issue.severity === 'error'
                      ? 'bg-red-50 border-red-200 text-red-900'
                      : issue.severity === 'warning'
                        ? 'bg-amber-50 border-amber-200 text-amber-950'
                        : 'bg-slate-50 border-slate-200 text-slate-700';
                  const iconTone =
                    issue.severity === 'error'
                      ? 'text-red-600'
                      : issue.severity === 'warning'
                        ? 'text-amber-600'
                        : 'text-slate-500';

                  return (
                    <div
                      key={issue.id}
                      className={`p-2.5 rounded-lg border text-xs space-y-1 ${tone}`}
                    >
                      <div className="flex items-start gap-2">
                        <Icon className={`w-3.5 h-3.5 shrink-0 mt-0.5 ${iconTone}`} />
                        <div className="min-w-0 flex-1">
                          <p className="font-semibold leading-snug">{issue.title}</p>
                          <p className="mt-0.5 opacity-85 leading-snug">{issue.detail}</p>
                        </div>
                      </div>
                      {issue.pageIndex !== undefined && (
                        <button
                          type="button"
                          onClick={() => {
                            onSelectPage(issue.pageIndex!);
                            onClose();
                          }}
                          className="ml-5 text-xs font-semibold underline hover:opacity-80 cursor-pointer"
                        >
                          Jump to Page {issue.pageIndex + 1}
                        </button>
                      )}
                    </div>
                  );
                })
              )}
            </div>
          </aside>
        </div>
      </div>
    </div>
  );
}
