import React, { useEffect, useRef } from 'react';
import ThemeToggleButton from '../components/ThemeToggleButton';
import { NavigationContainer, DefaultTheme, DarkTheme } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import CalendarScreen from '../screens/CalendarScreen';
import { useTheme } from '../theme/ThemeContext';
import * as Notifications from 'expo-notifications';

const Stack = createNativeStackNavigator();

export default function RootNavigator() {
	const { theme } = useTheme();
	const navRef = useRef(null);

	useEffect(() => {
		const sub = Notifications.addNotificationResponseReceivedListener((response) => {
			const data = response.notification.request.content.data || {};
			const { dateKey, memoryId } = data;
			if (dateKey && memoryId && navRef.current) {
				// Navigate to Calendar and rely on screen to open viewer for that memory via params
				navRef.current.navigate('Calendar', { openMemory: { dateKey, memoryId } });
			}
		});
		return () => sub.remove();
	}, []);

	return (
		<NavigationContainer ref={navRef} theme={theme.mode === 'dark' ? DarkTheme : DefaultTheme}>
			<Stack.Navigator>
				<Stack.Screen name="Calendar" component={CalendarScreen} options={{ title: 'Recuerdos', headerRight: () => <ThemeToggleButton /> }} />
			</Stack.Navigator>
		</NavigationContainer>
	);
}


