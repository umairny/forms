// @vitest-environment jsdom
import 'fake-indexeddb/auto';
import { describe, expect, it } from 'vitest';
import { SEED_FORM_PACKS } from '../../data/seedPacks';
import { loadWorkspace, saveWorkspace } from './workspaceStore';

// Tests share one IndexedDB instance and run in order.
describe('workspaceStore', () => {
  it('returns seed packs on first run', async () => {
    const r = await loadWorkspace();
    expect(r.source).toBe('seed');
    expect(r.workspace.packs.length).toBe(SEED_FORM_PACKS.length);
    expect(r.saveBlocked).toBe(false);
  });

  it('migrates legacy localStorage data and removes legacy keys after saving', async () => {
    const legacy = structuredClone(SEED_FORM_PACKS).slice(0, 1);
    legacy[0]!.name = 'Legacy Pack';
    window.localStorage.setItem('formforge_studio_packs_v1', JSON.stringify(legacy));

    const r = await loadWorkspace();
    expect(r.source).toBe('legacy');
    expect(r.workspace.packs[0]!.name).toBe('Legacy Pack');

    await saveWorkspace(r.workspace);
    expect(window.localStorage.getItem('formforge_studio_packs_v1')).toBeNull();

    const again = await loadWorkspace();
    expect(again.source).toBe('saved');
    expect(again.workspace.packs[0]!.name).toBe('Legacy Pack');
  });

  it('persists edits across loads', async () => {
    const r = await loadWorkspace();
    const edited = structuredClone(r.workspace);
    edited.packs[0]!.name = 'Edited';
    await saveWorkspace(edited);
    expect((await loadWorkspace()).workspace.packs[0]!.name).toBe('Edited');
  });
});
