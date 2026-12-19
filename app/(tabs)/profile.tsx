import { useState } from 'react';
import { Linking } from 'react-native';
import Constants from 'expo-constants';
import { Body, Button, Caption, Card, Choice, Columns, Heading, PageHeader, Row, Screen, TextField, Toggle } from '../../src/ui/components';
import { useAppData } from '../../src/storage/DataProvider';
import { confirm, notify } from '../../src/ui/dialog';
import { APP_NAME, AUTHOR_NAME, LINKEDIN_URL, REPO_URL, SUPPORT_URL, WEBSITE_URL } from '../../src/config';
import { exportBackup, pickBackupText } from '../../src/features/backup/backupIo';
import { IMPORT_ERROR_MESSAGES, parseBackup } from '../../src/features/backup/backup';
import { mixPlayer } from '../../src/features/sounds/mixPlayerInstance';
import { knownOnly } from '../../src/features/sounds/mix';
import { BELL, SOUNDS, SOUND_IDS } from '../../src/features/sounds/catalog';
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
  const { data, update, replaceAll } = useAppData();
  const [name, setName] = useState(data.profile.name);
  const [busy, setBusy] = useState(false);

  // Keeps the box in step after an import replaces everything.
  const [seenName, setSeenName] = useState(data.profile.name);
  if (data.profile.name !== seenName) {
    setSeenName(data.profile.name);
    setName(data.profile.name);
  }

  const setSettings = (patch: Partial<typeof data.settings>) =>
    update((d) => ({ ...d, settings: { ...d.settings, ...patch } }));

  async function onExport() {
    setBusy(true);
    try {
      await exportBackup(data);
    } catch {
      notify("Couldn't create the backup", 'Please try again.');
    } finally {
      setBusy(false);
    }
  }

  async function onImport() {
    setBusy(true);
    try {
      const text = await pickBackupText();
      if (text === null) return;
      const parsed = parseBackup(text);
      if (!parsed.ok) {
        notify("Couldn't import", IMPORT_ERROR_MESSAGES[parsed.reason]);
        return;
      }
      const ok = await confirm(
        'Replace everything?',
        'Importing replaces your name and all your goals, history, mix and settings on this device with the ones in the backup.',
        'Replace',
      );
      if (!ok) return;
      replaceAll(parsed.data);
      mixPlayer.stop();
      mixPlayer.apply(knownOnly(parsed.data.lastMix, SOUND_IDS));
      notify('Import complete', 'Your backup has been restored.');
    } catch {
      notify("Couldn't import", "This file can't be read. Nothing was changed.");
    } finally {
      setBusy(false);
    }
  }

  const version = Constants.expoConfig?.version ?? '';

  return (
    <Screen>
      <PageHeader title="Profile" />

      <Columns
        left={
          <>
            <Card>
              <Heading>Your name</Heading>
              <TextField
                value={name}
                onChangeText={setName}
                onEndEditing={() => update((d) => ({ ...d, profile: { ...d.profile, name: name.trim() } }))}
                onBlur={() => update((d) => ({ ...d, profile: { ...d.profile, name: name.trim() } }))}
                placeholder="Used in your greeting"
                maxLength={40}
                accessibilityLabel="Your name"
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
                <Toggle
                  label="Bells on by default"
                  value={data.settings.bellsOn}
                  onChange={(bellsOn) => setSettings({ bellsOn })}
                />
              </Row>
            </Card>
          </>
        }
        right={
          <>
            <Card>
              <Heading>Backup</Heading>
              <Body muted>
                Your data stays on this device. Save a backup file to move it to another device or keep it safe.
              </Body>
              <Button label="Export backup" icon="export" onPress={onExport} disabled={busy} />
              <Button label="Import backup" icon="import" kind="danger" onPress={onImport} disabled={busy} />
            </Card>

            <Card>
              <Heading>Sound credits</Heading>
              {SOUNDS.map((s) => (
                <Caption key={s.id}>{s.credit}</Caption>
              ))}
              <Caption>{BELL.credit}</Caption>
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
              <Body muted>Made by {AUTHOR_NAME}</Body>
              <Button label="LinkedIn" icon="linkedin" kind="secondary" onPress={() => Linking.openURL(LINKEDIN_URL)} />
              <Button label="Website" icon="web" kind="secondary" onPress={() => Linking.openURL(WEBSITE_URL)} />
            </Card>
          </>
        }
      />
    </Screen>
  );
}
