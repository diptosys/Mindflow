import { useState } from 'react';
import { Pressable, StyleSheet, Text, View, useWindowDimensions } from 'react-native';
import Slider from '@react-native-community/slider';
import { Body, Button, Caption, Card, Choice, Columns, Heading, Icon, IconBadge, PageHeader, Screen, type IconName } from '../../src/ui/components';
import { TOUCH, radius, space, type } from '../../src/theme/tokens';
import { useColors } from '../../src/theme/colors';
import { useAppData } from '../../src/storage/DataProvider';
import { SOUNDS, SOUND_IDS } from '../../src/features/sounds/catalog';
import { MAX_MIX, knownOnly, setVolume, toggleSound } from '../../src/features/sounds/mix';
import {
  mixPlayer,
  sleepTimer,
  useMixFailed,
  useMixPlaying,
  useSleepChoice,
  useSleepEndTime,
} from '../../src/features/sounds/mixPlayerInstance';
import { SLEEP_LENGTHS, formatTimeLeft } from '../../src/features/sounds/SleepTimer';
import { useNow } from '../../src/features/practice/useNow';

type SleepChoice = number | 'off';

const SOUND_ICONS: Record<string, IconName> = {
  breeze: 'weather-windy',
  birds: 'bird',
  rain: 'weather-pouring',
  stream: 'waves',
  chimes: 'bell-ring-outline',
  chant: 'meditation',
  ocean: 'beach',
  thunder: 'weather-lightning-rainy',
  fire: 'fire',
  crickets: 'weather-night',
  leaves: 'leaf',
  brown: 'sine-wave',
};

export default function SoundsScreen() {
  // Three tiles per row only where each stays wide enough for its name and tick.
  const threeUp = useWindowDimensions().width >= 1100;
  const { data, update } = useAppData();
  const c = useColors();
  const playing = useMixPlaying();
  const failed = useMixFailed();
  const [message, setMessage] = useState('');
  const sleepChoice = useSleepChoice();
  const sleepEndsAt = useSleepEndTime();
  const now = useNow(sleepEndsAt === null ? null : 1000);
  const mix = knownOnly(data.lastMix, SOUND_IDS);

  function toggle(soundId: string) {
    const result = toggleSound(mix, soundId);
    if (result.full) {
      setMessage(`You can play up to ${MAX_MIX} sounds at once. Remove one to add another.`);
      return;
    }
    setMessage('');
    mixPlayer.apply(result.mix);
    update((d) => ({ ...d, lastMix: result.mix }));
  }

  function previewVolume(soundId: string, volume: number) {
    mixPlayer.apply(setVolume(mix, soundId, volume));
  }

  function saveVolume(soundId: string, volume: number) {
    const next = setVolume(mix, soundId, volume);
    mixPlayer.apply(next);
    update((d) => ({ ...d, lastMix: next }));
  }

  function playOrStop() {
    if (playing) {
      mixPlayer.stop();
      return;
    }
    mixPlayer.play();
    sleepTimer.startChosen();
  }

  function chooseSleep(choice: SleepChoice) {
    sleepTimer.choose(choice === 'off' ? null : choice);
  }

  let sleepNote = '';
  if (sleepEndsAt !== null) sleepNote = `Stops in ${formatTimeLeft(sleepEndsAt - now)}`;
  else if (sleepChoice !== null) sleepNote = 'Starts counting down when you press Play.';

  return (
    <Screen>
      <PageHeader title="Sounds" subtitle={`Tap up to ${MAX_MIX} sounds to mix them. They keep playing when your screen locks.`} />

      <Columns
        left={
          <>
            <View style={styles.grid}>
              {SOUNDS.map((s) => {
                const entry = mix.find((e) => e.soundId === s.id);
                const selected = entry !== undefined;
                const unavailable = failed.includes(s.id);
                return (
                  <Pressable
                    key={s.id}
                    accessibilityRole="button"
                    accessibilityState={{ selected }}
                    onPress={() => toggle(s.id)}
                    style={({ pressed }) => [
                      styles.tile,
                      threeUp && styles.tileThird,
                      {
                        borderColor: selected ? c.accent : c.border,
                        backgroundColor: selected ? c.accentSoft : c.card,
                        opacity: pressed ? 0.7 : 1,
                      },
                    ]}
                  >
                    {selected ? (
                      <View style={styles.tick}>
                        <Icon name="check-circle" />
                      </View>
                    ) : null}
                    <IconBadge name={SOUND_ICONS[s.id] ?? 'music-note'} />
                    <Text style={[type.label, styles.tileTitle, { color: c.text }]}>{s.title}</Text>
                    {unavailable ? <Caption color="danger">Unavailable</Caption> : null}
                  </Pressable>
                );
              })}
            </View>
            {message ? <Body muted>{message}</Body> : null}
          </>
        }
        right={
          mix.length > 0 ? (
            <Card>
              <Heading>Your mix</Heading>
              {mix.map((entry) => {
                const info = SOUNDS.find((s) => s.id === entry.soundId);
                if (!info) return null;
                return (
                  <View key={entry.soundId}>
                    <Caption>{info.title}</Caption>
                    <Slider
                      style={styles.slider}
                      minimumValue={0}
                      maximumValue={1}
                      value={entry.volume}
                      minimumTrackTintColor={c.accent}
                      maximumTrackTintColor={c.border}
                      thumbTintColor={c.accent}
                      accessibilityLabel={`${info.title} volume`}
                      onValueChange={(v) => previewVolume(entry.soundId, v)}
                      onSlidingComplete={(v) => saveVolume(entry.soundId, v)}
                    />
                  </View>
                );
              })}
              <Button
                label={playing ? 'Stop' : 'Play'}
                icon={playing ? 'stop' : 'play'}
                onPress={playOrStop}
              />
              <View style={styles.sleep}>
                <Caption>Sleep timer</Caption>
                <Choice<SleepChoice>
                  options={[
                    { label: 'Off', value: 'off' },
                    ...SLEEP_LENGTHS.map((m) => ({ label: `${m} min`, value: m as SleepChoice })),
                  ]}
                  value={sleepChoice ?? 'off'}
                  onChange={chooseSleep}
                />
                {sleepNote ? <Body muted>{sleepNote}</Body> : null}
              </View>
            </Card>
          ) : (
            <Body muted>Nothing selected yet.</Body>
          )
        }
      />
    </Screen>
  );
}

const styles = StyleSheet.create({
  grid: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between', rowGap: space.md },
  tile: { width: '48%', borderWidth: 1, borderRadius: radius.lg, padding: space.lg, gap: space.sm, alignItems: 'center' },
  tileThird: { width: '31.5%' },
  tileTitle: { textAlign: 'center' },
  tick: { position: 'absolute', top: space.sm, right: space.sm },
  slider: { height: TOUCH, width: '100%' },
  sleep: { gap: space.sm },
});
