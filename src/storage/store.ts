import AsyncStorage from '@react-native-async-storage/async-storage';
import type { AppData } from './types';
import { defaultData } from './defaults';
import { isAppData } from './validate';

export const STORAGE_KEY = 'mindfulness:data:v1';

export interface LoadResult {
  data: AppData;
  /** True when saved data existed but could not be read, so defaults were used instead. */
  recovered: boolean;
}

export async function loadData(): Promise<LoadResult> {
  let raw: string | null;
  try {
    raw = await AsyncStorage.getItem(STORAGE_KEY);
  } catch {
    return { data: defaultData(), recovered: true };
  }
  if (raw === null) return { data: defaultData(), recovered: false };
  try {
    const parsed: unknown = JSON.parse(raw);
    if (isAppData(parsed)) return { data: parsed, recovered: false };
  } catch {
    // fall through to recovery
  }
  return { data: defaultData(), recovered: true };
}

export async function saveData(data: AppData): Promise<void> {
  await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(data));
}
