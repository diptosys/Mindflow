import { useColorScheme } from 'react-native';
import { useAppData } from '../storage/DataProvider';

export interface Palette {
  background: string;
  card: string;
  text: string;
  muted: string;
  accent: string;
  accentText: string;
  border: string;
  danger: string;
  track: string;
}

export const palettes: Record<'light' | 'dark', Palette> = {
  light: {
    background: '#F7F5F0',
    card: '#FFFFFF',
    text: '#1F2A2E',
    muted: '#5F6B6E',
    accent: '#3E7C6F',
    accentText: '#FFFFFF',
    border: '#E2DED5',
    danger: '#B3412F',
    track: '#E6EFEC',
  },
  dark: {
    background: '#121816',
    card: '#1C2421',
    text: '#E8EEEC',
    muted: '#9AA8A4',
    accent: '#7FC2B1',
    accentText: '#0E1513',
    border: '#2C3632',
    danger: '#E0806F',
    track: '#24322E',
  },
};

export function useIsDark(): boolean {
  const scheme = useColorScheme();
  const choice = useAppData().data.settings.theme;
  return choice === 'system' ? scheme === 'dark' : choice === 'dark';
}

export function useColors(): Palette {
  return palettes[useIsDark() ? 'dark' : 'light'];
}
