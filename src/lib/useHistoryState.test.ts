// @vitest-environment jsdom
import { act, renderHook } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { useHistoryState } from './useHistoryState';

describe('useHistoryState', () => {
  it('undoes and redoes changes', () => {
    vi.useFakeTimers();
    const { result } = renderHook(() => useHistoryState(0));

    act(() => result.current.set(1));
    vi.advanceTimersByTime(1000);
    act(() => result.current.set(2));
    expect(result.current.state).toBe(2);
    expect(result.current.canUndo).toBe(true);

    act(() => result.current.undo());
    expect(result.current.state).toBe(1);
    act(() => result.current.undo());
    expect(result.current.state).toBe(0);
    expect(result.current.canUndo).toBe(false);

    act(() => result.current.redo());
    expect(result.current.state).toBe(1);
    expect(result.current.canRedo).toBe(true);
    vi.useRealTimers();
  });

  it('coalesces rapid updates into one undo step', () => {
    vi.useFakeTimers();
    const { result } = renderHook(() => useHistoryState(0));
    vi.advanceTimersByTime(1000);
    act(() => result.current.set(1));
    act(() => result.current.set(2));
    act(() => result.current.set(3));
    act(() => result.current.undo());
    expect(result.current.state).toBe(0);
    vi.useRealTimers();
  });

  it('clears redo history after a new change', () => {
    vi.useFakeTimers();
    const { result } = renderHook(() => useHistoryState('a'));
    vi.advanceTimersByTime(1000);
    act(() => result.current.set('b'));
    act(() => result.current.undo());
    vi.advanceTimersByTime(1000);
    act(() => result.current.set('c'));
    expect(result.current.canRedo).toBe(false);
    vi.useRealTimers();
  });

  it('supports functional updates', () => {
    const { result } = renderHook(() => useHistoryState(1));
    act(() => result.current.set((n) => n + 4));
    expect(result.current.state).toBe(5);
  });

  it('does not coalesce updates when coalesce is false', () => {
    vi.useFakeTimers();
    const { result } = renderHook(() => useHistoryState('blank'));
    vi.advanceTimersByTime(1000);
    act(() => result.current.set('preset', { coalesce: false }));
    // Immediate subsequent edit (< 500ms) must get its own undo step
    act(() => result.current.set('edited'));
    expect(result.current.state).toBe('edited');
    act(() => result.current.undo());
    expect(result.current.state).toBe('preset');
    act(() => result.current.undo());
    expect(result.current.state).toBe('blank');
    vi.useRealTimers();
  });
});
