import React, { createContext, useContext, useMemo, useState, useCallback } from 'react';
import { Appearance } from 'react-native';

// iOS-inspired pink palette (light)
const LightTheme = {
  mode: 'light',
  colors: {
    background: '#fff1f7',          // soft rose background
    text: '#1f2937',
    muted: '#6b7280',
    primary: '#ff2d55',             // iOS Pink
    primaryAlt: '#ff6b95',          // lighter variant
    card: '#ffffff',
    border: '#f8d7e2',
    surface: '#ffe4ec',             // elevated surfaces
    tint: '#ff2d55',                // iOS-like tint
  },
  radii: {
    xl: 24,
    lg: 16,
    md: 12,
    sm: 8,
  },
  shadows: {
    soft: {
      shadowColor: '#ff2d55',
      shadowOpacity: 0.08,
      shadowOffset: { width: 0, height: 8 },
      shadowRadius: 20,
      elevation: 6,
    },
  },
};

// iOS-inspired pink palette (dark)
const DarkTheme = {
  mode: 'dark',
  colors: {
    background: '#0f0a0b',          // near-black with subtle warmth
    text: '#e5e7eb',
    muted: '#b0b6c3',
    primary: '#ff2d55',
    primaryAlt: '#ff6b95',
    card: '#161316',
    border: '#2a2426',
    surface: '#1d181b',
    tint: '#ff375f',
  },
  radii: {
    xl: 24,
    lg: 16,
    md: 12,
    sm: 8,
  },
  shadows: {
    soft: {
      shadowColor: '#000',
      shadowOpacity: 0.4,
      shadowOffset: { width: 0, height: 8 },
      shadowRadius: 24,
      elevation: 10,
    },
  },
};

const ThemeContext = createContext({ theme: LightTheme, toggle: () => {} });

export function ThemeProvider({ children }) {
  const system = Appearance.getColorScheme();
  const [mode, setMode] = useState(system || 'light');
  const theme = useMemo(() => (mode === 'dark' ? DarkTheme : LightTheme), [mode]);
  const toggle = useCallback(() => setMode((m) => (m === 'dark' ? 'light' : 'dark')), []);
  return <ThemeContext.Provider value={{ theme, toggle }}>{children}</ThemeContext.Provider>;
}

export function useTheme() {
  return useContext(ThemeContext);
}


