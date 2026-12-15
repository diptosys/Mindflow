import { readFileSync } from 'fs';
import { join } from 'path';
import { BELL, SOUNDS, SOUND_IDS, soundSource } from './catalog';

const creditsFile = readFileSync(join(__dirname, '../../../CREDITS.md'), 'utf8');
const allCredits = [...SOUNDS.map((s) => s.credit), BELL.credit];

describe('sound catalog', () => {
  it('has between 1 and 8 sounds with unique ids', () => {
    expect(SOUNDS.length).toBeGreaterThanOrEqual(1);
    expect(SOUNDS.length).toBeLessThanOrEqual(8);
    expect(new Set(SOUND_IDS).size).toBe(SOUNDS.length);
  });

  it.each(allCredits)('credit is filled in, CC0 and listed in CREDITS.md: %s', (credit) => {
    expect(credit).not.toMatch(/FILE TITLE|AUTHOR|PAGE ADDRESS/);
    expect(credit).toMatch(/\bCC0\b/);
    expect(creditsFile).toContain(credit);
  });

  it('finds a sound file by id', () => {
    expect(soundSource(SOUNDS[0].id)).not.toBeNull();
    expect(soundSource('nope')).toBeNull();
  });
});
