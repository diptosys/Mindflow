import { useColorScheme } from 'react-native';
import { useAppData } from '../storage/DataProvider';

export interface Palette {
  background: string;
  card: string;
  text: string;
  muted: string;
  accent: string;
  accentText: string;
  accentSoft: string;
  border: string;
  danger: string;
  track: string;
  gradientTop: string;
  gradientBottom: string;
}

export const palettes: Record<'light' | 'dark', Palette> = {
  light: {
    background: '#F5F1E8',
    card: '#FFFDF8',
    text: '#24312C',
    muted: '#56655E',
    accent: '#356B5D',
    accentText: '#FFFFFF',
    accentSoft: '#DFEAE2',
    border: '#E3DCCD',
    danger: '#A93D2C',
    track: '#DFEAE2',
    gradientTop: '#E4EEE3',
    gradientBottom: '#F5F1E8',
  },
  dark: {
    background: '#101814',
    card: '#18231E',
    text: '#E7EFE9',
    muted: '#9DB0A6',
    accent: '#86C5AC',
    accentText: '#0C1712',
    accentSoft: '#213329',
    border: '#29372F',
    danger: '#E58A7A',
    track: '#213329',
    gradientTop: '#1A2C24',
    gradientBottom: '#101814',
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
