import { AppState } from 'react-native';
import { act, fireEvent, renderRouter, screen } from 'expo-router/testing-library';
import { ringBell } from '../src/features/practice/bell';

jest.mock('../src/features/practice/bell', () => ({ ringBell: jest.fn() }));

describe('Practice', () => {
  it('runs a session to the end and saves it', async () => {
    await renderRouter('./app', { initialUrl: '/' });
    await fireEvent.press(await screen.findByText('5 min'));
    await fireEvent.press(screen.getByText('Start'));
    expect(await screen.findByText('Breathe in')).toBeTruthy();
    expect(screen.getByText('5:00')).toBeTruthy();

    await act(async () => {
      jest.advanceTimersByTime(5 * 60_000 + 500);
    });
    expect(await screen.findByText('Well done')).toBeTruthy();
    expect(screen.getByText('You have practised 5 minutes today.')).toBeTruthy();
  });

  it('rings the end bell when the end is noticed late and no backup notification could ring', async () => {
    jest.mocked(ringBell).mockClear();
    await renderRouter('./app', { initialUrl: '/' });
    await fireEvent.press(await screen.findByText('5 min'));
    await fireEvent.press(screen.getByText('Start'));
    expect(await screen.findByText('Breathe in')).toBeTruthy();

    // Jump well past the end without the session's 50 ms refresh running in between, as in a background tab.
    await act(async () => {
      jest.setSystemTime(Date.now() + 10 * 60_000);
      jest.advanceTimersByTime(100);
    });
    expect(await screen.findByText('Well done')).toBeTruthy();
    // The start bell and the end bell.
    expect(ringBell).toHaveBeenCalledTimes(2);
  });

  it('shows the guide when it is switched on', async () => {
    await renderRouter('./app', { initialUrl: '/' });
    await fireEvent(await screen.findByLabelText('Written guide'), 'valueChange', true);
    await fireEvent.press(screen.getByText('Start'));
    expect(await screen.findByText(/Settle into a comfortable position/)).toBeTruthy();
  });

  it('turns away a custom length over 60', async () => {
    await renderRouter('./app', { initialUrl: '/' });
    await fireEvent.press(await screen.findByText('Custom'));
    await fireEvent.changeText(screen.getByLabelText('Custom length in minutes'), '75');
    expect(screen.getByText('Enter a whole number of minutes from 1 to 60.')).toBeTruthy();
  });

  it('reads the time again when the app comes back to the foreground', async () => {
    jest.setSystemTime(new Date(2026, 11, 15, 9, 0));
    await renderRouter('./app', { initialUrl: '/' });
    expect(await screen.findByText('Good morning')).toBeTruthy();

    jest.setSystemTime(new Date(2026, 11, 15, 20, 0));
    await act(async () => {
      for (const [event, listener] of jest.mocked(AppState.addEventListener).mock.calls) {
        if (event === 'change') listener('active');
      }
    });
    expect(await screen.findByText('Good evening')).toBeTruthy();
  });

  it('reads the time again when the tab is opened again', async () => {
    jest.setSystemTime(new Date(2026, 11, 15, 9, 0));
    await renderRouter('./app', { initialUrl: '/' });
    expect(await screen.findByText('Good morning')).toBeTruthy();

    await fireEvent.press(screen.getAllByText('Goals')[0]);
    jest.setSystemTime(new Date(2026, 11, 15, 20, 0));
    await fireEvent.press(screen.getAllByText('Practice')[0]);
    expect(await screen.findByText('Good evening')).toBeTruthy();
  });
});
