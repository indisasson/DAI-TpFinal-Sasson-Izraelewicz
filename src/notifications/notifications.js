import * as Notifications from 'expo-notifications';

// Ask permission on app startup
export async function ensureNotificationPermissions() {
	const { status } = await Notifications.getPermissionsAsync();
	if (status !== 'granted') {
		await Notifications.requestPermissionsAsync();
	}
}

// Schedule a reminder roughly one year after the given yyyy-mm-dd date
export async function scheduleYearLaterReminder(dateKey) {
	try {
		const [year, month, day] = dateKey.split('-').map((s) => parseInt(s, 10));
		const scheduleDate = new Date(year + 1, (month - 1), day, 9, 0, 0);
		// If the computed date is in the past, nudge to tomorrow 9am
		const now = new Date();
		const fireAt = scheduleDate.getTime() < now.getTime() ? new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1, 9) : scheduleDate;
		await Notifications.scheduleNotificationAsync({
			content: {
				title: 'Tu recuerdo de hace un año',
				body: `Hace un año, en ${dateKey}, guardaste un recuerdo.`,
			},
			trigger: fireAt,
		});
	} catch {
		// best-effort scheduling; ignore
	}
}

// Schedule a reminder 2 minutes from now with a fixed message
export async function scheduleTwoMinuteReminder(dateKey, memoryId) {
	try {
		const fireAt = new Date(Date.now() + 2 * 60 * 1000);
		await Notifications.scheduleNotificationAsync({
			content: {
				title: 'Recuerdo de hace 2 minutos',
				body: 'Hace 2 minutos agregaste un recuerdo.',
				data: { dateKey, memoryId },
			},
			trigger: fireAt,
		});
	} catch {
		// ignore
	}
}

// Configure notification handler (foreground behavior)
Notifications.setNotificationHandler({
	handleNotification: async () => ({
		shouldShowAlert: true,
		shouldPlaySound: false,
		shouldSetBadge: false,
	}),
});


