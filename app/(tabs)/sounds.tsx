import { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import Slider from '@react-native-community/slider';
import { Ionicons } from '@expo/vector-icons';
import { Body, Button, Card, Screen, Title } from '../../src/ui/components';
import { useColors } from '../../src/theme/colors';
import { useAppData } from '../../src/storage/DataProvider';
import { SOUNDS, SOUND_IDS } from '../../src/features/sounds/catalog';
import { MAX_MIX, knownOnly, setVolume, toggleSound } from '../../src/features/sounds/mix';
import { mixPlayer, useMixFailed, useMixPlaying } from '../../src/features/sounds/mixPlayerInstance';

export default function SoundsScreen() {
  const { data, update } = useAppData();
  const c = useColors();
  const playing = useMixPlaying();
  const failed = useMixFailed();
  const [message, setMessage] = useState('');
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

  return (
    <Screen>
      <Title>Sounds</Title>
      <Body muted>Tap up to {MAX_MIX} sounds to mix them. They keep playing when your screen locks.</Body>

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
              style={[
                styles.tile,
                { borderColor: selected ? c.accent : c.border, backgroundColor: selected ? c.track : c.card },
              ]}
            >
              <Ionicons name={selected ? 'checkmark-circle' : 'ellipse-outline'} size={22} color={selected ? c.accent : c.muted} />
              <Text style={{ color: c.text, fontSize: 16 }}>{s.title}</Text>
              {unavailable ? <Text style={{ color: c.danger }}>Unavailable</Text> : null}
            </Pressable>
          );
        })}
      </View>

      {message ? <Body muted>{message}</Body> : null}

      {mix.length > 0 ? (
        <Card>
          {mix.map((entry) => {
            const info = SOUNDS.find((s) => s.id === entry.soundId);
            if (!info) return null;
            return (
              <View key={entry.soundId} style={styles.volumeRow}>
                <Text style={{ color: c.text, width: 120 }}>{info.title}</Text>
                <Slider
                  style={{ flex: 1 }}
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
          <Button label={playing ? 'Stop' : 'Play'} onPress={() => (playing ? mixPlayer.stop() : mixPlayer.play())} />
        </Card>
      ) : (
        <Body muted>Nothing selected yet.</Body>
      )}
    </Screen>
  );
}

const styles = StyleSheet.create({
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: 10 },
  tile: { width: '47%', borderWidth: 1, borderRadius: 14, padding: 14, gap: 6 },
  volumeRow: { flexDirection: 'row', alignItems: 'center', gap: 8 },
});
