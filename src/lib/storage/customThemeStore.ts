import type { BrandTheme } from '../../types/formPack';

export type CustomThemePayload = Omit<
  BrandTheme,
  'companyName' | 'tagline' | 'contactLine' | 'logoDataUrl' | 'heroPhotoDataUrl'
>;

export interface SavedCustomTheme {
  id: string;
  name: string;
  theme: CustomThemePayload;
}

const CUSTOM_THEMES_STORAGE_KEY = 'formforge_custom_themes_v1';

export function extractThemePayload(theme: BrandTheme): CustomThemePayload {
  return {
    mode: theme.mode,
    palette: { ...theme.palette },
    headingFont: theme.headingFont,
    bodyFont: theme.bodyFont,
    inputStyle: theme.inputStyle,
    cornerAccent: theme.cornerAccent,
    blockRadius: theme.blockRadius,
    inputRadius: theme.inputRadius,
    fontScale: theme.fontScale,
    headingCase: theme.headingCase,
    labelStyle: theme.labelStyle,
    borderWeight: theme.borderWeight,
    cardElevation: theme.cardElevation,
    tableStriped: theme.tableStriped,
    tableGridStyle: theme.tableGridStyle,
    inkSaver: theme.inkSaver,
  };
}

export function loadCustomThemes(): SavedCustomTheme[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = window.localStorage.getItem(CUSTOM_THEMES_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw) as unknown;
    if (!Array.isArray(parsed)) return [];
    return parsed.filter(
      (item): item is SavedCustomTheme =>
        Boolean(item) &&
        typeof item === 'object' &&
        typeof (item as SavedCustomTheme).id === 'string' &&
        typeof (item as SavedCustomTheme).name === 'string' &&
        Boolean((item as SavedCustomTheme).theme?.palette),
    );
  } catch {
    return [];
  }
}

export function saveCustomTheme(name: string, theme: BrandTheme): SavedCustomTheme[] {
  const existing = loadCustomThemes();
  const next: SavedCustomTheme = {
    id: `theme_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 6)}`,
    name: name.trim() || 'My Theme',
    theme: extractThemePayload(theme),
  };
  const updated = [next, ...existing].slice(0, 24);
  try {
    if (typeof window !== 'undefined') {
      window.localStorage.setItem(CUSTOM_THEMES_STORAGE_KEY, JSON.stringify(updated));
    }
  } catch {
    // Ignore storage quota errors
  }
  return updated;
}

export function deleteCustomTheme(id: string): SavedCustomTheme[] {
  const updated = loadCustomThemes().filter((item) => item.id !== id);
  try {
    if (typeof window !== 'undefined') {
      window.localStorage.setItem(CUSTOM_THEMES_STORAGE_KEY, JSON.stringify(updated));
    }
  } catch {
    // Ignore storage quota errors
  }
  return updated;
}
