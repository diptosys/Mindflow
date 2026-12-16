import { renderRouter, screen } from 'expo-router/testing-library';

describe('app shell', () => {
  it('opens with all five tabs', async () => {
    await renderRouter('./app', { initialUrl: '/' });
    for (const tab of ['Practice', 'Sounds', 'Goals', 'Tracker', 'Profile']) {
      expect(await screen.findAllByText(tab)).not.toHaveLength(0);
    }
  });
});
