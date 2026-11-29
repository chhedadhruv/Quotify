export type ThemeColors = {
  background: string;
  surface: string;
  surfaceMuted: string;
  border: string;
  text: string;
  textSecondary: string;
  primary: string;
  onPrimary: string;
  primarySoft: string;
  danger: string;
  heart: string;
  overlay: string;
};

export const lightColors: ThemeColors = {
  background: '#FAF7F2',
  surface: '#FFFFFF',
  surfaceMuted: '#F1ECE4',
  border: '#E5DFD3',
  text: '#1B1A17',
  textSecondary: '#5E5A52',
  primary: '#4F46E5',
  onPrimary: '#FFFFFF',
  primarySoft: '#E8E7FB',
  danger: '#B42318',
  heart: '#E5484D',
  overlay: 'rgba(15, 15, 20, 0.45)',
};

export const darkColors: ThemeColors = {
  background: '#0E0F14',
  surface: '#171923',
  surfaceMuted: '#1F2230',
  border: '#2A2D3D',
  text: '#F3F1EC',
  textSecondary: '#A5A2B0',
  primary: '#8B93FF',
  onPrimary: '#0E0F14',
  primarySoft: '#262A4A',
  danger: '#FF8A80',
  heart: '#FF6B70',
  overlay: 'rgba(0, 0, 0, 0.6)',
};

export type CardTheme = {
  id: string;
  name: string;
  colors: [string, string];
  text: string;
  muted: string;
};

/** Backgrounds for the quote card and the shared image. */
export const cardThemes: CardTheme[] = [
  {id: 'dusk', name: 'Dusk', colors: ['#312E81', '#7C3AED'], text: '#FFFFFF', muted: '#D9D4FF'},
  {id: 'sunrise', name: 'Sunrise', colors: ['#B45309', '#E11D48'], text: '#FFFFFF', muted: '#FFE4D6'},
  {id: 'forest', name: 'Forest', colors: ['#064E3B', '#0F766E'], text: '#FFFFFF', muted: '#C8F2E4'},
  {id: 'ocean', name: 'Ocean', colors: ['#0C4A6E', '#0369A1'], text: '#FFFFFF', muted: '#CDEBFA'},
  {id: 'paper', name: 'Paper', colors: ['#FAF7F2', '#EDE4D3'], text: '#1B1A17', muted: '#5E5A52'},
  {id: 'ink', name: 'Ink', colors: ['#0E0F14', '#1F2230'], text: '#F3F1EC', muted: '#A5A2B0'},
];
