export interface SoundInfo {
  id: string;
  title: string;
  /** The bundled file, from require(). */
  source: number;
  /** One line for the credits: title, author, licence and the page it came from. Must also appear in CREDITS.md. */
  credit: string;
}

// Each credit names the original recording, or how the sound was made. The bundled files are 60-second loops made from them with scripts/make-loop.sh.
export const SOUNDS: SoundInfo[] = [
  {
    id: 'breeze',
    title: 'Cool breeze',
    source: require('../../../assets/sounds/breeze.wav'),
    credit: 'Cool breeze: "a gentle breeze, wind 3" by mario1298, CC0, https://freesound.org/people/mario1298/sounds/181252/',
  },
  {
    id: 'birds',
    title: 'Birds chirping',
    source: require('../../../assets/sounds/birds.wav'),
    credit: 'Birds chirping: "Morning Birds" by nick121087, CC0, https://freesound.org/people/nick121087/sounds/342462/',
  },
  {
    id: 'rain',
    title: 'Soft rain',
    source: require('../../../assets/sounds/rain.wav'),
    credit: 'Soft rain: "Rain light 2 (rural)" by jmbphilmes, CC0, https://freesound.org/people/jmbphilmes/sounds/200273/',
  },
  {
    id: 'stream',
    title: 'Flowing stream',
    source: require('../../../assets/sounds/stream.wav'),
    credit: 'Flowing stream: "Stream River Water Up Close" by jackthemurray, CC0, https://freesound.org/people/jackthemurray/sounds/433589/',
  },
  {
    id: 'chimes',
    title: 'Wind chimes',
    source: require('../../../assets/sounds/chimes.wav'),
    credit: 'Wind chimes: "Wind chimes 1" by giddster, CC0, https://freesound.org/people/giddster/sounds/437337/',
  },
  {
    id: 'chant',
    title: 'Gentle chant',
    source: require('../../../assets/sounds/chant.wav'),
    credit: 'Gentle chant: "Drone Chant Normal.wav" by blackbar, CC0, https://freesound.org/people/blackbar/sounds/508721/',
  },
  {
    id: 'brown',
    title: 'Brown noise',
    source: require('../../../assets/sounds/brown.wav'),
    credit: 'Brown noise: made for Mindflow with FFmpeg (scripts/make-brown-noise.sh), no recording used',
  },
];

export const BELL = {
  source: require('../../../assets/bells/bell.wav') as number,
  credit: 'Bell: "singing bowl strike sound" by inoshirodesign, CC0, https://freesound.org/people/inoshirodesign/sounds/271370/',
};

export const SOUND_IDS: string[] = SOUNDS.map((s) => s.id);

export function soundSource(id: string): number | null {
  return SOUNDS.find((s) => s.id === id)?.source ?? null;
}
