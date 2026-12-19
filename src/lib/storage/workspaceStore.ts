import { SEED_FORM_PACKS } from '../../data/seedPacks';
import { resolveImageDataUrl } from './imageStore';
import { createEnvelope, parseWorkspace, type SkippedItem, type Workspace } from './workspace';

const DB_NAME = 'formforge_studio';
const STORE = 'kv';
const WORKSPACE_KEY = 'workspace';

// Legacy (pre-IndexedDB) localStorage keys
const LEGACY_PACKS_KEY = 'formforge_studio_packs_v1';
const LEGACY_KITS_KEY = 'formforge_studio_mk_v1';

/* -------------------------------------------------------------------------- */
/*  Key/value backends                                                        */
/* -------------------------------------------------------------------------- */

interface KvBackend {
  readonly name: 'indexeddb' | 'localstorage';
  get(key: string): Promise<unknown>;
  set(key: string, value: unknown): Promise<void>;
  delete(key: string): Promise<void>;
  keys(prefix: string): Promise<string[]>;
}

function promisify<T>(req: IDBRequest<T>): Promise<T> {
  return new Promise((resolve, reject) => {
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
}

async function openIndexedDb(): Promise<KvBackend> {
  if (typeof indexedDB === 'undefined') throw new Error('IndexedDB unavailable');
  const db = await new Promise<IDBDatabase>((resolve, reject) => {
    const req = indexedDB.open(DB_NAME, 1);
    req.onupgradeneeded = () => req.result.createObjectStore(STORE);
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
    req.onblocked = () => reject(new Error('IndexedDB blocked'));
  });
  return {
    name: 'indexeddb',
    async get(key) {
      return promisify(db.transaction(STORE, 'readonly').objectStore(STORE).get(key));
    },
    async set(key, value) {
      const tx = db.transaction(STORE, 'readwrite');
      tx.objectStore(STORE).put(value, key);
      await new Promise<void>((resolve, reject) => {
        tx.oncomplete = () => resolve();
        tx.onerror = () => reject(tx.error);
        tx.onabort = () => reject(tx.error ?? new Error('Transaction aborted'));
      });
    },
    async delete(key) {
      const tx = db.transaction(STORE, 'readwrite');
      tx.objectStore(STORE).delete(key);
      await new Promise<void>((resolve, reject) => {
        tx.oncomplete = () => resolve();
        tx.onerror = () => reject(tx.error);
        tx.onabort = () => reject(tx.error ?? new Error('Transaction aborted'));
      });
    },
    async keys(prefix) {
      const all = await promisify(
        db.transaction(STORE, 'readonly').objectStore(STORE).getAllKeys(),
      );
      return all
        .map((k) => String(k))
        .filter((k) => k.startsWith(prefix))
        .sort()
        .reverse();
    },
  };
}

function localStorageBackend(): KvBackend {
  return {
    name: 'localstorage',
    async get(key) {
      const raw = window.localStorage.getItem(`ffs2_${key}`);
      return raw ? JSON.parse(raw) : undefined;
    },
    async set(key, value) {
      window.localStorage.setItem(`ffs2_${key}`, JSON.stringify(value));
    },
    async delete(key) {
      window.localStorage.removeItem(`ffs2_${key}`);
    },
    async keys(prefix) {
      const out: string[] = [];
      for (let i = 0; i < window.localStorage.length; i += 1) {
        const k = window.localStorage.key(i);
        if (k && k.startsWith(`ffs2_${prefix}`)) {
          out.push(k.slice(5));
        }
      }
      return out.sort().reverse();
    },
  };
}

let backendPromise: Promise<KvBackend> | null = null;
function getBackend(): Promise<KvBackend> {
  backendPromise ??= openIndexedDb().catch(() => localStorageBackend());
  return backendPromise;
}

/* -------------------------------------------------------------------------- */
/*  Errors                                                                    */
/* -------------------------------------------------------------------------- */

export function describeSaveError(err: unknown): string {
  const name = err instanceof DOMException || err instanceof Error ? err.name : '';
  if (name === 'QuotaExceededError') {
    return 'Browser storage is full. Remove large images or export a backup, then free up space.';
  }
  return err instanceof Error ? `Could not save: ${err.message}` : 'Could not save your work.';
}

/* -------------------------------------------------------------------------- */
/*  Load                                                                      */
/* -------------------------------------------------------------------------- */

export interface LoadResult {
  workspace: Workspace;
  source: 'saved' | 'legacy' | 'seed';
  /** Items that failed validation. A copy is kept under `recoveryKey`. */
  skipped: SkippedItem[];
  recoveryKey?: string;
  /** When true, saving is disabled so newer-format data is never overwritten. */
  saveBlocked: boolean;
  notice?: string;
}

function seedWorkspace(): Workspace {
  return { packs: structuredClone(SEED_FORM_PACKS), marketplaceKits: {} };
}

function readLegacy(): unknown | undefined {
  try {
    const packsRaw = window.localStorage.getItem(LEGACY_PACKS_KEY);
    if (!packsRaw) return undefined;
    const kitsRaw = window.localStorage.getItem(LEGACY_KITS_KEY);
    return {
      packs: JSON.parse(packsRaw),
      marketplaceKits: kitsRaw ? JSON.parse(kitsRaw) : {},
    };
  } catch {
    return undefined;
  }
}

async function stashRecovery(backend: KvBackend, payload: unknown): Promise<string | undefined> {
  const key = `recovery-${new Date().toISOString()}`;
  try {
    await backend.set(key, payload);
    return key;
  } catch {
    return undefined;
  }
}

export async function loadWorkspace(): Promise<LoadResult> {
  const backend = await getBackend();
  let stored: unknown;
  try {
    stored = await backend.get(WORKSPACE_KEY);
  } catch {
    stored = undefined;
  }

  let source: LoadResult['source'] = 'saved';
  if (stored === undefined || stored === null) {
    stored = readLegacy();
    source = 'legacy';
  }

  if (stored === undefined || stored === null) {
    return { workspace: seedWorkspace(), source: 'seed', skipped: [], saveBlocked: false };
  }

  const outcome = parseWorkspace(stored);

  if (!outcome.ok) {
    if (outcome.reason === 'too_new') {
      return {
        workspace: seedWorkspace(),
        source: 'seed',
        skipped: [],
        saveBlocked: true,
        notice:
          'Your saved data was created by a newer version of this app. It was left untouched and changes will not be saved until you update.',
      };
    }
    const recoveryKey = await stashRecovery(backend, stored);
    return {
      workspace: seedWorkspace(),
      source: 'seed',
      skipped: outcome.skipped,
      recoveryKey,
      saveBlocked: false,
      notice: `Saved data could not be read (${outcome.message}). A copy was kept${
        recoveryKey ? ` (${recoveryKey})` : ''
      } and default packs were loaded.`,
    };
  }

  let recoveryKey: string | undefined;
  if (outcome.skipped.length > 0) {
    recoveryKey = await stashRecovery(
      backend,
      outcome.skipped.map((s) => ({ kind: s.kind, id: s.id, reason: s.reason, raw: s.raw })),
    );
  }

  return {
    workspace: outcome.workspace,
    source,
    skipped: outcome.skipped,
    recoveryKey,
    saveBlocked: false,
    notice:
      outcome.skipped.length > 0
        ? `${outcome.skipped.length} saved item(s) could not be loaded and were set aside${
            recoveryKey ? ` (${recoveryKey})` : ''
          }.`
        : undefined,
  };
}

/* -------------------------------------------------------------------------- */
/*  Save                                                                      */
/* -------------------------------------------------------------------------- */

export async function saveWorkspace(workspace: Workspace): Promise<void> {
  const backend = await getBackend();
  await backend.set(WORKSPACE_KEY, createEnvelope(workspace));
  // Migration is complete once the new store has the data: drop legacy keys.
  try {
    window.localStorage.removeItem(LEGACY_PACKS_KEY);
    window.localStorage.removeItem(LEGACY_KITS_KEY);
  } catch {
    // ignore
  }
}

/* -------------------------------------------------------------------------- */
/*  Backup file export                                                        */
/* -------------------------------------------------------------------------- */

export async function downloadWorkspaceBackup(workspace: Workspace): Promise<void> {
  // Inline any IndexedDB Blob image refs as data URLs so backup files are portable.
  const packs = await Promise.all(
    workspace.packs.map(async (pack) => {
      const [logoDataUrl, heroPhotoDataUrl] = await Promise.all([
        resolveImageDataUrl(pack.theme.logoDataUrl),
        resolveImageDataUrl(pack.theme.heroPhotoDataUrl),
      ]);
      if (
        logoDataUrl === pack.theme.logoDataUrl &&
        heroPhotoDataUrl === pack.theme.heroPhotoDataUrl
      ) {
        return pack;
      }
      return {
        ...pack,
        theme: { ...pack.theme, logoDataUrl, heroPhotoDataUrl },
      };
    }),
  );
  const json = JSON.stringify(createEnvelope({ ...workspace, packs }), null, 2);
  const blob = new Blob([json], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `formforge-backup-${new Date().toISOString().slice(0, 10)}.json`;
  document.body.appendChild(a);
  a.click();
  a.remove();
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}

/* -------------------------------------------------------------------------- */
/*  Recovery record browser helpers                                           */
/* -------------------------------------------------------------------------- */

export interface RecoveryRecordSummary {
  key: string;
  timestamp: string;
  sizeKb: number;
  payload: unknown;
}

export async function listRecoveryRecords(): Promise<RecoveryRecordSummary[]> {
  const backend = await getBackend();
  const keys = await backend.keys('recovery-');
  const records: RecoveryRecordSummary[] = [];
  for (const key of keys) {
    try {
      const payload = await backend.get(key);
      const serialized = JSON.stringify(payload ?? null);
      records.push({
        key,
        timestamp: key.replace(/^recovery-/, ''),
        sizeKb: Math.max(1, Math.round(serialized.length / 1024)),
        payload,
      });
    } catch {
      // ignore unreadable entry
    }
  }
  return records;
}

export async function deleteRecoveryRecord(key: string): Promise<void> {
  const backend = await getBackend();
  await backend.delete(key);
}
