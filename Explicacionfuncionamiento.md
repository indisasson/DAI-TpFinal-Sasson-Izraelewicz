TP FINAL DAI - INDIANA S. Y SOL I.
a) Idea
Esta aplicación móvil es una herramienta personal para capturar y organizar recuerdos diarios, permitiéndote asociar fotos y videos a fechas específicas en un calendario interactivo; puedes tomar nuevas imágenes o videos con la cámara, seleccionar de tu galería existente, y visualizarlos en una vista de calendario con miniaturas o en una galería general, además de recibir notificaciones automáticas de recordatorios anuales para revivir esos momentos especiales, todo de manera offline y privada en tu dispositivo.

b) Estructura General de la Aplicación
- React Native + Expo: La app se ejecuta en dispositivos móviles (iOS/Android). Expo facilita el desarrollo y acceso a APIs nativas como cámara, galería y notificaciones.

- Navegación: Usa @react-navigation con un navegador de pestañas (tabs) en la parte inferior: Calendario, Cámara y Galería.


- Almacenamiento: Los datos se guardan localmente en el dispositivo usando AsyncStorage (un almacenamiento clave-valor persistente en React Native). No hay base de datos externa; todo es local.


- Dependencias (de package.json):
  . expo-image-picker: Para seleccionar o capturar fotos/videos desde la galería o cámara
  . expo-av y expo-video-thumbnails: Para reproducir videos y generar miniaturas (thumbnails) de ellos.
  . react-native-calendars: Para mostrar e interactuar con un calendario.
  . expo-notifications: Para programar y mostrar notificaciones de recordatorios.
  . react-native-safe-area-context, etc.: Para manejar la UI en diferentes dispositivos.

c) Arquitectura:
- Frontend: En frontend/, contiene la UI (páginas, componentes, navegación, temas).
- Backend: En backend/, agrupa funcionalidades reutilizables (calendario, notificaciones, selector de medios, video).
- Punto de Entrada: index.js inicia la app, pero el núcleo está en frontend/App.js, que configura el tema, notificaciones y navegación.
- La app no "obtiene" datos de internet; todo es local en el dispositivo. Los videos, fotos y calendario se manejan a través de APIs de Expo que acceden a la galería/cámara del dispositivo y generan la UI del calendario.

d) Funcionamiento 
- Inicio de la Aplicación (App.js)
  . Se ejecuta asegurarPermisosNotificaciones() (de notificaciones.js), que solicita permisos para mostrar notificaciones. Si no se otorgan, las notificaciones no funcionarán.
  . Se configura el ThemeProvider (de ContextoTema.js), que permite alternar entre modo claro y oscuro. El tema afecta colores, sombras y estilos en toda la app.
  . Se renderiza el Layout (un contenedor básico) y el NavegadorRaiz (la navegación principal).
  . Hay un botón flotante (BotonCambiarTema) para cambiar el tema.
  . Aquí no hay obtención de datos aún; solo configuración inicial.

- Navegación Principal (NavegadorRaiz.js)
  . Usa un NavigationContainer con un StackNavigator que contiene un TabNavigator (pestañas inferiores).
  . Pestañas:
    * Calendario: Página principal para ver fechas y recuerdos.
    * Cámara: Para capturar nuevos medios.
    * Galería: Para ver todos los recuerdos en una cuadrícula.

- Funcionalidad Especial:
  . Escucha notificaciones entrantes (Notifications.addNotificationResponseReceivedListener). Si una notificación incluye datos de un recuerdo (fecha y ID), navega automáticamente a la pestaña Calendario y abre ese recuerdo específico.
  . El tema (claro/oscuro) se aplica a la navegación usando DefaultTheme o DarkTheme.
  . La navegación no obtiene datos; sólo estructura la app.

- Cómo Obtiene y Maneja el Calendario (PaginaCalendario.js y calendario.js)

  . Componente Calendario:
    * Importa Calendar de react-native-calendars (exportado en calendario.js).
    * Muestra un calendario mensual con fechas marcadas (puntos azules en días con recuerdos).
    * Al tocar un día (función manejarPresionDia):
    * Verifica que la fecha no sea futura (sólo permite fechas pasadas o hoy).
    * Abre un ModalMemoria para agregar un recuerdo a esa fecha.
    * Debajo del calendario, hay una barra de "previews" que muestra miniaturas de los recuerdos del día seleccionado (usando FlatList).

