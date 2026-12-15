import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { DataProvider } from '../src/storage/DataProvider';
import { useColors, useIsDark } from '../src/theme/colors';
import { SoundsBootstrap } from '../src/features/sounds/SoundsBootstrap';

function AppStack() {
  const c = useColors();
  const dark = useIsDark();
  return (
    <>
      <StatusBar style={dark ? 'light' : 'dark'} />
      <SoundsBootstrap />
      <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: c.background } }}>
        <Stack.Screen name="(tabs)" />
        <Stack.Screen name="session" options={{ gestureEnabled: false }} />
        <Stack.Screen name="goal-edit" options={{ presentation: 'modal' }} />
      </Stack>
    </>
  );
}

export default function RootLayout() {
  return (
    <DataProvider>
      <AppStack />
    </DataProvider>
  );
}
