import type { ColorValue } from 'react-native';
import { Tabs } from 'expo-router';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { useColors } from '../../src/theme/colors';
import { SIDEBAR_WIDTH, fonts, space } from '../../src/theme/tokens';
import type { IconName } from '../../src/ui/components';
import { useWideScreen } from '../../src/ui/useWideScreen';

/** Tab icon. The tab bar passes our own palette colours, which are always plain strings. */
function tabIcon(name: IconName) {
  return function TabIcon({ color, size }: { color: ColorValue; size: number }) {
    return <MaterialCommunityIcons name={name} size={size} color={typeof color === 'string' ? color : undefined} />;
  };
}

export default function TabLayout() {
  const c = useColors();
  const wide = useWideScreen();
  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarPosition: wide ? 'left' : 'bottom',
        tabBarLabelPosition: wide ? 'beside-icon' : 'below-icon',
        tabBarActiveTintColor: c.accent,
        tabBarInactiveTintColor: c.muted,
        tabBarActiveBackgroundColor: wide ? c.accentSoft : undefined,
        tabBarLabelStyle: { fontFamily: fonts.semibold },
        tabBarStyle: [
          { backgroundColor: c.card, borderColor: c.border },
          // The tab bar sets its own 360px minimum on the left, so both are needed.
          wide && { width: SIDEBAR_WIDTH, minWidth: SIDEBAR_WIDTH, paddingTop: space.lg },
        ],
      }}
    >
      <Tabs.Screen name="index" options={{ title: 'Practice', tabBarIcon: tabIcon('leaf') }} />
      <Tabs.Screen name="sounds" options={{ title: 'Sounds', tabBarIcon: tabIcon('music-note') }} />
      <Tabs.Screen name="goals" options={{ title: 'Goals', tabBarIcon: tabIcon('flag-outline') }} />
      <Tabs.Screen name="tracker" options={{ title: 'Tracker', tabBarIcon: tabIcon('calendar-check') }} />
      <Tabs.Screen name="profile" options={{ title: 'Profile', tabBarIcon: tabIcon('account-circle-outline') }} />
    </Tabs>
  );
}
