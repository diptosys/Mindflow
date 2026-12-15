import AsyncStorage from '@react-native-async-storage/async-storage';
import { act, fireEvent, renderRouter, screen, waitFor } from 'expo-router/testing-library';
import { pickBackupText } from '../src/features/backup/backupIo';
import { backupText, IMPORT_ERROR_MESSAGES } from '../src/features/backup/backup';
import { confirm, notify } from '../src/ui/dialog';
import { defaultData } from '../src/storage/defaults';
import { STORAGE_KEY } from '../src/storage/store';
import type { AppData } from '../src/storage/types';

jest.mock('../src/features/backup/backupIo', () => ({
  exportBackup: jest.fn(async () => undefined),
  pickBackupText: jest.fn(),
}));
jest.mock('../src/ui/dialog', () => ({ confirm: jest.fn(), notify: jest.fn() }));

const pick = jest.mocked(pickBackupText);
const ask = jest.mocked(confirm);
const tell = jest.mocked(notify);

function dataNamed(name: string): AppData {
  const data = defaultData();
  data.profile.name = name;
  data.settings.defaultLength = 15;
  return data;
}

async function savedName(): Promise<string> {
  const raw = await AsyncStorage.getItem(STORAGE_KEY);
  return raw === null ? '' : (JSON.parse(raw) as AppData).profile.name;
}

beforeEach(() => {
  pick.mockReset();
  ask.mockReset();
  tell.mockReset();
});

describe('Profile', () => {
  it('uses the name in the Practice greeting', async () => {
    await renderRouter('./app', { initialUrl: '/profile' });
    const box = await screen.findByLabelText('Your name');
    await fireEvent.changeText(box, 'Dipto');
    await fireEvent(box, 'blur');
    await fireEvent.press(screen.getAllByText('Practice')[0]);
    expect(await screen.findByText(/, Dipto$/)).toBeTruthy();
  });

  it('shows the backup buttons and sound credits', async () => {
    await renderRouter('./app', { initialUrl: '/profile' });
    expect(await screen.findByText('Export backup')).toBeTruthy();
    expect(screen.getByText('Import backup')).toBeTruthy();
    expect(screen.getByText('Sound credits')).toBeTruthy();
  });

  it('uses the default length from Profile on the Practice tab', async () => {
    // Open Practice first, so the test shows it follows a change made while it was open.
    await renderRouter('./app', { initialUrl: '/' });
    expect(await screen.findByText('Start')).toBeTruthy();
    await fireEvent.press(screen.getAllByText('Profile')[0]);
    await fireEvent.press(await screen.findByText('15 min'));
    await fireEvent.press(screen.getAllByText('Practice')[0]);
    await fireEvent.press(await screen.findByText('Start'));
    expect(await screen.findByText('15:00')).toBeTruthy();
  });

  describe('import', () => {
    // Before each import test, the device has saved data with the name "Before".
    beforeEach(async () => {
      await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(dataNamed('Before')));
    });

    async function openProfileAndImport() {
      await renderRouter('./app', { initialUrl: '/profile' });
      expect((await screen.findByLabelText('Your name')).props.value).toBe('Before');
      await fireEvent.press(screen.getByText('Import backup'));
      // Let the import finish (pick, check, confirm) before the test looks at the result.
      await act(async () => {});
    }

    it('replaces everything after a confirmed import of a valid backup', async () => {
      pick.mockResolvedValue(backupText(dataNamed('Imported'), new Date()));
      ask.mockResolvedValue(true);
      await openProfileAndImport();
      await waitFor(() => expect(screen.getByLabelText('Your name').props.value).toBe('Imported'));
      expect(ask).toHaveBeenCalledWith('Replace everything?', expect.stringContaining('your name'), 'Replace');
      await act(async () => {});
      expect(await savedName()).toBe('Imported');
    });

    it('changes nothing when the confirmation is declined', async () => {
      pick.mockResolvedValue(backupText(dataNamed('Imported'), new Date()));
      ask.mockResolvedValue(false);
      await openProfileAndImport();
      await waitFor(() => expect(ask).toHaveBeenCalled());
      expect(screen.getByLabelText('Your name').props.value).toBe('Before');
      expect(await savedName()).toBe('Before');
    });

    it('changes nothing when the file pick is cancelled', async () => {
      pick.mockResolvedValue(null);
      await openProfileAndImport();
      await waitFor(() => expect(pick).toHaveBeenCalled());
      expect(ask).not.toHaveBeenCalled();
      expect(screen.getByLabelText('Your name').props.value).toBe('Before');
      expect(await savedName()).toBe('Before');
    });

    it('says why an invalid file was turned away and changes nothing', async () => {
      pick.mockResolvedValue(JSON.stringify({ app: 'something-else' }));
      await openProfileAndImport();
      await waitFor(() => expect(tell).toHaveBeenCalledWith("Couldn't import", IMPORT_ERROR_MESSAGES.notOurs));
      expect(ask).not.toHaveBeenCalled();
      expect(screen.getByLabelText('Your name').props.value).toBe('Before');
      expect(await savedName()).toBe('Before');
    });
  });
});
