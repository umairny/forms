import { useEffect, useState } from 'react';
import { isIdbImageRef, resolveImageObjectUrl } from './imageStore';

/**
 * Resolves an image URL (either a regular data/http URL or an `idb://...`
 * IndexedDB Blob reference) to a renderable `src` string.
 */
export function useResolvedImageUrl(src?: string): string | undefined {
  const [resolved, setResolved] = useState<string | undefined>(() =>
    src && !isIdbImageRef(src) ? src : undefined,
  );

  useEffect(() => {
    let cancelled = false;
    if (!src) {
      const t = window.setTimeout(() => {
        if (!cancelled) setResolved(undefined);
      }, 0);
      return () => {
        cancelled = true;
        window.clearTimeout(t);
      };
    }
    if (!isIdbImageRef(src)) {
      const t = window.setTimeout(() => {
        if (!cancelled) setResolved(src);
      }, 0);
      return () => {
        cancelled = true;
        window.clearTimeout(t);
      };
    }
    void resolveImageObjectUrl(src).then((url) => {
      if (!cancelled) setResolved(url);
    });
    return () => {
      cancelled = true;
    };
  }, [src]);

  return src && !isIdbImageRef(src) ? src : resolved;
}
