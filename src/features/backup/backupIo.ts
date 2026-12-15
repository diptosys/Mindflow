import { Platform } from 'react-native';
import * as DocumentPicker from 'expo-document-picker';
import * as Sharing from 'expo-sharing';
import { File as FsFile, Paths } from 'expo-file-system';
import type { AppData } from '../../storage/types';
import { backupFileName, backupText } from './backup';

/** Saves a backup: a download on the web, the share sheet on Android. */
export async function exportBackup(data: AppData): Promise<void> {
  const now = new Date();
  const name = backupFileName(now);
  const text = backupText(data, now);

  if (Platform.OS === 'web') {
    const url = URL.createObjectURL(new Blob([text], { type: 'application/json' }));
    const a = document.createElement('a');
    a.href = url;
    a.download = name;
    document.body.appendChild(a);
    a.click();
    a.remove();
    // Some browsers start the download after click() returns, so the address is freed a moment later.
    setTimeout(() => URL.revokeObjectURL(url), 0);
    return;
  }

  const file = new FsFile(Paths.cache, name);
  file.create({ overwrite: true });
  await file.write(text);
  await Sharing.shareAsync(file.uri, { mimeType: 'application/json', dialogTitle: 'Save your backup' });
}

/** Backups are far smaller than this, so a bigger file isn't read at all. */
export const MAX_BACKUP_BYTES = 5 * 1024 * 1024;

/** Text that parseBackup turns away as not a backup from this app. */
const NOT_A_BACKUP_TEXT = '{}';

/**
 * Lets the person pick a backup file. Resolves to its text, or null if they cancelled.
 * A file over MAX_BACKUP_BYTES resolves to text that parseBackup turns away as "notOurs", without reading it.
 */
export async function pickBackupText(): Promise<string | null> {
  // Android file pickers often don't tag .json files as JSON, so any file is allowed and the content is checked instead.
  const result = await DocumentPicker.getDocumentAsync({ type: '*/*', copyToCacheDirectory: true });
  if (result.canceled) return null;
  const asset = result.assets[0];
  if (asset.size !== undefined && asset.size > MAX_BACKUP_BYTES) return NOT_A_BACKUP_TEXT;
  if (Platform.OS === 'web' && asset.file) return asset.file.text();
  return new FsFile(asset.uri).text();
}
