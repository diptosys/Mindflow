import { useState } from 'react';
import { Platform } from 'react-native';
import { router } from 'expo-router';
import { Button, Card, Choice, Columns, ErrorText, Heading, PageHeader, Row, Screen, TextField, Toggle } from '../../src/ui/components';
import { useAppData } from '../../src/storage/DataProvider';
import { notify } from '../../src/ui/dialog';
import { useCurrentDate } from '../../src/ui/useCurrentDate';
import { prepareEndBell } from '../../src/features/practice/endBell';
import { parseMinutes } from '../../src/features/practice/minutes';
import { knownOnly } from '../../src/features/sounds/mix';
import { SOUND_IDS } from '../../src/features/sounds/catalog';

const PRESETS = [5, 10, 15, 20];
type LengthChoice = number | 'custom';

function greeting(name: string, hour: number): string {
  const part = hour < 12 ? 'Good morning' : hour < 18 ? 'Good afternoon' : 'Good evening';
  return name.trim() ? `${part}, ${name.trim()}` : part;
}

export default function PracticeScreen() {
  const { data, update } = useAppData();
  const today = useCurrentDate();
  const saved = data.settings.defaultLength;
  const [choice, setChoice] = useState<LengthChoice>(PRESETS.includes(saved) ? saved : 'custom');
  const [customText, setCustomText] = useState(PRESETS.includes(saved) ? '' : String(saved));
  const [guide, setGuide] = useState(data.settings.guideDefault);
  const [bells, setBells] = useState(data.settings.bellsOn);
  const [withMix, setWithMix] = useState(false);
  const [starting, setStarting] = useState(false);

  // Tabs stay mounted, so follow changes made in Profile or by the last session.
  // Adjusted while rendering, which React prefers to setting state from an effect.
  const [seenLength, setSeenLength] = useState(saved);
  if (saved !== seenLength) {
    setSeenLength(saved);
    if (PRESETS.includes(saved)) {
      setChoice(saved);
    } else {
      setChoice('custom');
      setCustomText(String(saved));
    }
  }
  const savedBells = data.settings.bellsOn;
  const [seenBells, setSeenBells] = useState(savedBells);
  if (savedBells !== seenBells) {
    setSeenBells(savedBells);
    setBells(savedBells);
  }

  const minutes = choice === 'custom' ? parseMinutes(customText) : choice;
  const hasMix = knownOnly(data.lastMix, SOUND_IDS).length > 0;

  async function start() {
    if (minutes === null || starting) return;
    setStarting(true);
    try {
      if (Platform.OS === 'android' && bells) {
        const allowed = await prepareEndBell();
        if (!allowed && !data.settings.endBellNoticeShown) {
          notify(
            'The end bell may be late with the screen off',
            'Without notifications, Android can delay the end bell while your screen is locked. You can allow notifications for this app in your phone settings at any time.',
          );
          update((d) => ({ ...d, settings: { ...d.settings, endBellNoticeShown: true } }));
        }
      }
      update((d) => ({ ...d, settings: { ...d.settings, defaultLength: minutes } }));
      router.push({
        pathname: '/session',
        params: {
          minutes: String(minutes),
          guide: guide ? '1' : '0',
          bells: bells ? '1' : '0',
          mix: withMix && hasMix ? '1' : '0',
        },
      });
    } catch {
      notify("Couldn't start the session", 'Please try again.');
    } finally {
      setStarting(false);
    }
  }

  return (
    <Screen>
      <PageHeader title={greeting(data.profile.name, today.getHours())} subtitle="Choose a length and begin when you're ready." />

      <Columns
        left={
          <Card>
            <Heading>Length</Heading>
            <Choice<LengthChoice>
              options={[...PRESETS.map((m) => ({ label: `${m} min`, value: m as LengthChoice })), { label: 'Custom', value: 'custom' }]}
              value={choice}
              onChange={setChoice}
            />
            {choice === 'custom' ? (
              <>
                <TextField
                  value={customText}
                  onChangeText={setCustomText}
                  keyboardType="number-pad"
                  maxLength={2}
                  placeholder="Minutes (1 to 60)"
                  accessibilityLabel="Custom length in minutes"
                />
                {customText !== '' && minutes === null ? (
                  <ErrorText>Enter a whole number of minutes from 1 to 60.</ErrorText>
                ) : null}
              </>
            ) : null}
          </Card>
        }
        right={
          <Card>
            <Heading>Options</Heading>
            <Row label="Written guide" icon="text-box-outline">
              <Toggle label="Written guide" value={guide} onChange={setGuide} />
            </Row>
            <Row label="Bells" icon="bell-outline">
              <Toggle label="Bells" value={bells} onChange={setBells} />
            </Row>
            {hasMix ? (
              <Row label="Use my current mix" icon="music-note">
                <Toggle label="Use my current mix" value={withMix} onChange={setWithMix} />
              </Row>
            ) : null}
          </Card>
        }
      />

      <Button label="Start" icon="play" onPress={start} disabled={minutes === null || starting} />
    </Screen>
  );
}
