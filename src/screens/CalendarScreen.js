import React, { useEffect, useMemo, useState } from 'react';
import { View, StyleSheet, Pressable, Image, FlatList, Text } from 'react-native';
import { Calendar } from 'react-native-calendars';
import MemoryModal from '../components/MemoryModal';
import MediaViewer from '../components/MediaViewer';
import { deleteMemory } from '../storage/memories';
import { loadAllMemories, getMemoriesByDate } from '../storage/memories';
import { scheduleYearLaterReminder } from '../notifications/notifications';
import { useTheme } from '../theme/ThemeContext';

// Screen: monthly calendar where each day can store photos/videos as a memory
export default function CalendarScreen({ route }) {
	const { theme, toggle } = useTheme();
	const [selectedDate, setSelectedDate] = useState(null);
	const [isModalVisible, setIsModalVisible] = useState(false);
	const [viewerItem, setViewerItem] = useState(null);
	const [memoriesIndex, setMemoriesIndex] = useState({});

	useEffect(() => {
		(async () => {
			const all = await loadAllMemories();
			setMemoriesIndex(all);
		})();
	}, []);

	// If opened from notification, open the viewer for that memory
	useEffect(() => {
		const params = route?.params;
		if (params?.openMemory) {
			const { dateKey, memoryId } = params.openMemory;
			const list = getMemoriesByDate(memoriesIndex, dateKey);
			const found = list.find((m) => m.id === memoryId);
			if (found) {
				setSelectedDate(dateKey);
				setViewerItem(found);
			}
		}
	}, [route, memoriesIndex]);

	const markedDates = useMemo(() => {
		const marks = {};
		Object.keys(memoriesIndex).forEach((dateKey) => {
			if (memoriesIndex[dateKey] && memoriesIndex[dateKey].length > 0) {
				marks[dateKey] = { marked: true, dotColor: '#ff6b6b' };
			}
		});
		if (selectedDate) {
			marks[selectedDate] = { ...(marks[selectedDate] || {}), selected: true, selectedColor: '#4dabf7' };
		}
		return marks;
	}, [memoriesIndex, selectedDate]);

	function handleDayPress(day) {
		// Restrict adding on future dates
		const today = new Date();
		const picked = new Date(day.dateString + 'T00:00:00');
		if (picked.getTime() > new Date(today.getFullYear(), today.getMonth(), today.getDate()).getTime()) {
			return; // ignore taps on future days
		}
		setSelectedDate(day.dateString);
		setIsModalVisible(true);
	}

	function handleMemorySaved(dateKey, newMemoriesForDate) {
		setMemoriesIndex((prev) => ({ ...prev, [dateKey]: newMemoriesForDate }));
		// Schedule a yearly reminder for the date of this new memory
		scheduleYearLaterReminder(dateKey).catch(() => {});
	}

	const memoriesForSelected = selectedDate ? getMemoriesByDate(memoriesIndex, selectedDate) : [];

	return (
		<View style={[styles.container, { backgroundColor: theme.colors.background }]}> 
			<Calendar
				onDayPress={handleDayPress}
				markedDates={markedDates}
				enableSwipeMonths
				theme={{
					// Ensure full dark background in dark mode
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
			<View style={[styles.previewBar, { backgroundColor: theme.colors.card, borderTopWidth: 1, borderTopColor: theme.colors.border }] }>
				<View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 12 }}>
					<Text style={[styles.previewTitle, { color: theme.colors.text }]}>Recuerdos del día</Text>
					
				</View>
				<FlatList
					horizontal
					data={memoriesForSelected}
					keyExtractor={(item) => item.id}
					contentContainerStyle={styles.previewList}
					ListEmptyComponent={<Text style={[styles.emptyText, { color: theme.colors.muted }]}>No hay recuerdos aún</Text>}
					renderItem={({ item }) => (
						<Pressable style={[styles.thumb, { backgroundColor: theme.colors.card }]} onLongPress={() => setViewerItem({ ...item, askDelete: true })} onPress={() => setViewerItem(item)}>
							{item.type === 'image' ? (
								<Image source={{ uri: item.uri }} style={styles.thumbImage} />
							) : (
								<View style={[styles.videoBadge, { backgroundColor: theme.colors.primary }]}>
									<Text style={styles.videoText}>Video</Text>
								</View>
							)}
						</Pressable>
					)}
				/>
			</View>
			<MemoryModal
				visible={isModalVisible}
				date={selectedDate}
				onRequestClose={() => setIsModalVisible(false)}
				onSaved={handleMemorySaved}
				currentMemories={memoriesForSelected}
			/>
			<MediaViewer
				visible={!!viewerItem}
				item={viewerItem}
				onRequestClose={() => setViewerItem(null)}
				onDelete={async (item) => {
					if (!selectedDate) return;
					const updated = await deleteMemory(selectedDate, item.id);
					setMemoriesIndex((prev) => ({ ...prev, [selectedDate]: updated }));
					setViewerItem(null);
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
	videoBadge: { paddingHorizontal: 8, paddingVertical: 4, backgroundColor: '#343a40', borderRadius: 6 },
	videoText: { color: '#fff', fontSize: 12 },
	emptyText: { color: '#868e96', fontSize: 14, paddingHorizontal: 12 },
});


