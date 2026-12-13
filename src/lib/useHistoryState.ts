import { useCallback, useRef, useState } from 'react';

const MAX_HISTORY = 100;
// Changes arriving within this window (e.g. drag / typing bursts) are merged
// into a single undo step.
const COALESCE_MS = 500;

type Updater<T> = T | ((prev: T) => T);

/**
 * useState replacement with undo/redo. Bursts of rapid updates are coalesced
 * into one history entry.
 */
export function useHistoryState<T>(initial: T | (() => T)) {
  const [state, setState] = useState<T>(initial);
  const stateRef = useRef(state);
  stateRef.current = state;
  const past = useRef<T[]>([]);
  const future = useRef<T[]>([]);
  const lastChange = useRef(0);
  const [, force] = useState(0);

  const set = useCallback((updater: Updater<T>) => {
    const prev = stateRef.current;
    const next =
      typeof updater === 'function' ? (updater as (p: T) => T)(prev) : updater;
    if (Object.is(next, prev)) return;
    const now = Date.now();
    if (now - lastChange.current > COALESCE_MS) {
      past.current.push(prev);
      if (past.current.length > MAX_HISTORY) past.current.shift();
    }
    lastChange.current = now;
    future.current = [];
    stateRef.current = next;
    setState(next);
    force((n) => n + 1);
  }, []);

  const undo = useCallback(() => {
    const prev = past.current.pop();
    if (prev === undefined) return;
    future.current.push(stateRef.current);
    lastChange.current = 0;
    stateRef.current = prev;
    setState(prev);
    force((n) => n + 1);
  }, []);

  const redo = useCallback(() => {
    const next = future.current.pop();
    if (next === undefined) return;
    past.current.push(stateRef.current);
    lastChange.current = 0;
    stateRef.current = next;
    setState(next);
    force((n) => n + 1);
  }, []);

  return {
    state,
    set,
    undo,
    redo,
    canUndo: past.current.length > 0,
    canRedo: future.current.length > 0,
  };
}
