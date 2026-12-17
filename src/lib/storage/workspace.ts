import { z } from 'zod';
import {
  FormPackSchema,
  MarketplaceListingKitSchema,
  type FormPack,
  type MarketplaceListingKit,
} from '../../types/formPack';

/**
 * Persisted data model. Bump WORKSPACE_SCHEMA_VERSION whenever the saved shape
 * changes in a way that needs migration, and add a migration below.
 *
 *  v1 - legacy localStorage payloads (unversioned `packs[]` + `kits{}`)
 *  v2 - versioned envelope stored in IndexedDB
 */
export const WORKSPACE_SCHEMA_VERSION = 2;

export interface Workspace {
  packs: FormPack[];
  marketplaceKits: Record<string, MarketplaceListingKit>;
}

export interface WorkspaceEnvelope extends Workspace {
  schemaVersion: number;
  savedAt: string;
}

export interface SkippedItem {
  kind: 'pack' | 'kit';
  id: string;
  reason: string;
  raw: unknown;
}

export type ParseOutcome =
  | { ok: true; workspace: Workspace; skipped: SkippedItem[]; fromVersion: number }
  | { ok: false; reason: 'too_new'; version: number }
  | { ok: false; reason: 'invalid'; message: string; skipped: SkippedItem[] };

type RawWorkspace = { packs: unknown; marketplaceKits: unknown };

/** Each entry upgrades data FROM version N to N + 1. */
const MIGRATIONS: Record<number, (data: RawWorkspace) => RawWorkspace> = {
  // v1 -> v2: shape is unchanged; new theme fields (blockRadius, inputRadius)
  // are optional, so only the envelope is added.
  1: (data) => data,
};

function describeIssue(error: z.ZodError): string {
  const issue = error.issues[0];
  if (!issue) return 'Invalid data';
  const path = issue.path.join('.');
  return path ? `${path}: ${issue.message}` : issue.message;
}

/**
 * Normalises any supported persisted payload (legacy array, v1 object, v2
 * envelope) into a validated Workspace. Items that fail validation are NOT
 * silently dropped: they are returned in `skipped` so callers can preserve them.
 */
export function parseWorkspace(input: unknown): ParseOutcome {
  let version = 1;
  let data: RawWorkspace;

  if (Array.isArray(input)) {
    data = { packs: input, marketplaceKits: {} };
  } else if (input && typeof input === 'object') {
    const obj = input as Record<string, unknown>;
    if (typeof obj.schemaVersion === 'number') version = obj.schemaVersion;
    data = { packs: obj.packs, marketplaceKits: obj.marketplaceKits ?? {} };
  } else {
    return { ok: false, reason: 'invalid', message: 'Not a workspace file', skipped: [] };
  }

  if (version > WORKSPACE_SCHEMA_VERSION) {
    return { ok: false, reason: 'too_new', version };
  }

  for (let v = version; v < WORKSPACE_SCHEMA_VERSION; v += 1) {
    const migrate = MIGRATIONS[v];
    if (migrate) data = migrate(data);
  }

  if (!Array.isArray(data.packs)) {
    return { ok: false, reason: 'invalid', message: 'Missing packs list', skipped: [] };
  }

  const skipped: SkippedItem[] = [];
  const packs: FormPack[] = [];
  for (const rawPack of data.packs) {
    const parsed = FormPackSchema.safeParse(rawPack);
    if (parsed.success) {
      packs.push(parsed.data as FormPack);
    } else {
      const id =
        rawPack && typeof rawPack === 'object' && 'id' in rawPack
          ? String((rawPack as { id: unknown }).id)
          : 'unknown';
      skipped.push({ kind: 'pack', id, reason: describeIssue(parsed.error), raw: rawPack });
    }
  }

  const marketplaceKits: Record<string, MarketplaceListingKit> = {};
  if (data.marketplaceKits && typeof data.marketplaceKits === 'object') {
    for (const [id, rawKit] of Object.entries(data.marketplaceKits)) {
      const parsed = MarketplaceListingKitSchema.safeParse(rawKit);
      if (parsed.success) {
        marketplaceKits[id] = parsed.data as MarketplaceListingKit;
      } else {
        skipped.push({ kind: 'kit', id, reason: describeIssue(parsed.error), raw: rawKit });
      }
    }
  }

  if (packs.length === 0) {
    return {
      ok: false,
      reason: 'invalid',
      message:
        skipped.find((s) => s.kind === 'pack')?.reason ?? 'No form packs found',
      skipped,
    };
  }

  return { ok: true, workspace: { packs, marketplaceKits }, skipped, fromVersion: version };
}

export function createEnvelope(workspace: Workspace): WorkspaceEnvelope {
  return {
    schemaVersion: WORKSPACE_SCHEMA_VERSION,
    savedAt: new Date().toISOString(),
    packs: workspace.packs,
    marketplaceKits: workspace.marketplaceKits,
  };
}

/** Parses a backup file's text (used for import). */
export function parseWorkspaceJson(text: string): ParseOutcome {
  try {
    return parseWorkspace(JSON.parse(text));
  } catch {
    return { ok: false, reason: 'invalid', message: 'File is not valid JSON', skipped: [] };
  }
}
