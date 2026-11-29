import {cardThemes, darkColors, lightColors, type ThemeColors} from '@/theme/palettes';

function luminance(hex: string): number {
  const channel = (offset: number) => {
    const value = parseInt(hex.slice(offset, offset + 2), 16) / 255;
    return value <= 0.03928 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4;
  };
  return 0.2126 * channel(1) + 0.7152 * channel(3) + 0.0722 * channel(5);
}

function contrast(a: string, b: string): number {
  const [light, dark] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (light + 0.05) / (dark + 0.05);
}

describe.each([
  ['light', lightColors],
  ['dark', darkColors],
] as [string, ThemeColors][])('%s palette', (_name, colors) => {
  it.each([
    ['text on background', colors.text, colors.background],
    ['text on surface', colors.text, colors.surface],
    ['secondary text on background', colors.textSecondary, colors.background],
    ['secondary text on surface', colors.textSecondary, colors.surface],
    ['secondary text on muted surface', colors.textSecondary, colors.surfaceMuted],
    ['primary on background', colors.primary, colors.background],
    ['on-primary text on primary', colors.onPrimary, colors.primary],
    ['primary on soft primary', colors.primary, colors.primarySoft],
    ['danger on background', colors.danger, colors.background],
  ])('%s meets WCAG AA (4.5:1)', (_label, foreground, background) => {
    expect(contrast(foreground, background)).toBeGreaterThanOrEqual(4.5);
  });
});

describe('card themes', () => {
  it.each(cardThemes)('$name keeps text readable on both gradient stops', ({colors, text, muted}) => {
    colors.forEach(stop => {
      expect(contrast(text, stop)).toBeGreaterThanOrEqual(4.5);
      expect(contrast(muted, stop)).toBeGreaterThanOrEqual(3);
    });
  });
});
