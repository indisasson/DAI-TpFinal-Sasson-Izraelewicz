import React, { createContext, useContext, useMemo, useState } from 'react';
import { Appearance } from 'react-native';

const LightTheme = {
	mode: 'light',
	colors: {
		background: '#f7f9fc',
		text: '#1f2937',
		muted: '#6b7280',
		primary: '#2563eb',
		primaryAlt: '#1d4ed8',
		card: '#ffffff',
		border: '#e5e7eb',
	},
};

const DarkTheme = {
	mode: 'dark',
	colors: {
		background: '#0b1220',
		text: '#e5e7eb',
		muted: '#94a3b8',
		primary: '#60a5fa',
		primaryAlt: '#3b82f6',
		card: '#0f172a',
		border: '#1f2937',
	},
};

const ThemeContext = createContext({ theme: LightTheme, toggle: () => {} });

export function ThemeProvider({ children }) {
	const system = Appearance.getColorScheme();
	const [mode, setMode] = useState(system || 'light');
	const theme = useMemo(() => (mode === 'dark' ? DarkTheme : LightTheme), [mode]);
	function toggle() { setMode((m) => (m === 'dark' ? 'light' : 'dark')); }
	return <ThemeContext.Provider value={{ theme, toggle }}>{children}</ThemeContext.Provider>;
}

export function useTheme() {
	return useContext(ThemeContext);
}


