import * as DocumentPicker from 'expo-document-picker';
import { File as FsFile } from 'expo-file-system';
import { MAX_BACKUP_BYTES, pickBackupText } from './backupIo';
import { parseBackup } from './backup';

jest.mock('expo-document-picker', () => ({ getDocumentAsync: jest.fn() }));
jest.mock('expo-sharing', () => ({ shareAsync: jest.fn() }));
jest.mock('expo-file-system', () => ({
  Paths: { cache: 'cache' },
  File: jest.fn().mockImplementation(() => ({ text: jest.fn(async () => 'file text') })),
}));

const getDocument = jest.mocked(DocumentPicker.getDocumentAsync);

function picked(size: number) {
  return {
    canceled: false,
    assets: [{ uri: 'file:///backup.json', name: 'backup.json', size, lastModified: 0 }],
  } as unknown as DocumentPicker.DocumentPickerResult;
}

beforeEach(() => jest.clearAllMocks());

describe('pickBackupText', () => {
  it('resolves to null when the pick is cancelled', async () => {
    getDocument.mockResolvedValue({ canceled: true, assets: null } as DocumentPicker.DocumentPickerResult);
    expect(await pickBackupText()).toBeNull();
  });

  it('reads a file of normal size', async () => {
    getDocument.mockResolvedValue(picked(2000));
    expect(await pickBackupText()).toBe('file text');
  });

  it('does not read a file over 5 MB and turns it away as not a backup', async () => {
    getDocument.mockResolvedValue(picked(MAX_BACKUP_BYTES + 1));
    const text = await pickBackupText();
    expect(FsFile).not.toHaveBeenCalled();
    expect(text).not.toBeNull();
    expect(parseBackup(text as string)).toEqual({ ok: false, reason: 'notOurs' });
  });
});
