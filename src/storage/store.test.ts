import AsyncStorage from '@react-native-async-storage/async-storage';
import { loadData, saveData, STORAGE_KEY } from './store';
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
});
