import React, { useRef } from 'react';
import { Modal, View, Image, StyleSheet, Pressable, Text } from 'react-native';
import { Video } from '../../../backend/funcionalidades/video';
import { useTheme } from '../tema/ContextoTema';

export default function MediaViewer({ visible, item, onRequestClose, onDelete }) {
  const { theme } = useTheme();
  const videoRef = useRef(null);
  return (
    <Modal visible={visible} transparent onRequestClose={onRequestClose} animationType="fade">
      <View style={[styles.backdrop, { backgroundColor: 'rgba(0,0,0,0.9)' }]}> 
        <Pressable style={styles.close} onPress={onRequestClose}><Text style={styles.closeText}>Cerrar</Text></Pressable>
        {item ? (
          <Pressable style={styles.trash} onPress={() => onDelete?.(item)}>
            <Text style={styles.closeText}>Eliminar</Text>
          </Pressable>
        ) : null}
        {item?.type === 'image' ? (
          <Image source={{ uri: item.uri }} style={styles.media} resizeMode="contain" />
        ) : item ? (
          <Video ref={videoRef} source={{ uri: item.uri }} style={styles.media} useNativeControls resizeMode="contain" shouldPlay={false} />
        ) : null}
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  media: { width: '100%', height: '80%' },
  close: { position: 'absolute', top: 40, right: 20, zIndex: 10, backgroundColor: 'rgba(255,255,255,0.15)', paddingHorizontal: 12, paddingVertical: 8, borderRadius: 8 },
  closeText: { color: '#fff', fontWeight: '700' },
  trash: { position: 'absolute', top: 40, left: 20, zIndex: 10, backgroundColor: 'rgba(255,0,0,0.35)', paddingHorizontal: 12, paddingVertical: 8, borderRadius: 8 },
});


