import { useCallback, useRef, useState } from 'react';

const MAX_HISTORY = 100;
// Changes arriving within this window (e.g. drag / typing bursts) are merged
// into a single undo step.
const COALESCE_MS = 500;

type Updater<T> = T | ((prev: T) => T);

interface HistoryStack<T> {
  past: T[];
  present: T;
  future: T[];
}

/**
 * useState replacement with undo/redo. Bursts of rapid updates are coalesced
 * into one history entry.
 */
export function useHistoryState<T>(initial: T | (() => T)) {
  const [history, setHistory] = useState<HistoryStack<T>>(() => ({
    past: [],
    present: typeof initial === 'function' ? (initial as () => T)() : initial,
    future: [],
  }));
  const lastChange = useRef(0);

  const set = useCallback((updater: Updater<T>, options?: { coalesce?: boolean }) => {
    const now = Date.now();
    const coalesce = options?.coalesce ?? true;
    const shouldPush = !coalesce || now - lastChange.current > COALESCE_MS;
    lastChange.current = coalesce ? now : 0;

    setHistory((h) => {
      const next = typeof updater === 'function' ? (updater as (p: T) => T)(h.present) : updater;
      if (Object.is(next, h.present)) return h;
      let nextPast = h.past;
      if (shouldPush) {
        nextPast = [...h.past, h.present];
        if (nextPast.length > MAX_HISTORY) {
          nextPast = nextPast.slice(nextPast.length - MAX_HISTORY);
        }
      }
      return { past: nextPast, present: next, future: [] };
    });
  }, []);

  const undo = useCallback(() => {
    lastChange.current = 0;
    setHistory((h) => {
      if (h.past.length === 0) return h;
      const prev = h.past[h.past.length - 1]!;
      return {
        past: h.past.slice(0, -1),
        present: prev,
        future: [...h.future, h.present],
      };
    });
  }, []);

  const redo = useCallback(() => {
    lastChange.current = 0;
    setHistory((h) => {
      if (h.future.length === 0) return h;
      const next = h.future[h.future.length - 1]!;
      return {
        past: [...h.past, h.present],
        present: next,
        future: h.future.slice(0, -1),
      };
    });
  }, []);

  return {
    state: history.present,
    set,
    undo,
    redo,
    canUndo: history.past.length > 0,
    canRedo: history.future.length > 0,
  };
}
