import { createAudioPlayer } from 'expo-audio';
import { MixPlayer } from './MixPlayer';

jest.mock('expo-audio', () => ({
  setAudioModeAsync: jest.fn(async () => undefined),
  createAudioPlayer: jest.fn(() => ({
    loop: false,
    volume: 1,
    play: jest.fn(),
    pause: jest.fn(),
    remove: jest.fn(),
    setActiveForLockScreen: jest.fn(),
    clearLockScreenControls: jest.fn(),
  })),
}));

const create = createAudioPlayer as jest.Mock;
const sources: Record<string, number> = { rain: 1, birds: 2, breeze: 3 };
const newPlayer = () => new MixPlayer((id) => sources[id] ?? null);

beforeEach(() => create.mockClear());

describe('MixPlayer', () => {
  it('creates a looping player per sound with its volume', () => {
    const mp = newPlayer();
    mp.apply([{ soundId: 'rain', volume: 0.4 }, { soundId: 'birds', volume: 0.8 }]);
    expect(create).toHaveBeenCalledTimes(2);
    const rain = create.mock.results[0].value;
    expect(rain.loop).toBe(true);
    expect(rain.volume).toBe(0.4);
  });

  it('removes players for sounds taken out of the mix', () => {
    const mp = newPlayer();
    mp.apply([{ soundId: 'rain', volume: 0.4 }, { soundId: 'birds', volume: 0.8 }]);
    const rain = create.mock.results[0].value;
    mp.apply([{ soundId: 'birds', volume: 0.8 }]);
    expect(rain.remove).toHaveBeenCalled();
    expect(create).toHaveBeenCalledTimes(2);
  });

  it('starts a newly added sound if the mix is already playing', () => {
    const mp = newPlayer();
    mp.apply([{ soundId: 'rain', volume: 0.4 }]);
    mp.play();
    mp.apply([{ soundId: 'rain', volume: 0.4 }, { soundId: 'birds', volume: 0.8 }]);
    expect(create.mock.results[1].value.play).toHaveBeenCalled();
  });

  it('marks unknown sounds as failed and keeps the others', () => {
    const mp = newPlayer();
    mp.apply([{ soundId: 'missing', volume: 0.5 }, { soundId: 'rain', volume: 0.5 }]);
    expect(mp.failedIds()).toEqual(['missing']);
    mp.play();
    expect(mp.isPlaying()).toBe(true);
  });

  it('marks a sound as failed when its player cannot be created', () => {
    create.mockImplementationOnce(() => { throw new Error('bad file'); });
    const mp = newPlayer();
    mp.apply([{ soundId: 'rain', volume: 0.5 }]);
    expect(mp.failedIds()).toEqual(['rain']);
  });

  it('does not play with an empty mix', () => {
    const mp = newPlayer();
    mp.play();
    expect(mp.isPlaying()).toBe(false);
  });

  it('shows only the first sound on the lock screen', () => {
    const mp = newPlayer();
    mp.apply([{ soundId: 'rain', volume: 0.4 }, { soundId: 'birds', volume: 0.8 }]);
    mp.play();
    expect(create.mock.results[0].value.setActiveForLockScreen).toHaveBeenCalled();
    expect(create.mock.results[1].value.setActiveForLockScreen).not.toHaveBeenCalled();
  });

  it('does not reset the lock-screen controls when the same mix is applied again while playing', () => {
    const mp = newPlayer();
    mp.apply([{ soundId: 'rain', volume: 0.4 }, { soundId: 'birds', volume: 0.8 }]);
    mp.play();
    mp.apply([{ soundId: 'rain', volume: 0.5 }, { soundId: 'birds', volume: 0.8 }]);
    mp.apply([{ soundId: 'rain', volume: 0.6 }, { soundId: 'birds', volume: 0.8 }]);
    const rain = create.mock.results[0].value;
    expect(rain.setActiveForLockScreen).toHaveBeenCalledTimes(1);
    expect(rain.clearLockScreenControls).not.toHaveBeenCalled();
  });

  it('fades out, stops and restores volumes', async () => {
    jest.useFakeTimers();
    const mp = newPlayer();
    mp.apply([{ soundId: 'rain', volume: 0.5 }]);
    mp.play();
    const rain = create.mock.results[0].value;
    const done = mp.fadeOut(1000);
    jest.advanceTimersByTime(500);
    expect(rain.volume).toBeCloseTo(0.25);
    jest.advanceTimersByTime(500);
    await done;
    expect(mp.isPlaying()).toBe(false);
    expect(rain.pause).toHaveBeenCalled();
    expect(rain.volume).toBe(0.5);
    jest.useRealTimers();
  });

  it('tells subscribers when something changes', () => {
    const mp = newPlayer();
    const listener = jest.fn();
    const unsubscribe = mp.subscribe(listener);
    mp.apply([{ soundId: 'rain', volume: 0.5 }]);
    mp.play();
    unsubscribe();
    mp.stop();
    expect(listener).toHaveBeenCalledTimes(2);
  });
});
