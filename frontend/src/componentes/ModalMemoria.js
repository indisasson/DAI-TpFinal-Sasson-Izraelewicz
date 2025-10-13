import React, { useState } from 'react';
import { Modal, View, Text, StyleSheet, Pressable, Alert } from 'react-native';
import { ImagePicker } from '../../../backend/funcionalidades/selectorMedios';
import { guardarMemoriaParaFecha } from '../almacenamiento/memorias';
import { programarRecordatorioDosMinutos } from '../../../backend/funcionalidades/notificaciones';
import { useTheme } from '../tema/ContextoTema';

// Modal que permite agregar foto o video como recuerdo para una fecha
export default function ModalMemoria({ visible, date, onRequestClose, onSaved, currentMemories }) {
  const { theme } = useTheme();
  const [isSaving, setIsSaving] = useState(false);

  // Agrega desde la galería
  async function agregarDesdeGaleria(tipo) {
    try {
      const permissionResult = await ImagePicker.requestMediaLibraryPermissionsAsync();
      if (permissionResult.status !== 'granted') {
        Alert.alert('Permiso requerido', 'Se necesita acceso a tu galería para continuar.');
        return;
      }
      const mediaTypes = tipo === 'image' ? ImagePicker.MediaTypeOptions.Images : ImagePicker.MediaTypeOptions.Videos;
      const res = await ImagePicker.launchImageLibraryAsync({ mediaTypes, allowsEditing: false, quality: 1 });
      if (res.canceled) return;
      await persistir(res.assets[0].uri, tipo);
    } catch (e) {
      Alert.alert('Error', 'No se pudo agregar el archivo');
    }
  }

  // Captura con la cámara
  async function capturarConCamara(tipo) {
    try {
      const permissionResult = await ImagePicker.requestCameraPermissionsAsync();
      if (permissionResult.status !== 'granted') {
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

  // Persiste la memoria y notifica a quien corresponda
  async function persistir(uri, tipo) {
    if (!date) return;
    setIsSaving(true);
    try {
      const actualizadaParaFecha = await guardarMemoriaParaFecha(date, { uri, type: tipo });
      onSaved(date, actualizadaParaFecha);
      programarRecordatorioDosMinutos().catch(() => {});
      onRequestClose();
    } finally {
      setIsSaving(false);
    }
  }

  return (
    <Modal visible={visible} transparent animationType="slide" onRequestClose={onRequestClose}>
      <Pressable style={styles.backdrop} onPress={onRequestClose}>
        <View style={[styles.sheet, { backgroundColor: theme.colors.card }]}>
          <Text style={[styles.title, { color: theme.colors.text }]}>Recuerdos {date}</Text>
          <Text style={[styles.subtitle, { color: theme.colors.muted }]}>{currentMemories?.length || 0} guardados</Text>
          <View style={styles.row}>
            <Pressable style={[styles.action, { backgroundColor: theme.colors.primary }]} onPress={() => agregarDesdeGaleria('image')} disabled={isSaving}>
              <Text style={styles.actionText}>Agregar Foto</Text>
            </Pressable>
            <Pressable style={[styles.action, { backgroundColor: theme.colors.primaryAlt }]} onPress={() => agregarDesdeGaleria('video')} disabled={isSaving}>
              <Text style={styles.actionText}>Agregar Video</Text>
            </Pressable>
          </View>
          <View style={styles.row}>
            <Pressable style={[styles.actionSecondary, { backgroundColor: theme.colors.primary }]} onPress={() => capturarConCamara('image')} disabled={isSaving}>
              <Text style={styles.actionSecondaryText}>Tomar Foto</Text>
            </Pressable>
            <Pressable style={[styles.actionSecondary, { backgroundColor: theme.colors.primaryAlt }]} onPress={() => capturarConCamara('video')} disabled={isSaving}>
              <Text style={styles.actionSecondaryText}>Grabar Video</Text>
            </Pressable>
          </View>
          <Pressable style={styles.close} onPress={onRequestClose}>
            <Text style={[styles.closeText, { color: theme.colors.text }]}>Cerrar</Text>
          </Pressable>
        </View>
      </Pressable>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: { flex: 1, backgroundColor: 'rgba(0,0,0,0.35)', alignItems: 'center', justifyContent: 'flex-end' },
  sheet: { backgroundColor: '#fff', borderTopLeftRadius: 16, borderTopRightRadius: 16, padding: 16, width: '100%' },
  title: { fontSize: 18, fontWeight: '700' },
  subtitle: { fontSize: 14, color: '#495057', marginTop: 2 },
  row: { flexDirection: 'row', gap: 12, marginTop: 16 },
  action: { flex: 1, paddingVertical: 12, borderRadius: 10, alignItems: 'center' },
  actionSecondary: { flex: 1, paddingVertical: 10, borderRadius: 10, alignItems: 'center' },
  actionText: { color: '#fff', fontWeight: '600' },
  actionSecondaryText: { color: '#fff', fontWeight: '600' },
  delete: { paddingHorizontal: 10, paddingVertical: 6, borderRadius: 8 },
  deleteText: { color: '#fff', fontWeight: '700' },
  close: { marginTop: 10, alignSelf: 'center', paddingVertical: 8, paddingHorizontal: 16 },
  closeText: { color: '#343a40' },
});


