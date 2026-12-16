import { createAudioPlayer } from 'expo-audio';
import { MixPlayer } from './MixPlayer';

jest.mock('expo-audio', () => ({
  setAudioModeAsync: jest.fn(async () => undefined),
  createAudioPlayer: jest.fn(() => {
    const mockListeners = new Set<(mockStatus: any) => void>();
    let volumeAtPlay: number | null = null;
    const player = {
      loop: false,
      volume: 1,
      playing: false,
      play: jest.fn(() => {
        volumeAtPlay = player.volume;
      }),
      pause: jest.fn(),
      remove: jest.fn(),
      setActiveForLockScreen: jest.fn(),
      clearLockScreenControls: jest.fn(),
      addListener: jest.fn((event: string, listener: (mockStatus: any) => void) => {
        if (event === 'playbackStatusUpdate') mockListeners.add(listener);
        return { remove: () => mockListeners.delete(listener) };
      }),
      // Test helpers: what the native player would send, and the volume it had when play() was called.
      emitStatus: (mockStatus: { playing: boolean }) => {
        for (const l of [...mockListeners]) l(mockStatus);
      },
      listenerCount: () => mockListeners.size,
      volumeAtPlay: () => volumeAtPlay,
    };
    return player;
  }),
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

  it('sets the volume of a sound added while playing before it starts', () => {
    const mp = newPlayer();
    mp.apply([{ soundId: 'rain', volume: 0.4 }]);
    mp.play();
    mp.apply([{ soundId: 'rain', volume: 0.4 }, { soundId: 'birds', volume: 0.3 }]);
    expect(create.mock.results[1].value.volumeAtPlay()).toBe(0.3);
  });

  describe('media notification', () => {
    it('stops the whole mix when the notification pauses the lock-screen sound', () => {
      const mp = newPlayer();
      mp.apply([{ soundId: 'rain', volume: 0.4 }, { soundId: 'birds', volume: 0.8 }]);
      mp.play();
      const rain = create.mock.results[0].value;
      const birds = create.mock.results[1].value;
      const listener = jest.fn();
      mp.subscribe(listener);
      rain.emitStatus({ playing: true });
      rain.emitStatus({ playing: false });
      expect(mp.isPlaying()).toBe(false);
      expect(birds.pause).toHaveBeenCalled();
      expect(listener).toHaveBeenCalled();
    });

    it('keeps the paused notification so its Play button plays the whole mix again', () => {
      const mp = newPlayer();
      mp.apply([{ soundId: 'rain', volume: 0.4 }, { soundId: 'birds', volume: 0.8 }]);
      mp.play();
      const rain = create.mock.results[0].value;
      const birds = create.mock.results[1].value;
      rain.emitStatus({ playing: true });
      rain.emitStatus({ playing: false });
      expect(mp.isPlaying()).toBe(false);
      expect(rain.clearLockScreenControls).not.toHaveBeenCalled();
      birds.play.mockClear();
      rain.emitStatus({ playing: true });
      expect(mp.isPlaying()).toBe(true);
      expect(birds.play).toHaveBeenCalled();
    });

    it('removes the notification when the app stops the mix after a notification pause', () => {
      const mp = newPlayer();
      mp.apply([{ soundId: 'rain', volume: 0.4 }]);
      mp.play();
      const rain = create.mock.results[0].value;
      rain.emitStatus({ playing: true });
      rain.emitStatus({ playing: false });
      mp.stop();
      expect(rain.clearLockScreenControls).toHaveBeenCalled();
      expect(rain.listenerCount()).toBe(0);
    });

    it('takes the paused notification down when a fade-out ends the mix', async () => {
      const mp = newPlayer();
      mp.apply([{ soundId: 'rain', volume: 0.4 }]);
      mp.play();
      const rain = create.mock.results[0].value;
      rain.emitStatus({ playing: true });
      rain.emitStatus({ playing: false });
      await mp.fadeOut(1000);
      expect(rain.clearLockScreenControls).toHaveBeenCalled();
      expect(rain.listenerCount()).toBe(0);
    });

    it('ignores a status that says not playing before the sound has started', () => {
      const mp = newPlayer();
      mp.apply([{ soundId: 'rain', volume: 0.4 }]);
      mp.play();
      create.mock.results[0].value.emitStatus({ playing: false });
      expect(mp.isPlaying()).toBe(true);
    });

    it('keeps playing when a looping sound restarts on the website', () => {
      // On the web, a loop jumping back to the start reports "not playing" while the sound plays on.
      const mp = newPlayer();
      mp.apply([{ soundId: 'rain', volume: 0.4 }, { soundId: 'birds', volume: 0.8 }]);
      mp.play();
      const rain = create.mock.results[0].value;
      const birds = create.mock.results[1].value;
      rain.playing = true;
      rain.emitStatus({ playing: true });
      rain.emitStatus({ playing: false });
      expect(mp.isPlaying()).toBe(true);
      expect(birds.pause).not.toHaveBeenCalled();
    });

    it('ignores the late echo of its own pause after stopping and playing again', () => {
      const mp = newPlayer();
      mp.apply([{ soundId: 'rain', volume: 0.4 }]);
      mp.play();
      const rain = create.mock.results[0].value;
      rain.emitStatus({ playing: true });
      mp.stop();
      mp.play();
      rain.emitStatus({ playing: false });
      expect(mp.isPlaying()).toBe(true);
    });

    it('moves the subscription when the lock-screen sound changes and removes it when released', () => {
      const mp = newPlayer();
      mp.apply([{ soundId: 'rain', volume: 0.4 }, { soundId: 'birds', volume: 0.8 }]);
      mp.play();
      const rain = create.mock.results[0].value;
      const birds = create.mock.results[1].value;
      expect(rain.listenerCount()).toBe(1);
      birds.playing = true; // has been playing for a while, so it sends no new "playing" update
      mp.apply([{ soundId: 'birds', volume: 0.8 }]);
      expect(rain.listenerCount()).toBe(0);
      expect(birds.listenerCount()).toBe(1);
      birds.playing = false; // the notification paused it
      birds.emitStatus({ playing: false });
      expect(mp.isPlaying()).toBe(false);
      mp.apply([]);
      expect(birds.listenerCount()).toBe(0);
    });
  });
});
