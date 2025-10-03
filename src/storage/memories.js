import AsyncStorage from '@react-native-async-storage/async-storage';

const STORAGE_KEY = 'memories_by_date_v1';

// Load the entire index { [yyyy-mm-dd]: Memory[] }
export async function loadAllMemories() {
	try {
		const raw = await AsyncStorage.getItem(STORAGE_KEY);
		return raw ? JSON.parse(raw) : {};
	} catch {
		return {};
	}
}

export function getMemoriesByDate(index, dateKey) {
	return index[dateKey] || [];
}

export async function saveMemoryForDate(dateKey, memory) {
	const current = await loadAllMemories();
	const list = current[dateKey] || [];
	const newEntry = { id: `${Date.now()}-${Math.random().toString(36).slice(2)}`, ...memory };
	const nextList = [newEntry, ...list];
	const next = { ...current, [dateKey]: nextList };
	await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(next));
	return nextList;
}

export async function deleteMemory(dateKey, memoryId) {
	const current = await loadAllMemories();
	const list = current[dateKey] || [];
	const nextList = list.filter((m) => m.id !== memoryId);
	const next = { ...current, [dateKey]: nextList };
	await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(next));
	return nextList;
}


