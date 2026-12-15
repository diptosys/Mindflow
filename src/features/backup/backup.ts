import type { AppData } from '../../storage/types';
import { isAppData } from '../../storage/validate';

export const BACKUP_APP_ID = 'mindfulness-app';
export const SCHEMA_VERSION = 1;

export interface BackupFile {
  app: typeof BACKUP_APP_ID;
  schemaVersion: number;
  exportedAt: string;
  data: AppData;
}

export type ParseResult =
  | { ok: true; data: AppData }
  | { ok: false; reason: 'notJson' | 'notOurs' | 'tooNew' | 'invalid' };

/**
 * Upgrades data from an older schema version to the next one.
 * Key N upgrades version N to version N + 1. Version 1 is the first, so there are none yet.
 */
const MIGRATIONS: Record<number, (data: unknown) => unknown> = {};

export function makeBackup(data: AppData, now: Date): BackupFile {
  return { app: BACKUP_APP_ID, schemaVersion: SCHEMA_VERSION, exportedAt: now.toISOString(), data };
}

export function backupText(data: AppData, now: Date): string {
  return JSON.stringify(makeBackup(data, now), null, 2);
}

/** e.g. mindfulness-backup-2026-12-15.json, using the local date. */
export function backupFileName(now: Date): string {
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `mindfulness-backup-${y}-${m}-${d}.json`;
}

export function parseBackup(text: string): ParseResult {
  let parsed: unknown;
  try {
    parsed = JSON.parse(text);
  } catch {
    return { ok: false, reason: 'notJson' };
  }
  if (typeof parsed !== 'object' || parsed === null || (parsed as { app?: unknown }).app !== BACKUP_APP_ID) {
    return { ok: false, reason: 'notOurs' };
  }
  const file = parsed as { schemaVersion?: unknown; data?: unknown };
  const version = file.schemaVersion;
  if (typeof version !== 'number' || !Number.isInteger(version) || version < 1) {
    return { ok: false, reason: 'invalid' };
  }
  if (version > SCHEMA_VERSION) return { ok: false, reason: 'tooNew' };
  let data = file.data;
  for (let v = version; v < SCHEMA_VERSION; v++) {
    const step = MIGRATIONS[v];
    if (!step) return { ok: false, reason: 'invalid' };
    data = step(data);
  }
  return isAppData(data) ? { ok: true, data } : { ok: false, reason: 'invalid' };
}

export const IMPORT_ERROR_MESSAGES: Record<Exclude<ParseResult, { ok: true }>['reason'], string> = {
  notJson: "This file can't be read. It may be damaged. Nothing was changed.",
  notOurs: "This file isn't a backup from this app. Nothing was changed.",
  tooNew: 'This backup comes from a newer version of the app. Update the app, then try again. Nothing was changed.',
  invalid: "This backup is incomplete or damaged. Nothing was changed.",
};
