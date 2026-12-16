import AsyncStorage from '@react-native-async-storage/async-storage';
import { fireEvent, renderRouter, screen } from 'expo-router/testing-library';
import { defaultData } from '../src/storage/defaults';
import { STORAGE_KEY } from '../src/storage/store';

/** A session at 9 in the morning, `ago` days before today. */
function session(ago: number) {
  const d = new Date();
  return {
    id: `s${ago}`,
    startedAt: new Date(d.getFullYear(), d.getMonth(), d.getDate() - ago, 9).toISOString(),
    plannedMinutes: 10,
    actualMinutes: 10,
    completed: true,
  };
}

async function open(ago: number[]) {
  await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify({ ...defaultData(), sessions: ago.map(session) }));
  await renderRouter('./app', { initialUrl: '/tracker' });
}

describe('Tracker tab', () => {
  it('shows an empty streak before any practice', async () => {
    await open([]);
    expect(await screen.findByLabelText('Current streak: 0 days')).toBeTruthy();
    expect(screen.getByText('Practise today to start a streak.')).toBeTruthy();
  });

  it('counts the streak and switches between the three views', async () => {
    await open([1, 2]);
    expect(await screen.findByLabelText('Current streak: 2 days')).toBeTruthy();
    expect(screen.getByText('Practise today to keep your streak.')).toBeTruthy();
    const year = new Date().getFullYear();

    await fireEvent.press(screen.getByText('Year'));
    expect(screen.getByLabelText('Previous year')).toBeTruthy();
    await fireEvent.press(screen.getByLabelText(new RegExp(`^January ${year}: \\d+ days? practised$`)));
    expect(screen.getByText(`January ${year}`)).toBeTruthy();

    await fireEvent.press(screen.getByText('All years'));
    expect(screen.getByText(String(year))).toBeTruthy();
  });

  it('describes the day that is tapped', async () => {
    await open([0]);
    const label = /: 10 minutes, 1 session$/;
    await fireEvent.press(await screen.findByLabelText(label));
    expect(screen.getByText(label)).toBeTruthy();
  });
});
