// @vitest-environment jsdom
import 'fake-indexeddb/auto';
import { describe, expect, it } from 'vitest';
import {
  deleteImageBlob,
  getImageBlob,
  isIdbImageRef,
  resolveImageDataUrl,
  storeImageBlob,
} from './imageStore';

describe('imageStore', () => {
  it('stores, reads, converts to data URL, and deletes an image Blob in IndexedDB', async () => {
    const blob = new Blob(['<svg></svg>'], { type: 'image/svg+xml' });
    const ref = await storeImageBlob(blob);
    expect(isIdbImageRef(ref)).toBe(true);

    const loaded = await getImageBlob(ref);
    expect(loaded).not.toBeNull();
    expect(loaded!.type).toBe('image/svg+xml');

    const dataUrl = await resolveImageDataUrl(ref);
    expect(dataUrl).toMatch(/^data:image\/svg\+xml;base64,/);

    await deleteImageBlob(ref);
    expect(await getImageBlob(ref)).toBeNull();
  });

  it('passes non-idb URLs through unchanged', async () => {
    const url = 'data:image/png;base64,abc';
    expect(isIdbImageRef(url)).toBe(false);
    expect(await resolveImageDataUrl(url)).toBe(url);
  });
});
