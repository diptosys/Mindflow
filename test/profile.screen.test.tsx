import { fireEvent, renderRouter, screen } from 'expo-router/testing-library';

describe('Profile', () => {
  it('uses the name in the Practice greeting', async () => {
    await renderRouter('./app', { initialUrl: '/profile' });
    const box = await screen.findByLabelText('Your name');
    await fireEvent.changeText(box, 'Dipto');
    await fireEvent(box, 'blur');
    await fireEvent.press(screen.getAllByText('Practice')[0]);
    expect(await screen.findByText(/, Dipto$/)).toBeTruthy();
  });

  it('shows the backup buttons and sound credits', async () => {
    await renderRouter('./app', { initialUrl: '/profile' });
    expect(await screen.findByText('Export backup')).toBeTruthy();
    expect(screen.getByText('Import backup')).toBeTruthy();
    expect(screen.getByText('Sound credits')).toBeTruthy();
  });

  it('uses the default length from Profile on the Practice tab', async () => {
    // Open Practice first, so the test shows it follows a change made while it was open.
    await renderRouter('./app', { initialUrl: '/' });
    expect(await screen.findByText('Start')).toBeTruthy();
    await fireEvent.press(screen.getAllByText('Profile')[0]);
    await fireEvent.press(await screen.findByText('15 min'));
    await fireEvent.press(screen.getAllByText('Practice')[0]);
    await fireEvent.press(await screen.findByText('Start'));
    expect(await screen.findByText('15:00')).toBeTruthy();
  });
});
