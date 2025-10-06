import * as Notifications from 'expo-notifications';

// Solicita permisos de notificaciones si aún no se otorgaron
export async function asegurarPermisosNotificaciones() {
  const { status } = await Notifications.getPermissionsAsync();
  if (status !== 'granted') {
    await Notifications.requestPermissionsAsync();
  }
}

// Programa un recordatorio para el mismo día del año siguiente de una fecha dada (yyyy-mm-dd)
export async function programarRecordatorioAnual(claveFecha) {
  try {
    const [anio, mes, dia] = claveFecha.split('-').map((s) => parseInt(s, 10));
    const fechaProgramada = new Date(anio + 1, (mes - 1), dia, 9, 0, 0);
    const ahora = new Date();
    const disparo = fechaProgramada.getTime() < ahora.getTime() ? new Date(ahora.getFullYear(), ahora.getMonth(), ahora.getDate() + 1, 9) : fechaProgramada;
    await Notifications.scheduleNotificationAsync({
      content: { title: 'Tu recuerdo de hace un año', body: `Hace un año, en ${claveFecha}, guardaste un recuerdo.` },
      trigger: disparo,
    });
  } catch {}
}

// Programa un recordatorio en 2 minutos con datos opcionales de memoria
export async function programarRecordatorioDosMinutos(claveFecha, idMemoria) {
  try {
    const disparo = new Date(Date.now() + 2 * 60 * 1000);
    await Notifications.scheduleNotificationAsync({
      content: { title: 'Recuerdo de hace 2 minutos', body: 'Hace 2 minutos agregaste un recuerdo.', data: { dateKey: claveFecha, memoryId: idMemoria } },
      trigger: disparo,
    });
  } catch {}
}

Notifications.setNotificationHandler({
  handleNotification: async () => ({ shouldShowAlert: true, shouldPlaySound: false, shouldSetBadge: false }),
});

export { Notifications };


