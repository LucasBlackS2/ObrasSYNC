import { Ionicons } from '@expo/vector-icons';
import { Tabs } from 'expo-router';
import React from 'react';
import { cores } from '../../ui/theme';

type IconName = React.ComponentProps<typeof Ionicons>['name'];

function icone(nome: IconName) {
  return function TabIcone({ color, size }: { color: string; size: number }) {
    return <Ionicons name={nome} size={size} color={color} />;
  };
}

export default function TabLayout() {
  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: cores.primaria,
        tabBarInactiveTintColor: '#9AA3AF',
        tabBarStyle: { borderTopColor: cores.borda, height: 62, paddingBottom: 8, paddingTop: 6 },
        tabBarLabelStyle: { fontSize: 12, fontWeight: '600' },
      }}
    >
      <Tabs.Screen name="ArquitetoHome" options={{ title: 'Painel', tabBarIcon: icone('grid-outline') }} />
      <Tabs.Screen name="Mural" options={{ title: 'Mural', tabBarIcon: icone('chatbubbles-outline') }} />
      <Tabs.Screen name="Material" options={{ title: 'Materiais', tabBarIcon: icone('cube-outline') }} />
      <Tabs.Screen name="Cronograma" options={{ title: 'Cronograma', tabBarIcon: icone('calendar-outline') }} />
    </Tabs>
  );
}
