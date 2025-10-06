import React, { useEffect, useRef } from 'react';
import { NavigationContainer, DefaultTheme, DarkTheme } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import PaginaCalendario from '../pages/PaginaCalendario';
import PaginaCamara from '../pages/PaginaCamara';
import PaginaGaleria from '../pages/PaginaGaleria';
import { useTheme } from '../tema/ContextoTema';
import { Notifications } from '../../../backend/funcionalidades/notificaciones';
import { MaterialCommunityIcons } from '@expo/vector-icons';

const Stack = createNativeStackNavigator();
const Tabs = createBottomTabNavigator();

function TabsPrincipal() {
  return (
    <Tabs.Navigator
      screenOptions={{
        headerShown: false,
        tabBarShowLabel: true,
        tabBarStyle: {
          position: 'absolute',
          bottom: 16,
          left: 16,
          right: 16,
          borderRadius: 24,
          height: 60,
          paddingBottom: 8,
          paddingTop: 8,
          backgroundColor: '#111827',
          borderTopWidth: 0,
          elevation: 6,
          shadowColor: '#000',
          shadowOpacity: 0.15,
          shadowOffset: { width: 0, height: 4 },
          shadowRadius: 12,
        },
        tabBarActiveTintColor: '#fff',
        tabBarInactiveTintColor: '#9ca3af',
      }}
    >
      <Tabs.Screen name="Calendario" component={PaginaCalendario} options={{ title: 'Calendario', tabBarIcon: ({ color }) => (<MaterialCommunityIcons name="calendar-month" color={color} size={24} />) }} />
      <Tabs.Screen name="Camara" component={PaginaCamara} options={{ title: 'Cámara', tabBarIcon: ({ color }) => (<MaterialCommunityIcons name="camera" color={color} size={24} />) }} />
      <Tabs.Screen name="Galeria" component={PaginaGaleria} options={{ title: 'Galería', tabBarIcon: ({ color }) => (<MaterialCommunityIcons name="image-multiple" color={color} size={24} />) }} />
    </Tabs.Navigator>
  );
}

export default function NavegadorRaiz() {
  const { theme } = useTheme();
  const navRef = useRef(null);

  useEffect(() => {
    const sub = Notifications.addNotificationResponseReceivedListener((response) => {
      const data = response.notification.request.content.data || {};
      const { dateKey, memoryId } = data;
      if (dateKey && memoryId && navRef.current) {
        // Navegar a la pestaña Calendario y pasar params
        navRef.current.navigate('Principal', {
          screen: 'Calendario',
          params: { openMemory: { dateKey, memoryId } },
        });
      }
    });
    return () => sub.remove();
  }, []);

  return (
    <NavigationContainer ref={navRef} theme={theme.mode === 'dark' ? DarkTheme : DefaultTheme}>
      <Stack.Navigator>
        <Stack.Screen name="Principal" component={TabsPrincipal} options={{ title: 'Recuerdos' }} />
      </Stack.Navigator>
    </NavigationContainer>
  );
}


