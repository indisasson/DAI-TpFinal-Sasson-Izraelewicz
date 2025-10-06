import AsyncStorage from '@react-native-async-storage/async-storage';

const STORAGE_KEY = 'memories_by_date_v1';

// Carga el índice completo { [yyyy-mm-dd]: Memoria[] }
export async function cargarTodasLasMemorias() {
  try {
    const raw = await AsyncStorage.getItem(STORAGE_KEY);
    return raw ? JSON.parse(raw) : {};
  } catch {
    return {};
  }
}

// Devuelve las memorias de una fecha específica
export function obtenerMemoriasPorFecha(indice, claveFecha) {
  return indice[claveFecha] || [];
}

// Guarda una nueva memoria en la fecha dada y devuelve la lista actualizada
export async function guardarMemoriaParaFecha(claveFecha, memoria) {
  const actual = await cargarTodasLasMemorias();
  const lista = actual[claveFecha] || [];
  const nueva = { id: `${Date.now()}-${Math.random().toString(36).slice(2)}`, ...memoria };
  const siguienteLista = [nueva, ...lista];
  const siguiente = { ...actual, [claveFecha]: siguienteLista };
  await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(siguiente));
  return siguienteLista;
}

// Elimina una memoria por id en una fecha dada y devuelve la lista actualizada
export async function eliminarMemoria(claveFecha, idMemoria) {
  const actual = await cargarTodasLasMemorias();
  const lista = actual[claveFecha] || [];
  const siguienteLista = lista.filter((m) => m.id !== idMemoria);
  const siguiente = { ...actual, [claveFecha]: siguienteLista };
  await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(siguiente));
  return siguienteLista;
}


