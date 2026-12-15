import { toggleSound, setVolume, knownOnly, MAX_MIX, DEFAULT_VOLUME } from './mix';

describe('toggleSound', () => {
  it('adds a sound at the default volume', () => {
    expect(toggleSound([], 'rain')).toEqual({ mix: [{ soundId: 'rain', volume: DEFAULT_VOLUME }], full: false });
  });

  it('removes a sound that is already in the mix', () => {
    const mix = [{ soundId: 'rain', volume: 0.3 }, { soundId: 'birds', volume: 0.5 }];
    expect(toggleSound(mix, 'rain').mix).toEqual([{ soundId: 'birds', volume: 0.5 }]);
  });

  it(`refuses a fourth sound when ${MAX_MIX} are playing`, () => {
    const mix = ['a', 'b', 'c'].map((soundId) => ({ soundId, volume: 0.5 }));
    const result = toggleSound(mix, 'd');
    expect(result.full).toBe(true);
    expect(result.mix).toBe(mix);
  });

  it('still removes a sound when the mix is full', () => {
    const mix = ['a', 'b', 'c'].map((soundId) => ({ soundId, volume: 0.5 }));
    expect(toggleSound(mix, 'b')).toEqual({ mix: [mix[0], mix[2]], full: false });
  });
});

describe('setVolume', () => {
  it('changes one sound and keeps the volume between 0 and 1', () => {
    const mix = [{ soundId: 'rain', volume: 0.3 }, { soundId: 'birds', volume: 0.5 }];
    expect(setVolume(mix, 'rain', 0.9)[0].volume).toBe(0.9);
    expect(setVolume(mix, 'rain', 2)[0].volume).toBe(1);
    expect(setVolume(mix, 'rain', -1)[0].volume).toBe(0);
    expect(setVolume(mix, 'rain', 0.9)[1]).toBe(mix[1]);
  });
});

describe('knownOnly', () => {
  it('drops unknown sounds', () => {
    const mix = [{ soundId: 'rain', volume: 0.3 }, { soundId: 'gone', volume: 0.5 }];
    expect(knownOnly(mix, ['rain'])).toEqual([{ soundId: 'rain', volume: 0.3 }]);
  });
});
