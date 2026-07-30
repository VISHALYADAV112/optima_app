import {
  createContext,
  type PropsWithChildren,
  useCallback,
  useContext,
  useMemo,
  useState,
} from 'react';
import { useColorScheme } from 'react-native';

import { Colors, type Theme, type ThemeName } from '@/constants/theme';

type ThemeContextValue = {
  colors: Theme;
  mode: ThemeName;
  toggleMode: () => void;
};

const ThemeContext = createContext<ThemeContextValue | null>(null);

export function OptimaThemeProvider({ children }: PropsWithChildren) {
  const systemMode = useColorScheme();
  const [override, setOverride] = useState<ThemeName | null>(null);
  const mode = override ?? (systemMode === 'dark' ? 'dark' : 'light');

  const toggleMode = useCallback(() => {
    setOverride((current) => {
      const active = current ?? (systemMode === 'dark' ? 'dark' : 'light');
      return active === 'dark' ? 'light' : 'dark';
    });
  }, [systemMode]);

  const value = useMemo(
    () => ({
      colors: Colors[mode],
      mode,
      toggleMode,
    }),
    [mode, toggleMode],
  );

  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
}

export function useOptimaTheme() {
  const value = useContext(ThemeContext);

  if (!value) {
    throw new Error('useOptimaTheme must be used within OptimaThemeProvider');
  }

  return value;
}
