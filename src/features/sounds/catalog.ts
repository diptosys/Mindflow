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
  // Each of the next five loops starts the number of seconds shown beside its file into the original recording.
  // The fire recording was raised 10 dB through a limiter first (alimiter limit 0.7), so its crackles don't keep it quiet.
  {
    id: 'ocean',
    title: 'Ocean waves',
    source: require('../../../assets/sounds/ocean.wav'), // from 2.5 s
    credit: 'Ocean waves: "Calm ocean waves" by SamsterBirdies, CC0, https://freesound.org/people/SamsterBirdies/sounds/578524/',
  },
  {
    id: 'thunder',
    title: 'Distant thunderstorm',
    source: require('../../../assets/sounds/thunder.wav'), // from 100 s
    credit: 'Distant thunderstorm: "Rain and distant thunder 1" by vilmuhametshin, CC0, https://freesound.org/people/vilmuhametshin/sounds/577846/',
  },
  {
    id: 'fire',
    title: 'Crackling fire',
    source: require('../../../assets/sounds/fire.wav'), // from 12 s
    credit: 'Crackling fire: "Fireplace crackling wood little flame.wav" by BonnyOrbit, CC0, https://freesound.org/people/BonnyOrbit/sounds/484338/',
  },
  {
    id: 'crickets',
    title: 'Night crickets',
    source: require('../../../assets/sounds/crickets.wav'), // from 20 s
    credit: 'Night crickets: "Crickets At Night - Clean sound" by Defelozedd94, CC0, https://freesound.org/people/Defelozedd94/sounds/522298/',
  },
  {
    id: 'leaves',
    title: 'Forest leaves',
    source: require('../../../assets/sounds/leaves.wav'), // from 83 s
    credit: 'Forest leaves: "Soft Wind in the Trees - Leaves rustle" by Borgory, CC0, https://freesound.org/people/Borgory/sounds/751473/',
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
