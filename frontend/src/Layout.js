import React from 'react';
import { View, StyleSheet } from 'react-native';
import { useTheme } from './tema/ContextoTema';

export default function Layout({ children }) {
  const { theme } = useTheme();
  return (
    <View style={[styles.root, { backgroundColor: theme.colors.background }]}>
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
});


