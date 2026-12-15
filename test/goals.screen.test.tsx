import { fireEvent, renderRouter, screen } from 'expo-router/testing-library';

describe('Goals', () => {
  it('adds a practice goal with an automatic name', async () => {
    await renderRouter('./app', { initialUrl: '/goals' });
    await fireEvent.press(await screen.findByText('Add a goal'));
    await fireEvent.press(await screen.findByText('Save'));
    expect(await screen.findByText('Practise 10 minutes a day')).toBeTruthy();
    expect(screen.getByText('0 of 10 minutes')).toBeTruthy();
  });

  it('needs a name for your own goal, then lets you tick it off', async () => {
    await renderRouter('./app', { initialUrl: '/goals' });
    await fireEvent.press(await screen.findByText('Add a goal'));
    await fireEvent.press(await screen.findByText('My own goal'));
    await fireEvent.press(screen.getByText('Save'));
    expect(screen.getByText('Give this goal a name.')).toBeTruthy();

    await fireEvent.changeText(screen.getByLabelText('Goal name'), 'Walk outside');
    await fireEvent.changeText(screen.getByLabelText('Target'), '3');
    await fireEvent.press(screen.getByText('Save'));
    expect(await screen.findByText('Walk outside')).toBeTruthy();

    await fireEvent.press(screen.getByText('Mark done once'));
    expect(screen.getByText('1 of 3 times')).toBeTruthy();
  });
});
