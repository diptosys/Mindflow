import AsyncStorage from '@react-native-async-storage/async-storage';
import { loadData, saveData, STORAGE_KEY, UNREADABLE_KEY } from './store';
import { defaultData } from './defaults';

beforeEach(async () => {
  await (AsyncStorage as any).clear();
});

describe('store', () => {
  it('returns defaults when nothing is saved', async () => {
    const result = await loadData();
    expect(result).toEqual({ data: defaultData(), recovered: false });
  });

  it('loads what was saved', async () => {
    const data = defaultData();
    data.profile.name = 'Dipto';
    await saveData(data);
    const result = await loadData();
    expect(result.recovered).toBe(false);
    expect(result.data.profile.name).toBe('Dipto');
  });

  it('recovers with defaults when saved data is not JSON', async () => {
    await AsyncStorage.setItem(STORAGE_KEY, '{not json');
    const result = await loadData();
    expect(result).toEqual({ data: defaultData(), recovered: true });
  });

  it('recovers with defaults when saved data has the wrong shape', async () => {
    await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify({ hello: 'world' }));
    const result = await loadData();
    expect(result.recovered).toBe(true);
  });

  it('keeps a copy of unreadable saved data under a second key', async () => {
    await AsyncStorage.setItem(STORAGE_KEY, '{not json');
    await loadData();
    expect(await AsyncStorage.getItem(UNREADABLE_KEY)).toBe('{not json');
  });

  it('keeps a copy of saved data with the wrong shape under a second key', async () => {
    const raw = JSON.stringify({ hello: 'world' });
    await AsyncStorage.setItem(STORAGE_KEY, raw);
    await loadData();
    expect(await AsyncStorage.getItem(UNREADABLE_KEY)).toBe(raw);
  });
});
