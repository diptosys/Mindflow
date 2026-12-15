import { router } from 'expo-router';
import { goBack } from './goBack';

jest.mock('expo-router', () => ({
  router: { canGoBack: jest.fn(), back: jest.fn(), replace: jest.fn() },
}));

const r = jest.mocked(router);

beforeEach(() => jest.clearAllMocks());

describe('goBack', () => {
  it('goes back when there is a screen to go back to', () => {
    r.canGoBack.mockReturnValue(true);
    goBack('/goals');
    expect(r.back).toHaveBeenCalled();
    expect(r.replace).not.toHaveBeenCalled();
  });

  it('opens the fallback when there is nothing to go back to, as on the web after a reload', () => {
    r.canGoBack.mockReturnValue(false);
    goBack('/goals');
    expect(r.back).not.toHaveBeenCalled();
    expect(r.replace).toHaveBeenCalledWith('/goals');
  });
});
