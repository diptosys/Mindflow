import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useFonts } from 'expo-font';
import * as SplashScreen from 'expo-splash-screen';
import { Nunito_300Light } from '@expo-google-fonts/nunito/300Light';
import { Nunito_400Regular } from '@expo-google-fonts/nunito/400Regular';
import { Nunito_600SemiBold } from '@expo-google-fonts/nunito/600SemiBold';
import { Nunito_700Bold } from '@expo-google-fonts/nunito/700Bold';
import { DataProvider } from '../src/storage/DataProvider';
import { useColors, useIsDark } from '../src/theme/colors';
import { SoundsBootstrap } from '../src/features/sounds/SoundsBootstrap';
import { LogoFlash } from '../src/ui/LogoFlash';

// Keeps the launch screen up until the logo flash is ready to take over from it.
SplashScreen.preventAutoHideAsync();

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
      <LogoFlash onReady={() => SplashScreen.hide()} />
    </>
  );
}

export default function RootLayout() {
  const [loaded, error] = useFonts({ Nunito_300Light, Nunito_400Regular, Nunito_600SemiBold, Nunito_700Bold });
  // Fonts are bundled, so this wait is brief. If one fails, the system font is used.
  if (!loaded && !error) return null;
  return (
    <DataProvider>
      <AppStack />
    </DataProvider>
  );
}
