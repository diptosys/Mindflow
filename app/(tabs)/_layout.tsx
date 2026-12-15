import type { ComponentProps } from 'react';
import type { ColorValue } from 'react-native';
import { Tabs } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { useColors } from '../../src/theme/colors';

type IconName = ComponentProps<typeof Ionicons>['name'];

/** Tab icon. The tab bar passes our own palette colours, which are always plain strings. */
function tabIcon(name: IconName) {
  return ({ color, size }: { color: ColorValue; size: number }) => (
    <Ionicons name={name} size={size} color={typeof color === 'string' ? color : undefined} />
  );
}

export default function TabLayout() {
  const c = useColors();
  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: c.accent,
        tabBarInactiveTintColor: c.muted,
        tabBarStyle: { backgroundColor: c.card, borderTopColor: c.border },
      }}
    >
      <Tabs.Screen name="index" options={{ title: 'Practice', tabBarIcon: tabIcon('leaf-outline') }} />
      <Tabs.Screen name="sounds" options={{ title: 'Sounds', tabBarIcon: tabIcon('musical-notes-outline') }} />
      <Tabs.Screen name="goals" options={{ title: 'Goals', tabBarIcon: tabIcon('flag-outline') }} />
      <Tabs.Screen name="profile" options={{ title: 'Profile', tabBarIcon: tabIcon('person-circle-outline') }} />
    </Tabs>
  );
}
