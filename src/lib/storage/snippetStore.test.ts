// @vitest-environment jsdom
import { beforeEach, describe, expect, it } from 'vitest';
import { createDefaultSectionCard } from '../../data/formPackPresets';
import {
  BUILT_IN_SNIPPETS,
  deleteUserSnippet,
  loadSavedSnippets,
  saveUserSnippet,
} from './snippetStore';

describe('snippetStore', () => {
  beforeEach(() => {
    window.localStorage.clear();
  });

  it('returns built-in snippets when localStorage is empty', () => {
    const list = loadSavedSnippets();
    expect(list.length).toBe(BUILT_IN_SNIPPETS.length);
    expect(list.every((s) => s.builtIn)).toBe(true);
  });

  it('saves, loads, and deletes user snippets without removing built-ins', () => {
    const card = createDefaultSectionCard('Billing Info');
    const afterSave = saveUserSnippet('My Billing Block', card);
    expect(afterSave.length).toBe(BUILT_IN_SNIPPETS.length + 1);
    expect(afterSave[0]!.name).toBe('My Billing Block');
    expect(afterSave[0]!.builtIn).toBeUndefined();

    // Reloading from localStorage preserves the saved snippet
    const reloaded = loadSavedSnippets();
    expect(reloaded[0]!.name).toBe('My Billing Block');

    // Deleting a built-in ID is a no-op
    const afterBuiltInDelete = deleteUserSnippet(BUILT_IN_SNIPPETS[0]!.id);
    expect(afterBuiltInDelete.length).toBe(BUILT_IN_SNIPPETS.length + 1);

    // Deleting the user snippet restores only built-ins
    const afterDelete = deleteUserSnippet(afterSave[0]!.id);
    expect(afterDelete.length).toBe(BUILT_IN_SNIPPETS.length);
    expect(afterDelete.every((s) => s.builtIn)).toBe(true);
  });
});
