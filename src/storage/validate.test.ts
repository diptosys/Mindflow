import { isAppData } from './validate';
import { defaultData } from './defaults';

describe('isAppData', () => {
  it('accepts the default data', () => {
    expect(isAppData(defaultData())).toBe(true);
  });

  it('accepts data with goals, ticks, sessions and a mix', () => {
    const data = defaultData();
    data.goals.push({ id: 'g1', kind: 'custom', title: 'No phone', target: 1, period: 'daily', paused: false, createdAt: '2026-12-15T08:00:00.000Z' });
    data.ticks.push({ goalId: 'g1', time: '2026-12-15T21:00:00.000Z' });
    data.sessions.push({ id: 's1', startedAt: '2026-12-15T07:00:00.000Z', plannedMinutes: 10, actualMinutes: 10, completed: true });
    data.lastMix.push({ soundId: 'rain', volume: 0.5 });
    expect(isAppData(data)).toBe(true);
  });

  it.each([
    ['null', null],
    ['a string', 'hello'],
    ['an array', []],
    ['missing settings', { ...defaultData(), settings: undefined }],
  ])('rejects %s', (_label, value) => {
    expect(isAppData(value)).toBe(false);
  });

  it('rejects a bad theme', () => {
    const data: any = defaultData();
    data.settings.theme = 'purple';
    expect(isAppData(data)).toBe(false);
  });

  it('rejects a mix with more than 3 sounds', () => {
    const data = defaultData();
    data.lastMix = ['a', 'b', 'c', 'd'].map((soundId) => ({ soundId, volume: 0.5 }));
    expect(isAppData(data)).toBe(false);
  });

  it('rejects a volume above 1', () => {
    const data = defaultData();
    data.lastMix = [{ soundId: 'rain', volume: 1.5 }];
    expect(isAppData(data)).toBe(false);
  });

  it('rejects a goal with target 0', () => {
    const data = defaultData();
    data.goals.push({ id: 'g1', kind: 'custom', title: 'x', target: 0, period: 'daily', paused: false, createdAt: 'x' });
    expect(isAppData(data)).toBe(false);
  });
});
