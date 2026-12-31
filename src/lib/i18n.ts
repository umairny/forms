import { useState } from 'react';

export type Locale = 'en' | 'es' | 'fr';

export const LOCALE_OPTIONS: ReadonlyArray<{ code: Locale; label: string }> = [
  { code: 'en', label: 'EN' },
  { code: 'es', label: 'ES' },
  { code: 'fr', label: 'FR' },
];

const LOCALE_STORAGE_KEY = 'formforge_locale_v1';

const MESSAGES = {
  en: {
    aiPack: 'AI Pack',
    aiFormPack: 'AI Form Pack',
    kit: 'Kit',
    marketplaceKit: 'Marketplace Kit',
    duplicate: 'Duplicate',
    duplicatePage: 'Duplicate Page',
    html: 'HTML',
    exportPrintHtml: 'Export Print HTML',
    previewPdf: 'Preview PDF',
    exportPdf: 'Export PDF',
    pdfShort: 'PDF',
    building: 'Building…',
    saved: 'Saved',
    saving: 'Saving…',
    saveFailed: 'Save failed',
    notSaving: 'Not saving',
    shortcuts: 'Keyboard Shortcuts (?)',
    language: 'Language',
    navSetup: 'Setup',
    navCanvas: 'Canvas',
    navInspector: 'Inspector',
    navEditCard: 'Edit Card',
  },
  es: {
    aiPack: 'Pack IA',
    aiFormPack: 'Pack de Formularios IA',
    kit: 'Kit',
    marketplaceKit: 'Kit de Marketplace',
    duplicate: 'Duplicar',
    duplicatePage: 'Duplicar Página',
    html: 'HTML',
    exportPrintHtml: 'Exportar HTML Imprimible',
    previewPdf: 'Vista PDF',
    exportPdf: 'Exportar PDF',
    pdfShort: 'PDF',
    building: 'Creando…',
    saved: 'Guardado',
    saving: 'Guardando…',
    saveFailed: 'Error al guardar',
    notSaving: 'Sin guardar',
    shortcuts: 'Atajos de teclado (?)',
    language: 'Idioma',
    navSetup: 'Ajustes',
    navCanvas: 'Lienzo',
    navInspector: 'Inspector',
    navEditCard: 'Editar',
  },
  fr: {
    aiPack: 'Pack IA',
    aiFormPack: 'Pack de Formulaires IA',
    kit: 'Kit',
    marketplaceKit: 'Kit Marketplace',
    duplicate: 'Dupliquer',
    duplicatePage: 'Dupliquer la page',
    html: 'HTML',
    exportPrintHtml: 'Exporter HTML Imprimable',
    previewPdf: 'Aperçu PDF',
    exportPdf: 'Exporter PDF',
    pdfShort: 'PDF',
    building: 'Création…',
    saved: 'Enregistré',
    saving: 'Enregistrement…',
    saveFailed: 'Échec',
    notSaving: 'Non enregistré',
    shortcuts: 'Raccourcis clavier (?)',
    language: 'Langue',
    navSetup: 'Config',
    navCanvas: 'Canevas',
    navInspector: 'Inspecteur',
    navEditCard: 'Modifier',
  },
} as const;

export type MessageKey = keyof (typeof MESSAGES)['en'];

export function translate(locale: Locale, key: MessageKey): string {
  return MESSAGES[locale][key] ?? MESSAGES.en[key];
}

export function loadLocale(): Locale {
  if (typeof window === 'undefined') return 'en';
  try {
    const raw = window.localStorage.getItem(LOCALE_STORAGE_KEY);
    if (raw === 'en' || raw === 'es' || raw === 'fr') return raw;
  } catch {
    // ignore storage errors
  }
  return 'en';
}

export function saveLocale(locale: Locale): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(LOCALE_STORAGE_KEY, locale);
  } catch {
    // ignore storage errors
  }
}

export function useLocale() {
  const [locale, setLocaleState] = useState<Locale>(() => loadLocale());
  const setLocale = (next: Locale) => {
    setLocaleState(next);
    saveLocale(next);
  };
  const t = (key: MessageKey) => translate(locale, key);
  return { locale, setLocale, t };
}
