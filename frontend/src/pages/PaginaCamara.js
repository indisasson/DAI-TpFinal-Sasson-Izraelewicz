import React, { useState } from 'react';
import { View, Text, StyleSheet, Pressable, Alert } from 'react-native';
import { useTheme } from '../tema/ContextoTema';
import { ImagePicker } from '../../../backend/funcionalidades/selectorMedios';
import { Calendar } from '../../../backend/funcionalidades/calendario';
import { guardarMemoriaParaFecha } from '../almacenamiento/memorias';

export default function PaginaCamara() {
  const { theme } = useTheme();
  const [fecha, setFecha] = useState(new Date());
  const [mostrarCalendario, setMostrarCalendario] = useState(false);
  const [guardando, setGuardando] = useState(false);

  async function capturar(tipo) {
    try {
      const permisoCamara = await ImagePicker.requestCameraPermissionsAsync();
      if (permisoCamara.status !== 'granted') {
        Alert.alert('Permiso requerido', 'Se necesita acceso a tu cámara para continuar.');
        return;
      }
      const mediaTypes = tipo === 'image' ? ImagePicker.MediaTypeOptions.Images : ImagePicker.MediaTypeOptions.Videos;
      const res = await ImagePicker.launchCameraAsync({ mediaTypes, allowsEditing: false, quality: 1, videoMaxDuration: 30 });
      if (res.canceled) return;
      await persistir(res.assets[0].uri, tipo);
    } catch (e) {
      Alert.alert('Error', 'No se pudo capturar con la cámara');
    }
  }

  async function persistir(uri, tipo) {
    const clave = fecha.toISOString().slice(0, 10);
    setGuardando(true);
    try {
      await guardarMemoriaParaFecha(clave, { uri, type: tipo });
      Alert.alert('Guardado', `Tu ${tipo === 'image' ? 'foto' : 'video'} se guardó en ${clave}`);
    } finally {
      setGuardando(false);
    }
  }

  React.useEffect(() => {
    // Abrir cámara automáticamente al entrar
    capturar('image').catch(() => {});
  }, []);

  return (
    <View style={[styles.container, { backgroundColor: theme.colors.background }]}>
      <Text style={[styles.title, { color: theme.colors.text }]}>Cámara</Text>
      <Pressable style={[styles.btn, { backgroundColor: theme.colors.primary }]} onPress={() => capturar('image')} disabled={guardando}><Text style={styles.btnText}>Tomar Foto</Text></Pressable>
      <Pressable style={[styles.btn, { backgroundColor: theme.colors.primaryAlt }]} onPress={() => capturar('video')} disabled={guardando}><Text style={styles.btnText}>Grabar Video</Text></Pressable>
      <Pressable style={[styles.pickerBtn, { backgroundColor: theme.colors.surface }]} onPress={() => setMostrarCalendario((v) => !v)}><Text style={{ color: theme.colors.text }}>Elegir fecha destino: {fecha.toISOString().slice(0,10)}</Text></Pressable>
      {mostrarCalendario && (
        <Calendar
          onDayPress={(day) => { setFecha(new Date(day.dateString + 'T00:00:00')); setMostrarCalendario(false); }}
          markedDates={{ [fecha.toISOString().slice(0,10)]: { selected: true } }}
          style={{ alignSelf: 'stretch', marginTop: 12, marginHorizontal: 12 }}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: 16 },
  title: { fontSize: 20, fontWeight: '700', marginBottom: 12 },
  btn: { paddingVertical: 12, paddingHorizontal: 16, borderRadius: 10, marginTop: 10 },
  btnText: { color: '#fff', fontWeight: '700' },
  pickerBtn: { marginTop: 16, padding: 10, borderRadius: 8 },
});


