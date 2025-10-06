import React from 'react';
import { Pressable, Text } from 'react-native';
import { useTheme } from '../tema/ContextoTema';

export default function ThemeToggleButton() {
  const { theme, toggle } = useTheme();
  const isDark = theme.mode === 'dark';
  return (
    <Pressable
      onPress={toggle}
      style={{
        paddingHorizontal: 10,
        paddingVertical: 8,
        borderRadius: 12,
        backgroundColor: isDark ? 'rgba(255,255,255,0.08)' : 'rgba(0,0,0,0.06)'
      }}
      android_ripple={{ color: isDark ? '#374151' : '#e5e7eb', borderless: true }}
    >
      <Text style={{ fontSize: 18 }}>{isDark ? '🌙' : '☀️'}</Text>
    </Pressable>
  );
}


