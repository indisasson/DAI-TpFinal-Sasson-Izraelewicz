import { StatusBar } from 'expo-status-bar';
import { useEffect } from 'react';
import { StyleSheet, View } from 'react-native';
import RootNavigator from './src/navegacion/NavegadorRaiz';
import { asegurarPermisosNotificaciones } from '../backend/funcionalidades/notificaciones';
import { ThemeProvider } from './src/tema/ContextoTema';
import Layout from './src/Layout';

export default function App() {
  useEffect(() => {
    asegurarPermisosNotificaciones();
  }, []);

  return (
    <ThemeProvider>
      <Layout>
        <View style={styles.container}>
          <RootNavigator />
          <StatusBar style="auto" />
        </View>
      </Layout>
    </ThemeProvider>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#fff' },
});


