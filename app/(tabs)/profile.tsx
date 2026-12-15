import { useState } from 'react';
import { Linking, Switch, TextInput } from 'react-native';
import Constants from 'expo-constants';
import { Body, Button, Card, Choice, Heading, Row, Screen, Title } from '../../src/ui/components';
import { useColors } from '../../src/theme/colors';
import { useAppData } from '../../src/storage/DataProvider';
import { APP_NAME, REPO_URL, SUPPORT_URL } from '../../src/config';
import { BELL, SOUNDS } from '../../src/features/sounds/catalog';
import type { ThemeChoice, WeekStart } from '../../src/storage/types';

const THEMES: { label: string; value: ThemeChoice }[] = [
  { label: 'Follow phone', value: 'system' },
  { label: 'Light', value: 'light' },
  { label: 'Dark', value: 'dark' },
];
const WEEK_STARTS: { label: string; value: WeekStart }[] = [
  { label: 'Saturday', value: 6 },
  { label: 'Sunday', value: 0 },
  { label: 'Monday', value: 1 },
];
const LENGTHS = [5, 10, 15, 20].map((m) => ({ label: `${m} min`, value: m }));

export default function ProfileScreen() {
  const { data, update } = useAppData();
  const c = useColors();
  const [name, setName] = useState(data.profile.name);

  const setSettings = (patch: Partial<typeof data.settings>) =>
    update((d) => ({ ...d, settings: { ...d.settings, ...patch } }));

  const version = Constants.expoConfig?.version ?? '';

  return (
    <Screen>
      <Title>Profile</Title>

      <Card>
        <Heading>Your name</Heading>
        <TextInput
          value={name}
          onChangeText={setName}
          onEndEditing={() => update((d) => ({ ...d, profile: { ...d.profile, name: name.trim() } }))}
          onBlur={() => update((d) => ({ ...d, profile: { ...d.profile, name: name.trim() } }))}
          placeholder="Used in your greeting"
          placeholderTextColor={c.muted}
          maxLength={40}
          accessibilityLabel="Your name"
          style={{ borderWidth: 1, borderColor: c.border, borderRadius: 10, padding: 10, color: c.text }}
        />
      </Card>

      <Card>
        <Heading>Appearance</Heading>
        <Choice options={THEMES} value={data.settings.theme} onChange={(theme) => setSettings({ theme })} />
        <Heading>Week starts on</Heading>
        <Choice options={WEEK_STARTS} value={data.settings.weekStart} onChange={(weekStart) => setSettings({ weekStart })} />
      </Card>

      <Card>
        <Heading>Default session length</Heading>
        <Choice
          options={LENGTHS}
          value={LENGTHS.some((l) => l.value === data.settings.defaultLength) ? data.settings.defaultLength : null}
          onChange={(defaultLength) => setSettings({ defaultLength })}
        />
        <Row label="Bells on by default">
          <Switch
            value={data.settings.bellsOn}
            onValueChange={(bellsOn) => setSettings({ bellsOn })}
            accessibilityLabel="Bells on by default"
          />
        </Row>
      </Card>

      <Card>
        <Heading>Sound credits</Heading>
        {SOUNDS.map((s) => (
          <Body key={s.id} muted>
            {s.credit}
          </Body>
        ))}
        <Body muted>{BELL.credit}</Body>
      </Card>

      {SUPPORT_URL ? (
        <Card>
          <Heading>Support the developer</Heading>
          <Body muted>{APP_NAME} is free, with no ads. If it helps you, you can support it with an optional gift.</Body>
          <Button label="Open the support page" kind="secondary" onPress={() => Linking.openURL(SUPPORT_URL as string)} />
        </Card>
      ) : null}

      <Card>
        <Heading>About</Heading>
        <Body muted>
          {APP_NAME}
          {version ? ` ${version}` : ''}. Free and open source under the MIT License.
        </Body>
        {REPO_URL ? <Button label="Source code" kind="secondary" onPress={() => Linking.openURL(REPO_URL as string)} /> : null}
      </Card>
    </Screen>
  );
}
