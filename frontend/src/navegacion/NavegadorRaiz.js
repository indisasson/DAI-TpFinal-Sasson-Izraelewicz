import React, { useEffect, useRef } from 'react';
import { NavigationContainer, DefaultTheme, DarkTheme } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import PaginaCalendario from '../pages/PaginaCalendario';
import PaginaCamara from '../pages/PaginaCamara';
import PaginaGaleria from '../pages/PaginaGaleria';
import { useTheme } from '../tema/ContextoTema';
import { Notifications } from '../../../backend/funcionalidades/notificaciones';
import { Ionicons } from '@expo/vector-icons';

const Stack = createNativeStackNavigator();
const Tabs = createBottomTabNavigator();

function TabsPrincipal() {
  const { theme } = useTheme();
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
          height: 64,
          paddingBottom: 10,
          paddingTop: 10,
          backgroundColor: theme.mode === 'dark' ? '#171317' : theme.colors.card,
          borderTopWidth: 0,
          ...(theme.shadows?.soft || {}),
        },
        tabBarActiveTintColor: theme.colors.primary,
        tabBarInactiveTintColor: theme.mode === 'dark' ? '#8b8b8f' : '#b8b8c0',
        tabBarLabelStyle: { fontSize: 12, fontWeight: '600' },
      }}
    >
      <Tabs.Screen name="Calendario" component={PaginaCalendario} options={{ title: 'Calendario', tabBarIcon: ({ color, focused }) => (<Ionicons name={focused ? 'calendar' : 'calendar-outline'} color={color} size={24} />) }} />
      <Tabs.Screen name="Camara" component={PaginaCamara} options={{ title: 'Cámara', tabBarIcon: ({ color, focused }) => (<Ionicons name={focused ? 'camera' : 'camera-outline'} color={color} size={24} />) }} />
      <Tabs.Screen name="Galeria" component={PaginaGaleria} options={{ title: 'Galería', tabBarIcon: ({ color, focused }) => (<Ionicons name={focused ? 'images' : 'images-outline'} color={color} size={24} />) }} />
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


