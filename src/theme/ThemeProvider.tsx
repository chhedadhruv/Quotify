import {createContext, useContext, useMemo, type ReactNode} from 'react';
import {useColorScheme} from 'react-native';
import {settingsStore} from '@/store/settings';
import {darkColors, lightColors, type ThemeColors} from './palettes';

export type Theme = {
  colors: ThemeColors;
  isDark: boolean;
};

const ThemeContext = createContext<Theme>({colors: lightColors, isDark: false});

export function ThemeProvider({children}: {children: ReactNode}) {
  const mode = settingsStore.use(s => s.themeMode);
  const system = useColorScheme();
  const isDark = mode === 'system' ? system === 'dark' : mode === 'dark';

  const theme = useMemo<Theme>(
    () => ({colors: isDark ? darkColors : lightColors, isDark}),
    [isDark],
  );

  return <ThemeContext.Provider value={theme}>{children}</ThemeContext.Provider>;
}

export const useTheme = () => useContext(ThemeContext);
