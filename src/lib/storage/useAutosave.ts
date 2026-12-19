import { useCallback, useEffect, useRef, useState } from 'react';
import { describeSaveError, saveWorkspace } from './workspaceStore';
import type { Workspace } from './workspace';

export type SaveStatus = 'saved' | 'saving' | 'error';

const DEBOUNCE_MS = 600;

/**
 * Debounced autosave of the workspace. Writes are serialised so a slow write
 * can never overwrite a newer one. Skips the initial render (nothing changed).
 */
export function useAutosave(workspace: Workspace, disabled: boolean) {
  const [status, setStatus] = useState<SaveStatus>('saved');
  const [error, setError] = useState<string | null>(null);
  const latest = useRef(workspace);
  const dirty = useRef(false);
  const writing = useRef(false);
  const first = useRef(true);

  const flush = useCallback(async () => {
    if (disabled || writing.current || !dirty.current) return;
    writing.current = true;
    try {
      while (dirty.current) {
        dirty.current = false;
        setStatus('saving');
        await saveWorkspace(latest.current);
      }
      setStatus('saved');
      setError(null);
    } catch (err) {
      dirty.current = true; // retry on next change
      setStatus('error');
      setError(describeSaveError(err));
    } finally {
      writing.current = false;
    }
  }, [disabled]);

  useEffect(() => {
    latest.current = workspace;
    if (first.current) {
      first.current = false;
      return;
    }
    if (disabled) return;
    dirty.current = true;
    const t = window.setTimeout(() => void flush(), DEBOUNCE_MS);
    return () => window.clearTimeout(t);
  }, [workspace, disabled, flush]);

  // Flush immediately when the tab is hidden/closed, and warn if unsaved.
  useEffect(() => {
    const onHide = () => {
      if (document.visibilityState === 'hidden') void flush();
    };
    const onBeforeUnload = (e: BeforeUnloadEvent) => {
      void flush();
      if (dirty.current || writing.current) {
        e.preventDefault();
        e.returnValue = '';
      }
    };
    document.addEventListener('visibilitychange', onHide);
    window.addEventListener('beforeunload', onBeforeUnload);
    return () => {
      document.removeEventListener('visibilitychange', onHide);
      window.removeEventListener('beforeunload', onBeforeUnload);
    };
  }, [flush]);

  return { status, error, retry: () => void flush() };
}
