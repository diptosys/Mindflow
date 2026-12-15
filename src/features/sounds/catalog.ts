export interface SoundInfo {
  id: string;
  title: string;
  /** The bundled file, from require(). */
  source: number;
  /** One line for the credits: title, author, licence and the page it came from. Must also appear in CREDITS.md. */
  credit: string;
}

// Replace each credit line with the real details of the file you added (see Task 4).
// If you could not find a CC0 file for a sound, delete its entry and its file.
export const SOUNDS: SoundInfo[] = [
  {
    id: 'breeze',
    title: 'Cool breeze',
    source: require('../../../assets/sounds/breeze.wav'),
    credit: 'Cool breeze: "FILE TITLE" by AUTHOR, CC0, PAGE ADDRESS',
  },
  {
    id: 'birds',
    title: 'Birds chirping',
    source: require('../../../assets/sounds/birds.wav'),
    credit: 'Birds chirping: "FILE TITLE" by AUTHOR, CC0, PAGE ADDRESS',
  },
  {
    id: 'rain',
    title: 'Soft rain',
    source: require('../../../assets/sounds/rain.wav'),
    credit: 'Soft rain: "FILE TITLE" by AUTHOR, CC0, PAGE ADDRESS',
  },
  {
    id: 'stream',
    title: 'Flowing stream',
    source: require('../../../assets/sounds/stream.wav'),
    credit: 'Flowing stream: "FILE TITLE" by AUTHOR, CC0, PAGE ADDRESS',
  },
  {
    id: 'chimes',
    title: 'Wind chimes',
    source: require('../../../assets/sounds/chimes.wav'),
    credit: 'Wind chimes: "FILE TITLE" by AUTHOR, CC0, PAGE ADDRESS',
  },
  {
    id: 'chant',
    title: 'Gentle chant',
    source: require('../../../assets/sounds/chant.wav'),
    credit: 'Gentle chant: "FILE TITLE" by AUTHOR, CC0, PAGE ADDRESS',
  },
];

export const BELL = {
  source: require('../../../assets/bells/bell.wav') as number,
  credit: 'Bell: "FILE TITLE" by AUTHOR, CC0, PAGE ADDRESS',
};

export const SOUND_IDS: string[] = SOUNDS.map((s) => s.id);

export function soundSource(id: string): number | null {
  return SOUNDS.find((s) => s.id === id)?.source ?? null;
}
