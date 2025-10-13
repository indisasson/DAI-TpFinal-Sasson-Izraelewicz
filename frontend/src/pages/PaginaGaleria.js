import React, { useEffect, useState, useCallback } from 'react';
import { View, FlatList, Image, Text, StyleSheet, RefreshControl, Pressable } from 'react-native';
import { cargarTodasLasMemorias } from '../almacenamiento/memorias';
import { useTheme } from '../tema/ContextoTema';
import { Ionicons } from '@expo/vector-icons';
import MediaViewer from '../componentes/VisorMedios';
import { getVideoThumbnailAsync } from '../../../backend/funcionalidades/video';

export default function PaginaGaleria() {
  const { theme } = useTheme();
  const [items, setItems] = useState([]);
  const [viewerItem, setViewerItem] = useState(null);

  const cargar = useCallback(async () => {
    const indice = await cargarTodasLasMemorias();
    const todos = Object.values(indice).flat();
    // Ordenar por id timestamp descendente (id empieza con Date.now())
    todos.sort((a, b) => {
      const ta = Number(a.id.split('-')[0]);
      const tb = Number(b.id.split('-')[0]);
      return tb - ta;
    });
    setItems(todos);
  }, []);

  const [refrescando, setRefrescando] = useState(false);
  async function onRefresh() {
    setRefrescando(true);
    await cargar();
    setRefrescando(false);
  }

  useEffect(() => { cargar(); }, [cargar]);

  return (
    <View style={[styles.container, { backgroundColor: theme.colors.background }]}>
      <FlatList
        numColumns={2}
        data={items}
        keyExtractor={(i) => i.id}
        contentContainerStyle={{ padding: 8 }}
        refreshControl={<RefreshControl refreshing={refrescando} onRefresh={onRefresh} tintColor={theme.colors.primary} />}
        ListEmptyComponent={<Text style={{ textAlign: 'center', marginTop: 20, color: theme.colors.muted }}>Sin imágenes aún</Text>}
        renderItem={({ item }) => (
          <Pressable onPress={() => setViewerItem(item)}>
            {item.type === 'image' ? (
              <Image source={{ uri: item.uri }} style={styles.img} />
            ) : (
              <VideoThumb uri={item.uri} />
            )}
          </Pressable>
        )}
      />
      <Pressable onPress={onRefresh} style={[styles.fab, { backgroundColor: theme.colors.primary, ...theme.shadows?.soft }]}>
        <Ionicons name="refresh" size={22} color="#fff" />
      </Pressable>
      <MediaViewer visible={!!viewerItem} item={viewerItem} onRequestClose={() => setViewerItem(null)} />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  img: { width: '48%', aspectRatio: 1, margin: '1%' },
  fab: { position: 'absolute', right: 20, bottom: 90, width: 52, height: 52, borderRadius: 26, alignItems: 'center', justifyContent: 'center' },
});

function VideoThumb({ uri }) {
  const [thumb, setThumb] = React.useState(null);
  React.useEffect(() => {
    let mounted = true;
    (async () => {
      try {
        const res = await getVideoThumbnailAsync(uri, { time: 500 });
        if (mounted) setThumb(res.uri);
      } catch {}
    })();
    return () => { mounted = false; };
  }, [uri]);
  if (!thumb) return <View style={[styles.img, { backgroundColor: 'rgba(0,0,0,0.06)', alignItems: 'center', justifyContent: 'center' }]} />;
  return <Image source={{ uri: thumb }} style={styles.img} />;
}


