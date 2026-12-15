import { useEffect } from 'react';
import { useAppData } from '../../storage/DataProvider';
import { mixPlayer } from './mixPlayerInstance';
import { knownOnly } from './mix';
import { SOUND_IDS } from './catalog';

/** Sets up audio once at start and loads the last mix, without playing it. */
export function SoundsBootstrap() {
  const { data } = useAppData();
  useEffect(() => {
    mixPlayer.init().catch(() => undefined);
    mixPlayer.apply(knownOnly(data.lastMix, SOUND_IDS));
    // Runs once: later changes go through the Sounds tab, which calls mixPlayer.apply itself.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  return null;
}
