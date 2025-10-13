import React, { useEffect, useMemo, useState } from 'react';
import { View, StyleSheet, Pressable, Image, FlatList, Text } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Calendar } from '../../../backend/funcionalidades/calendario';
import ModalMemoria from '../componentes/ModalMemoria';
import VisorMedios from '../componentes/VisorMedios';
import { eliminarMemoria } from '../almacenamiento/memorias';
import { cargarTodasLasMemorias, obtenerMemoriasPorFecha } from '../almacenamiento/memorias';
import { programarRecordatorioAnual } from '../../../backend/funcionalidades/notificaciones';
import { useTheme } from '../tema/ContextoTema';
import { getVideoThumbnailAsync } from '../../../backend/funcionalidades/video';

export default function PaginaCalendario({ route }) {
  const { theme, toggle } = useTheme();
  const [fechaSeleccionada, setFechaSeleccionada] = useState(null);
  const [modalVisible, setModalVisible] = useState(false);
  const [itemEnVisor, setItemEnVisor] = useState(null);
  const [indiceMemorias, setIndiceMemorias] = useState({});

  useEffect(() => {
    (async () => {
      const todas = await cargarTodasLasMemorias();
      setIndiceMemorias(todas);
    })();
  }, []);

  async function refrescar() {
    const todas = await cargarTodasLasMemorias();
    setIndiceMemorias(todas);
  }

  useEffect(() => {
    const params = route?.params;
    if (params?.openMemory) {
      const { dateKey, memoryId } = params.openMemory;
      const lista = obtenerMemoriasPorFecha(indiceMemorias, dateKey);
      const encontrada = lista.find((m) => m.id === memoryId);
      if (encontrada) {
        setFechaSeleccionada(dateKey);
        setItemEnVisor(encontrada);
      }
    }
  }, [route, indiceMemorias]);

  const fechasMarcadas = useMemo(() => {
    const marcas = {};
    Object.keys(indiceMemorias).forEach((clave) => {
      if (indiceMemorias[clave] && indiceMemorias[clave].length > 0) {
        marcas[clave] = { marked: true, dotColor: theme.colors.primary };
      }
    });
    if (fechaSeleccionada) {
      marcas[fechaSeleccionada] = { ...(marcas[fechaSeleccionada] || {}), selected: true, selectedColor: theme.colors.primary };
    }
    return marcas;
  }, [indiceMemorias, fechaSeleccionada]);

  // Cuando el usuario toca un día del calendario
  function manejarPresionDia(day) {
    const today = new Date();
    const picked = new Date(day.dateString + 'T00:00:00');
    if (picked.getTime() > new Date(today.getFullYear(), today.getMonth(), today.getDate()).getTime()) {
      return;
    }
    setFechaSeleccionada(day.dateString);
    setModalVisible(true);
  }

  // Al guardar una memoria, actualiza el índice y programa recordatorio anual
  function manejarMemoriaGuardada(claveFecha, nuevasMemoriasParaFecha) {
    setIndiceMemorias((prev) => ({ ...prev, [claveFecha]: nuevasMemoriasParaFecha }));
    programarRecordatorioAnual(claveFecha).catch(() => {});
  }

  const memoriasDeSeleccionada = fechaSeleccionada ? obtenerMemoriasPorFecha(indiceMemorias, fechaSeleccionada) : [];

  return (
    <View style={[styles.container, { backgroundColor: theme.colors.background }]}> 
      <Calendar
        onDayPress={manejarPresionDia}
        markedDates={fechasMarcadas}
        enableSwipeMonths
        theme={{
          backgroundColor: theme.colors.card,
          calendarBackground: theme.colors.card,
          textSectionTitleColor: theme.colors.muted,
          monthTextColor: theme.colors.text,
          dayTextColor: theme.colors.text,
          textDisabledColor: theme.colors.muted,
          selectedDayBackgroundColor: theme.colors.primary,
          selectedDayTextColor: '#ffffff',
          todayTextColor: theme.colors.primary,
          todayBackgroundColor: 'transparent',
          arrowColor: theme.colors.text,
        }}
        style={{ borderRadius: 12, margin: 12, overflow: 'hidden', borderWidth: 1, borderColor: theme.colors.border, backgroundColor: theme.colors.card }}
      />
      <View style={[styles.previewBar, { backgroundColor: theme.colors.card, borderTopWidth: 1, borderTopColor: theme.colors.border } ]}>
        <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 12 }}>
          <Text style={[styles.previewTitle, { color: theme.colors.text }]}>Recuerdos del día</Text>
          <Pressable onPress={refrescar} style={[styles.refreshBtn, { backgroundColor: theme.colors.primary }]}>
            <Ionicons name="refresh" size={18} color="#fff" />
          </Pressable>
        </View>
        <FlatList
          horizontal
          data={memoriasDeSeleccionada}
          keyExtractor={(item) => item.id}
          contentContainerStyle={styles.previewList}
          ListEmptyComponent={<Text style={[styles.emptyText, { color: theme.colors.muted }]}>No hay recuerdos aún</Text>}
          renderItem={({ item }) => (
            <Pressable style={[styles.thumb, { backgroundColor: theme.colors.card }]} onLongPress={() => setItemEnVisor({ ...item, askDelete: true })} onPress={() => setItemEnVisor(item)}>
              {item.type === 'image' ? (
                <Image source={{ uri: item.uri }} style={styles.thumbImage} />
              ) : (
                <VideoThumb uri={item.uri} />
              )}
            </Pressable>
          )}
        />
      </View>
      <ModalMemoria
        visible={modalVisible}
        date={fechaSeleccionada}
        onRequestClose={() => setModalVisible(false)}
        onSaved={manejarMemoriaGuardada}
        currentMemories={memoriasDeSeleccionada}
      />
      <VisorMedios
        visible={!!itemEnVisor}
        item={itemEnVisor}
        onRequestClose={() => setItemEnVisor(null)}
        onDelete={async (item) => {
          if (!fechaSeleccionada) return;
          const actualizada = await eliminarMemoria(fechaSeleccionada, item.id);
          setIndiceMemorias((prev) => ({ ...prev, [fechaSeleccionada]: actualizada }));
          setItemEnVisor(null);
        }}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#fff' },
  previewBar: { paddingVertical: 8 },
  previewTitle: { fontSize: 16, fontWeight: '600', paddingHorizontal: 12, marginBottom: 6 },
  previewList: { paddingHorizontal: 12 },
  thumb: {
    width: 64,
    height: 64,
    borderRadius: 8,
    backgroundColor: '#f1f3f5',
    marginRight: 10,
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
  },
  thumbImage: { width: '100%', height: '100%' },
  videoBadge: { paddingHorizontal: 8, paddingVertical: 4, borderRadius: 6 },
  videoText: { color: '#fff', fontSize: 12 },
  emptyText: { color: '#868e96', fontSize: 14, paddingHorizontal: 12 },
  refreshBtn: { paddingHorizontal: 10, paddingVertical: 6, borderRadius: 20 },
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
  if (!thumb) return <View style={{ width: '100%', height: '100%', backgroundColor: 'rgba(0,0,0,0.06)' }} />;
  return <Image source={{ uri: thumb }} style={styles.thumbImage} />;
}


