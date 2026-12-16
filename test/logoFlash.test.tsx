import { act, fireEvent, renderRouter, screen } from 'expo-router/testing-library';
import { FLASH_HOLD_MS, FLASH_IN_MS, FLASH_OUT_MS } from '../src/ui/LogoFlash';

const TOTAL_MS = FLASH_IN_MS + FLASH_HOLD_MS + FLASH_OUT_MS;

describe('logo flash', () => {
  beforeEach(() => jest.useFakeTimers());
  afterEach(() => jest.useRealTimers());

  it('covers the app as it opens, then goes away', async () => {
    await renderRouter('./app', { initialUrl: '/' });
    expect(await screen.findByTestId('logo-flash')).toBeTruthy();
    expect(screen.getByText('Mindflow')).toBeTruthy();

    await act(async () => jest.advanceTimersByTime(TOTAL_MS));
    expect(screen.queryByTestId('logo-flash')).toBeNull();
    expect(screen.getByText('Start')).toBeTruthy();
  });

  it('can be skipped with a tap', async () => {
    await renderRouter('./app', { initialUrl: '/' });
    await fireEvent.press(await screen.findByLabelText('Skip intro'));
    expect(screen.queryByTestId('logo-flash')).toBeNull();
  });
});
