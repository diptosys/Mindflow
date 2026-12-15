import { periodRange, previousRange, inRange } from './periods';

// Built with local-time Date constructors so the tests pass in any time zone.
const wed = new Date(2026, 11, 16, 15, 30); // Wednesday 16 Dec 2026, 3:30 PM

describe('periodRange', () => {
  it('daily runs from local midnight to the next midnight', () => {
    const r = periodRange('daily', wed, 1);
    expect(r.start).toEqual(new Date(2026, 11, 16));
    expect(r.end).toEqual(new Date(2026, 11, 17));
  });

  it('weekly starts on Monday by default', () => {
    const r = periodRange('weekly', wed, 1);
    expect(r.start).toEqual(new Date(2026, 11, 14));
    expect(r.end).toEqual(new Date(2026, 11, 21));
  });

  it('weekly can start on Saturday', () => {
    const r = periodRange('weekly', wed, 6);
    expect(r.start).toEqual(new Date(2026, 11, 12));
    expect(r.end).toEqual(new Date(2026, 11, 19));
  });

  it('a week starting today begins today', () => {
    const r = periodRange('weekly', wed, 3);
    expect(r.start).toEqual(new Date(2026, 11, 16));
  });

  it('weekly crosses the end of the year', () => {
    const r = periodRange('weekly', new Date(2026, 11, 31, 9), 1); // Thursday 31 Dec
    expect(r.start).toEqual(new Date(2026, 11, 28));
    expect(r.end).toEqual(new Date(2027, 0, 4));
  });

  it('monthly runs from the 1st to the 1st of next month', () => {
    const r = periodRange('monthly', wed, 1);
    expect(r.start).toEqual(new Date(2026, 11, 1));
    expect(r.end).toEqual(new Date(2027, 0, 1));
  });

  it('monthly handles February', () => {
    const r = periodRange('monthly', new Date(2027, 1, 28), 1);
    expect(r.end).toEqual(new Date(2027, 2, 1));
  });
});

describe('previousRange', () => {
  it('steps back one period', () => {
    expect(previousRange('daily', periodRange('daily', wed, 1), 1).start).toEqual(new Date(2026, 11, 15));
    expect(previousRange('weekly', periodRange('weekly', wed, 1), 1).start).toEqual(new Date(2026, 11, 7));
    expect(previousRange('monthly', periodRange('monthly', wed, 1), 1).start).toEqual(new Date(2026, 10, 1));
  });
});

describe('inRange', () => {
  it('includes the start and excludes the end', () => {
    const r = periodRange('daily', wed, 1);
    expect(inRange(r.start.toISOString(), r)).toBe(true);
    expect(inRange(r.end.toISOString(), r)).toBe(false);
  });
});
