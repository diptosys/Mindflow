import AsyncStorage from '@react-native-async-storage/async-storage';
import { Pressable, Text } from 'react-native';
import { act, fireEvent, render, screen } from '@testing-library/react-native';
import { DataProvider, useAppData } from './DataProvider';
import { STORAGE_KEY, UNREADABLE_KEY } from './store';
import type { AppData } from './types';

jest.mock('../ui/dialog', () => ({ notify: jest.fn(), confirm: jest.fn() }));

function RenameButton() {
  const { data, update } = useAppData();
  return (
    <Pressable onPress={() => update((d) => ({ ...d, profile: { ...d.profile, name: 'Changed' } }))}>
      <Text>Rename {data.profile.name}</Text>
    </Pressable>
  );
}

describe('DataProvider', () => {
  it('leaves unreadable saved data alone until the first change, with a copy kept aside', async () => {
    await AsyncStorage.setItem(STORAGE_KEY, '{bad');
    await render(
      <DataProvider>
        <RenameButton />
      </DataProvider>,
    );
    expect(await screen.findByText('Rename')).toBeTruthy();
    await act(async () => {});
    expect(await AsyncStorage.getItem(STORAGE_KEY)).toBe('{bad');
    expect(await AsyncStorage.getItem(UNREADABLE_KEY)).toBe('{bad');

    await fireEvent.press(screen.getByText('Rename'));
    await act(async () => {});
    const saved = JSON.parse((await AsyncStorage.getItem(STORAGE_KEY)) as string) as AppData;
    expect(saved.profile.name).toBe('Changed');
    expect(await AsyncStorage.getItem(UNREADABLE_KEY)).toBe('{bad');
  });
});
