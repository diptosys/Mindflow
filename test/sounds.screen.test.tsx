import AsyncStorage from '@react-native-async-storage/async-storage';
import { fireEvent, renderRouter, screen } from 'expo-router/testing-library';
import { defaultData } from '../src/storage/defaults';
import { STORAGE_KEY } from '../src/storage/store';

describe('Sounds tab', () => {
  it('starts with nothing selected', async () => {
    await renderRouter('./app', { initialUrl: '/sounds' });
    expect(await screen.findByText('Nothing selected yet.')).toBeTruthy();
  });

  it('mixes up to 3 sounds and says when the mix is full', async () => {
    await renderRouter('./app', { initialUrl: '/sounds' });
    for (const title of ['Cool breeze', 'Birds chirping', 'Soft rain']) {
      await fireEvent.press(await screen.findByText(title));
    }
    expect(screen.getByText('Play')).toBeTruthy();
    expect(screen.queryByText(/You can play up to 3 sounds/)).toBeNull();

    await fireEvent.press(screen.getByText('Flowing stream'));
    expect(screen.getByText('You can play up to 3 sounds at once. Remove one to add another.')).toBeTruthy();

    await fireEvent.press(screen.getByText('Play'));
    expect(screen.getByText('Stop')).toBeTruthy();
  });

  it('ignores a saved sound that is no longer in the list', async () => {
    await (AsyncStorage as any).clear();
    await AsyncStorage.setItem(
      STORAGE_KEY,
      JSON.stringify({ ...defaultData(), lastMix: [{ soundId: 'gone', volume: 0.5 }] }),
    );
    await renderRouter('./app', { initialUrl: '/sounds' });
    expect(await screen.findByText('Nothing selected yet.')).toBeTruthy();
    expect(screen.queryByText('Play')).toBeNull();
  });
});
