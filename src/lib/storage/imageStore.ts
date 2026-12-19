/**
 * Stores uploaded images (logos, hero banners) as native Blobs in IndexedDB
 * under lightweight `idb://img_<id>` references instead of bloated base64 data
 * URLs inside the workspace JSON. Falls back to data URLs if IndexedDB is
 * unavailable.
 */

const DB_NAME = 'formforge_studio_media';
const STORE = 'images';
const IDB_PREFIX = 'idb://';

const objectUrlCache = new Map<string, string>();
let dbPromise: Promise<IDBDatabase> | null = null;

function openMediaDb(): Promise<IDBDatabase> {
  if (typeof indexedDB === 'undefined') {
    return Promise.reject(new Error('IndexedDB unavailable'));
  }
  dbPromise ??= new Promise<IDBDatabase>((resolve, reject) => {
    const req = indexedDB.open(DB_NAME, 1);
    req.onupgradeneeded = () => {
      if (!req.result.objectStoreNames.contains(STORE)) {
        req.result.createObjectStore(STORE);
      }
    };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
    req.onblocked = () => reject(new Error('IndexedDB blocked'));
  });
  return dbPromise;
}

export function isIdbImageRef(src?: string): src is string {
  return typeof src === 'string' && src.startsWith(IDB_PREFIX);
}

export function blobToDataUrl(blob: Blob): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') resolve(reader.result);
      else reject(new Error('Could not convert image blob to data URL.'));
    };
    reader.onerror = () => reject(reader.error ?? new Error('FileReader error'));
    reader.readAsDataURL(blob);
  });
}

function makeImageKey(): string {
  const token =
    typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function'
      ? crypto.randomUUID()
      : `${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 10)}`;
  return `img_${token}`;
}

/**
 * Persists `blob` in IndexedDB as binary bytes (`ArrayBuffer` + MIME type,
 * avoiding base64 inflation and cross-browser Blob clone quirks) and returns
 * an `idb://img_...` reference. Falls back to a data URL if IndexedDB is unavailable.
 */
export async function storeImageBlob(blob: Blob): Promise<string> {
  try {
    const bytes = await blob.arrayBuffer();
    const db = await openMediaDb();
    const key = makeImageKey();
    const tx = db.transaction(STORE, 'readwrite');
    tx.objectStore(STORE).put({ bytes, type: blob.type }, key);
    await new Promise<void>((resolve, reject) => {
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error);
      tx.onabort = () => reject(tx.error ?? new Error('Transaction aborted'));
    });
    const ref = `${IDB_PREFIX}${key}`;
    if (typeof URL !== 'undefined' && typeof URL.createObjectURL === 'function') {
      objectUrlCache.set(ref, URL.createObjectURL(blob));
    }
    return ref;
  } catch {
    return blobToDataUrl(blob);
  }
}

export async function getImageBlob(ref: string): Promise<Blob | null> {
  if (!isIdbImageRef(ref)) return null;
  const key = ref.slice(IDB_PREFIX.length);
  try {
    const db = await openMediaDb();
    const req = db.transaction(STORE, 'readonly').objectStore(STORE).get(key);
    const result = await new Promise<unknown>((resolve, reject) => {
      req.onsuccess = () => resolve(req.result);
      req.onerror = () => reject(req.error);
    });
    if (result instanceof Blob) return result;
    if (result && typeof result === 'object' && 'bytes' in result && 'type' in result) {
      const rec = result as { bytes: ArrayBuffer; type: string };
      return new Blob([rec.bytes], { type: rec.type });
    }
    return null;
  } catch {
    return null;
  }
}

export async function deleteImageBlob(ref?: string): Promise<void> {
  if (!isIdbImageRef(ref)) return;
  const cached = objectUrlCache.get(ref);
  if (cached) {
    URL.revokeObjectURL(cached);
    objectUrlCache.delete(ref);
  }
  const key = ref.slice(IDB_PREFIX.length);
  try {
    const db = await openMediaDb();
    const tx = db.transaction(STORE, 'readwrite');
    tx.objectStore(STORE).delete(key);
    await new Promise<void>((resolve, reject) => {
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error);
      tx.onabort = () => reject(tx.error ?? new Error('Transaction aborted'));
    });
  } catch {
    // ignore cleanup errors
  }
}

/**
 * Resolves an image reference (`idb://...`, `data:...`, or `https://...`) to a
 * renderable browser URL (`blob:...` for IndexedDB images, cached in memory).
 */
export async function resolveImageObjectUrl(src?: string): Promise<string | undefined> {
  if (!src) return undefined;
  if (!isIdbImageRef(src)) return src;
  const cached = objectUrlCache.get(src);
  if (cached) return cached;
  const blob = await getImageBlob(src);
  if (!blob) return undefined;
  const url = URL.createObjectURL(blob);
  objectUrlCache.set(src, url);
  return url;
}

/**
 * Resolves an `idb://...` reference into a self-contained `data:` URL for
 * portable HTML exports, PDF exports, and `.json` workspace backups.
 */
export async function resolveImageDataUrl(src?: string): Promise<string | undefined> {
  if (!src) return undefined;
  if (!isIdbImageRef(src)) return src;
  const blob = await getImageBlob(src);
  if (!blob) return undefined;
  return blobToDataUrl(blob);
}
