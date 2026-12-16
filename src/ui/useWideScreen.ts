import { useWindowDimensions } from 'react-native';

export const WIDE_FROM = 900;

/** True on desktop-sized windows, where the sidebar and two columns are used. */
export function useWideScreen(): boolean {
  return useWindowDimensions().width >= WIDE_FROM;
}
