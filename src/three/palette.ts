import type { SemanticColorGroup } from '../types/graph';

/** Theme palettes for the 3D pop-up stage (pure data, no three.js objects). */

export type ThemeMode = 'light' | 'dark';

export interface Palette {
  defaultNode: number;
  lapis: number;
  gold: number;
  teal: number;
  clay: number;
  muted: number;
  edgeDefault: number;
  gridMain: number;
  gridSub: number;
  hemiSky: number;
  hemiGround: number;
  shadowOpacity: number;
  bookCover: number;
  bookPageBg: string;
  bookPageInk: string;
  bookPageBorder: string;
  labelBg: string;
  labelText: string;
  labelBorder: string;
}

export const LIGHT_PALETTE: Palette = {
  defaultNode: 0x2e4e7e,
  lapis: 0x2e4e7e,
  gold: 0xa8792a,
  teal: 0x2c7a70,
  clay: 0xa9502c,
  muted: 0x9aa3b2,
  edgeDefault: 0x455066,
  gridMain: 0x2e4e7e,
  gridSub: 0x1b2230,
  hemiSky: 0xfffcf5,
  hemiGround: 0xe6dcc7,
  shadowOpacity: 0.2,
  bookCover: 0x1d3458,
  bookPageBg: '#FCFAF5',
  bookPageInk: 'rgba(46, 78, 126, 0.075)',
  bookPageBorder: 'rgba(168, 121, 42, 0.34)',
  labelBg: 'rgba(252, 250, 245, 0.96)',
  labelText: '#1B2230',
  labelBorder: 'rgba(46, 78, 126, 0.42)',
};

export const DARK_PALETTE: Palette = {
  defaultNode: 0x7da7e8,
  lapis: 0x7da7e8,
  gold: 0xe2b45e,
  teal: 0x58bcae,
  clay: 0xe38462,
  muted: 0x566075,
  edgeDefault: 0x8b98b0,
  gridMain: 0x7da7e8,
  gridSub: 0xf0e9da,
  hemiSky: 0xdbe8ff,
  hemiGround: 0x141923,
  shadowOpacity: 0.45,
  bookCover: 0x0e1829,
  bookPageBg: '#1C2331',
  bookPageInk: 'rgba(125, 167, 232, 0.08)',
  bookPageBorder: 'rgba(226, 180, 94, 0.28)',
  labelBg: 'rgba(20, 25, 35, 0.95)',
  labelText: '#F0E9DA',
  labelBorder: 'rgba(125, 167, 232, 0.48)',
};

export function paletteFor(theme: ThemeMode): Palette {
  return theme === 'dark' ? DARK_PALETTE : LIGHT_PALETTE;
}

export function hexToCss(hex: number): string {
  return `#${hex.toString(16).padStart(6, '0')}`;
}

export function groupToColor(
  group: SemanticColorGroup | 'dashed' | undefined,
  pal: Palette
): number {
  switch (group) {
    case 'lapis':
      return pal.lapis;
    case 'gold':
      return pal.gold;
    case 'teal':
      return pal.teal;
    case 'clay':
      return pal.clay;
    case 'muted':
      return pal.muted;
    default:
      return pal.defaultNode;
  }
}