- Obtención de Datos:
  . Al cargar la página, ejecuta cargarTodasLasMemorias() (de memorias.js), que lee de AsyncStorage un objeto JSON como { "2023-10-01": [{id, uri, type}, ...], ... }.
  . Las fechas con recuerdos se marcan en el calendario.
  . No "obtiene" el calendario de internet; es un componente UI que genera fechas basadas en la fecha actual del dispositivo.

- Interacción:
  . Si vienes de una notificación, se selecciona automáticamente la fecha y el recuerdo correspondiente.
  . Puedes refrescar la lista de recuerdos con un botón.
  . El calendario es generado localmente; los "datos" son los recuerdos almacenados.

- Cómo Obtiene y Maneja Fotos y Videos (Varios Archivos)

  . Captura/Selección de Medios:
    * Usa expo-image-picker (exportado en selectorMedios.js).
    * En ModalMemoria.js (modal que se abre desde el calendario) o PaginaCamara.js:
    * Desde Galería: ImagePicker.launchImageLibraryAsync() solicita permisos y abre la galería del dispositivo. Puedes seleccionar fotos o videos existentes.
    * Desde Cámara: ImagePicker.launchCameraAsync() solicita permisos y abre la cámara para tomar fotos o grabar videos (máx. 30 segundos).
    * Los medios se obtienen como URIs locales (e.g., file:///path/to/image.jpg o file:///path/to/video.mp4).

- Almacenamiento:
  . En memorias.js:
    * guardarMemoriaParaFecha(claveFecha, {uri, type}): Agrega el medio a la lista de la fecha en AsyncStorage. Genera un ID único (timestamp + random).
    * Los datos se almacenan como JSON: {uri: "file://...", type: "image" o "video"}.
    * No sube a la nube; todo queda en el dispositivo. Si borras la app, se pierden los datos.

- Visualización:
  . Fotos: Se muestran con <Image source={{uri: item.uri}} />.
  . Videos: Usa Video de expo-av (exportado en video.js) para reproducir. Para miniaturas (thumbnails), usa getVideoThumbnailAsync de expo-video-thumbnails, que genera una imagen estática del video (e.g., captura a los 500ms).
  . En VisorMedios.js: Modal para ver el medio a pantalla completa. Para videos, tiene controles nativos (play/pause).
  . Eliminación: En VisorMedios.js, botón para eliminar, que llama a eliminarMemoria() en memorias.js, removiendo del AsyncStorage.
  . Los medios se obtienen directamente del dispositivo (galería/cámara); no hay descarga de internet.

d) Funcionalidades Adicionales

- Notificaciones (notificaciones.js):
  . Al guardar un recuerdo, programa un recordatorio anual (mismo día del próximo año) o de prueba (2 minutos después).
  . Usa expo-notifications para programar y mostrar notificaciones push locales.
  . Incluye datos en la notificación (fecha y ID del recuerdo) para navegar al abrirla.

- Galería (PaginaGaleria.js):
  . Carga todos los recuerdos de AsyncStorage, los ordena por fecha descendente y los muestra en una FlatList de 2 columnas.
  . Cada "card" muestra la miniatura (foto o thumbnail de video) y la fecha.
  . Al tocar, abre VisorMedios para ver el medio completo.

- Tema: 
  . ContextoTema.js define colores y sombras. Se alterna con un botón flotante.

- Flujo Completo de Uso
  . Agregar un Recuerdo:
    * Ve a Calendario, toca una fecha.
    * En el modal, elige "Agregar Foto/Video" (galería) o "Tomar Foto/Grabar Vídeo" (cámara).
    * Selecciona/captura el medio → Se guarda en AsyncStorage bajo esa fecha → Se programa notificación.

  . Ver Recuerdos:
    * En Calendario: Toca fecha → Ver previews abajo.
    * En Galería: Ver todos en grid.
    * Toca cualquier miniatura → Abre el visor para ver/eliminar.

  . Notificaciones: Aparecen automáticamente según lo programado, llevando al recuerdo específico.

- Limitaciones y Cómo "Obtiene" los Datos
  . No hay internet: Todo es offline. Los medios vienen de la galería/cámara del dispositivo. El calendario es generado por la librería.
  . Permisos: Necesita acceso a cámara, galería y notificaciones; si no, algunas funciones fallan.
  . Almacenamiento: Limitado al dispositivo; no sincroniza con nube.
  . Errores: Si los permisos faltan, muestra alertas. Los videos se limitan a 30s.







