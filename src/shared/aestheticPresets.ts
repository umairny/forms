import type { BrandTheme, PackAestheticName } from '../types/formPack.ts';

export const PACK_AESTHETIC_NAMES = [
  'Corporate Navy & Amber',
  'Dark Luxury Gold',
  'Modern Slate & Teal',
  'Warm Minimal Neutral',
  'Botanical Sage & Charcoal',
  'Executive Crimson & Slate',
] as const satisfies readonly PackAestheticName[];

export type AestheticThemeConfig = Omit<
  BrandTheme,
  'companyName' | 'tagline' | 'contactLine'
> & {
  fontsLabel: string;
  swatches: [string, string, string, string];
};

/**
 * Single source of truth for the 6 AI / Local Form Pack aesthetic presets,
 * shared between the client generator and the Express Gemini handler.
 */
export const AESTHETIC_THEME_CONFIGS: Record<
  PackAestheticName,
  AestheticThemeConfig
> = {
  'Corporate Navy & Amber': {
    mode: 'light',
    headingFont: 'Montserrat',
    bodyFont: 'Inter',
    inputStyle: 'bordered_cell',
    cornerAccent: 'diagonal_ribbons',
    fontsLabel: 'Montserrat + Inter',
    swatches: ['#FFFFFF', '#103254', '#F2A922', '#F7F9FC'],
    palette: {
      pageBg: '#FFFFFF',
      cardBg: '#F7F9FC',
      cardHeaderBg: '#103254',
      cardHeaderText: '#FFFFFF',
      border: '#CBD5E1',
      primaryText: '#103254',
      mutedText: '#5B6B7C',
      accent: '#F2A922',
      inputFill: '#F8FAFC',
    },
  },
  'Dark Luxury Gold': {
    mode: 'dark',
    headingFont: 'Plus Jakarta Sans',
    bodyFont: 'DM Sans',
    inputStyle: 'shaded_box',
    cornerAccent: 'bottom_bar',
    fontsLabel: 'Plus Jakarta Sans + DM Sans',
    swatches: ['#0F161B', '#162129', '#C8A461', '#F4EFE8'],
    palette: {
      pageBg: '#0F161B',
      cardBg: '#162129',
      cardHeaderBg: '#C8A461',
      cardHeaderText: '#0F161B',
      border: '#2B3A45',
      primaryText: '#F4EFE8',
      mutedText: '#9AA8B3',
      accent: '#C8A461',
      inputFill: '#1B2832',
    },
  },
  'Modern Slate & Teal': {
    mode: 'light',
    headingFont: 'Plus Jakarta Sans',
    bodyFont: 'Inter',
    inputStyle: 'shaded_box',
    cornerAccent: 'diagonal_ribbons',
    fontsLabel: 'Plus Jakarta Sans + Inter',
    swatches: ['#FFFFFF', '#132A36', '#1A8F99', '#F4F8F9'],
    palette: {
      pageBg: '#FFFFFF',
      cardBg: '#F4F8F9',
      cardHeaderBg: '#132A36',
      cardHeaderText: '#FFFFFF',
      border: '#C5D6DD',
      primaryText: '#132A36',
      mutedText: '#546A76',
      accent: '#1A8F99',
      inputFill: '#EEF5F7',
    },
  },
  'Warm Minimal Neutral': {
    mode: 'light',
    headingFont: 'Cormorant Garamond',
    bodyFont: 'DM Sans',
    inputStyle: 'underline',
    cornerAccent: 'none',
    fontsLabel: 'Cormorant Garamond + DM Sans',
    swatches: ['#F8F5F0', '#2B2420', '#9C7A54', '#EFEAE2'],
    palette: {
      pageBg: '#F8F5F0',
      cardBg: '#EFEAE2',
      cardHeaderBg: '#2B2420',
      cardHeaderText: '#F8F5F0',
      border: '#D6CEC4',
      primaryText: '#2B2420',
      mutedText: '#7A6F68',
      accent: '#9C7A54',
      inputFill: '#FBF9F6',
    },
  },
  'Botanical Sage & Charcoal': {
    mode: 'light',
    headingFont: 'Cormorant Garamond',
    bodyFont: 'DM Sans',
    inputStyle: 'underline',
    cornerAccent: 'bottom_bar',
    fontsLabel: 'Cormorant Garamond + DM Sans',
    swatches: ['#F7F8F5', '#1F362C', '#6B8F71', '#EDF1EA'],
    palette: {
      pageBg: '#F7F8F5',
      cardBg: '#EDF1EA',
      cardHeaderBg: '#1F362C',
      cardHeaderText: '#F7F8F5',
      border: '#C9D4C5',
      primaryText: '#1F362C',
      mutedText: '#5A6D62',
      accent: '#6B8F71',
      inputFill: '#FAFBF9',
    },
  },
  'Executive Crimson & Slate': {
    mode: 'light',
    headingFont: 'Montserrat',
    bodyFont: 'Inter',
    inputStyle: 'bordered_cell',
    cornerAccent: 'diagonal_ribbons',
    fontsLabel: 'Montserrat + Inter',
    swatches: ['#FFFFFF', '#182026', '#C0392B', '#F8F9FA'],
    palette: {
      pageBg: '#FFFFFF',
      cardBg: '#F8F9FA',
      cardHeaderBg: '#182026',
      cardHeaderText: '#FFFFFF',
      border: '#CBD2D9',
      primaryText: '#182026',
      mutedText: '#52606D',
      accent: '#C0392B',
      inputFill: '#F4F6F8',
    },
  },
};
