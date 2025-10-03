# Recuerdos - Calendario con Fotos y Videos

App Expo/React Native que permite guardar fotos y videos asociados a días en un calendario. La app agenda una notificación para recordarte el "aniversario" un año después.

## Tecnologías
- React Native + Expo
- React Navigation (Stack)
- react-native-calendars
- expo-image-picker (galería) y (extensible a cámara)
- expo-notifications
- AsyncStorage

## Estructura
- `src/navigation/RootNavigator.js`: navegación Stack y pantalla principal.
- `src/screens/CalendarScreen.js`: calendario, selección de día, vista previa de recuerdos.
- `src/components/MemoryModal.js`: modal para agregar foto/video al día.
- `src/storage/memories.js`: persistencia simple por fecha con AsyncStorage.
- `src/notifications/notifications.js`: permisos y agendado de recordatorios a 1 año.

## Cómo usar
1. `npm install`
2. `npm run start` y abrir en Expo Go (Android/iOS).
3. Tocar un día del calendario para abrir el modal y agregar Foto o Video desde la galería.
4. Se marcarán los días con recuerdos y se programará una notificación un año después.

## Permisos
- La app pedirá permiso para notificaciones y acceso a la galería cuando sea necesario.

## Extensiones sugeridas
- Tema claro/oscuro con `ThemeContext` (toggle en código, autodetección del sistema).
- Visor a pantalla completa para imágenes y videos (controles nativos).
- Restricción: no se permiten recuerdos en fechas futuras.
- Borrado de recuerdos desde el modal del día.

## Comentarios en el código
Las funciones clave incluyen comentarios breves explicando su responsabilidad para facilitar la defensa oral y comprensión global.


