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
    const todos = Object.entries(indice).flatMap(([dateKey, arr]) =>
      (arr || []).map((m) => ({ ...m, dateKey }))
    );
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
        contentContainerStyle={{ padding: 12 }}
        columnWrapperStyle={{ justifyContent: 'space-between', marginBottom: 12 }}
        refreshControl={<RefreshControl refreshing={refrescando} onRefresh={onRefresh} tintColor={theme.colors.primary} />}
        ListEmptyComponent={<Text style={{ textAlign: 'center', marginTop: 20, color: theme.colors.muted }}>Sin recuerdos aún</Text>}
        renderItem={({ item }) => (
          <Card item={item} onPress={() => setViewerItem(item)} />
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
  card: { width: '48%', borderRadius: 16, overflow: 'hidden' },
  mediaWrap: { width: '100%', aspectRatio: 1, overflow: 'hidden' },
  img: { width: '100%', height: '100%' },
  labelWrap: { paddingHorizontal: 10, paddingVertical: 8 },
  labelText: { fontSize: 12 },
  playOverlay: { position: 'absolute', right: 8, bottom: 8, backgroundColor: 'rgba(0,0,0,0.35)', borderRadius: 12, padding: 4 },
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
  if (!thumb) return <View style={[styles.img, { backgroundColor: 'rgba(0,0,0,0.06)' }]} />;
  return <Image source={{ uri: thumb }} style={styles.img} />;
}

function Card({ item, onPress }) {
  const { theme } = useTheme();
  const formatted = item.dateKey ? new Date(item.dateKey + 'T00:00:00').toLocaleDateString() : '';
  return (
    <Pressable onPress={onPress} style={[styles.card, { backgroundColor: theme.colors.card, ...(theme.shadows?.soft || {}) }]}>
      <View style={styles.mediaWrap}>
        {item.type === 'image' ? (
          <Image source={{ uri: item.uri }} style={styles.img} />
        ) : (
          <View style={{ flex: 1 }}>
            <VideoThumb uri={item.uri} />
            <View style={styles.playOverlay}>
              <Ionicons name="play" size={14} color="#fff" />
            </View>
          </View>
        )}
      </View>
      <View style={styles.labelWrap}>
        <Text style={[styles.labelText, { color: theme.colors.muted }]}>{formatted}</Text>
      </View>
    </Pressable>
  );
}


