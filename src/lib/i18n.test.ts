// @vitest-environment jsdom
import { beforeEach, describe, expect, it } from 'vitest';
import { LOCALE_OPTIONS, loadLocale, saveLocale, translate, type MessageKey } from './i18n';

describe('i18n', () => {
  beforeEach(() => {
    window.localStorage.clear();
  });

  it('defaults to English and persists locale changes', () => {
    expect(loadLocale()).toBe('en');
    saveLocale('es');
    expect(loadLocale()).toBe('es');
    saveLocale('fr');
    expect(loadLocale()).toBe('fr');
  });

  it('provides non-empty translations for every supported locale', () => {
    const keys: MessageKey[] = [
      'aiPack',
      'previewPdf',
      'exportPdf',
      'navSetup',
      'navCanvas',
      'navInspector',
    ];
    for (const opt of LOCALE_OPTIONS) {
      for (const k of keys) {
        expect(translate(opt.code, k).trim().length).toBeGreaterThan(0);
      }
    }
    expect(translate('es', 'navCanvas')).toBe('Lienzo');
    expect(translate('fr', 'navCanvas')).toBe('Canevas');
  });
});
