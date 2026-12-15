import { minutesToday, parseMinutes } from './minutes';

describe('parseMinutes', () => {
  it('accepts whole minutes from 1 to 60', () => {
    expect(parseMinutes('1')).toBe(1);
    expect(parseMinutes(' 25 ')).toBe(25);
    expect(parseMinutes('60')).toBe(60);
  });

  it('rejects anything else', () => {
    expect(parseMinutes('')).toBeNull();
    expect(parseMinutes('0')).toBeNull();
    expect(parseMinutes('61')).toBeNull();
    expect(parseMinutes('2.5')).toBeNull();
    expect(parseMinutes('-3')).toBeNull();
    expect(parseMinutes('ten')).toBeNull();
    expect(parseMinutes('100')).toBeNull();
  });
});

describe('minutesToday', () => {
  const now = new Date(2026, 11, 15, 20, 0);
  const at = (d: number, h: number) => new Date(2026, 11, d, h, 0).toISOString();

  it('adds up only sessions that started today', () => {
    const sessions = [
      { startedAt: at(15, 7), actualMinutes: 10 },
      { startedAt: at(15, 19), actualMinutes: 5 },
      { startedAt: at(14, 23), actualMinutes: 20 },
      { startedAt: at(16, 0), actualMinutes: 15 },
    ];
    expect(minutesToday(sessions, now)).toBe(15);
  });

  it('is 0 with no sessions', () => {
    expect(minutesToday([], now)).toBe(0);
  });
});
