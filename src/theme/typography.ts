/** Names match the files embedded by the expo-font plugin in app.json. */
export const fonts = {
  quote: 'PlayfairDisplay_400Regular_Italic',
  quoteStrong: 'PlayfairDisplay_600SemiBold_Italic',
  display: 'PlayfairDisplay_700Bold',
  body: 'Inter_400Regular',
  medium: 'Inter_500Medium',
  semibold: 'Inter_600SemiBold',
  bold: 'Inter_700Bold',
} as const;

export const spacing = {xs: 4, sm: 8, md: 12, lg: 16, xl: 24, xxl: 32} as const;

export const radius = {sm: 8, md: 12, lg: 20, xl: 28, pill: 999} as const;
