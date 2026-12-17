import { describe, expect, it } from 'vitest';
import { SEED_FORM_PACKS } from '../../data/seedPacks';
import {
  WORKSPACE_SCHEMA_VERSION,
  createEnvelope,
  parseWorkspace,
  parseWorkspaceJson,
} from './workspace';

const packs = () => structuredClone(SEED_FORM_PACKS);

describe('parseWorkspace', () => {
  it('accepts a current-version envelope round trip', () => {
    const env = createEnvelope({ packs: packs(), marketplaceKits: {} });
    const out = parseWorkspace(JSON.parse(JSON.stringify(env)));
    expect(out.ok).toBe(true);
    if (out.ok) {
      expect(out.workspace.packs).toHaveLength(SEED_FORM_PACKS.length);
      expect(out.skipped).toHaveLength(0);
      expect(out.fromVersion).toBe(WORKSPACE_SCHEMA_VERSION);
    }
  });

  it('migrates a legacy unversioned packs array', () => {
    const out = parseWorkspace(JSON.parse(JSON.stringify(packs())));
    expect(out.ok).toBe(true);
    if (out.ok) expect(out.fromVersion).toBe(1);
  });

  it('keeps invalid packs in `skipped` instead of dropping them silently', () => {
    const list = JSON.parse(JSON.stringify(packs())) as Array<Record<string, unknown>>;
    list.push({ id: 'broken', name: 123 });
    const out = parseWorkspace({ schemaVersion: 2, packs: list, marketplaceKits: {} });
    expect(out.ok).toBe(true);
    if (out.ok) {
      expect(out.workspace.packs).toHaveLength(SEED_FORM_PACKS.length);
      expect(out.skipped).toHaveLength(1);
      expect(out.skipped[0]).toMatchObject({ kind: 'pack', id: 'broken' });
    }
  });

  it('fails (without data loss) when nothing is valid', () => {
    const out = parseWorkspace({ schemaVersion: 2, packs: [{ id: 'x' }] });
    expect(out).toMatchObject({ ok: false, reason: 'invalid' });
    if (!out.ok && out.reason === 'invalid') expect(out.skipped).toHaveLength(1);
  });

  it('refuses data from a newer schema version', () => {
    const out = parseWorkspace({
      schemaVersion: WORKSPACE_SCHEMA_VERSION + 1,
      packs: packs(),
    });
    expect(out).toEqual({
      ok: false,
      reason: 'too_new',
      version: WORKSPACE_SCHEMA_VERSION + 1,
    });
  });

  it('rejects non-workspace input and bad JSON', () => {
    expect(parseWorkspace('nope')).toMatchObject({ ok: false });
    expect(parseWorkspaceJson('{not json')).toMatchObject({
      ok: false,
      reason: 'invalid',
    });
  });
});
