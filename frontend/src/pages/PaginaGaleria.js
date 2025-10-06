import React, { useEffect, useState, useCallback } from 'react';
import { View, FlatList, Image, Text, StyleSheet, RefreshControl } from 'react-native';
import { cargarTodasLasMemorias } from '../almacenamiento/memorias';

export default function PaginaGaleria() {
  const [items, setItems] = useState([]);

  const cargar = useCallback(async () => {
    const indice = await cargarTodasLasMemorias();
    const todos = Object.values(indice).flat();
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
    <View style={styles.container}>
      <FlatList
        numColumns={3}
        data={items}
        keyExtractor={(i) => i.id}
        contentContainerStyle={{ padding: 8 }}
        refreshControl={<RefreshControl refreshing={refrescando} onRefresh={onRefresh} />}
        ListEmptyComponent={<Text style={{ textAlign: 'center', marginTop: 20 }}>Sin imágenes aún</Text>}
        renderItem={({ item }) => (
          <Image source={{ uri: item.uri }} style={styles.img} />
        )}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  img: { width: '31%', aspectRatio: 1, margin: '1%' },
});


