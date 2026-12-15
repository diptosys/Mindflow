import { backupText, backupFileName, parseBackup, makeBackup, SCHEMA_VERSION } from './backup';
import { defaultData } from '../../storage/defaults';

const now = new Date(2026, 11, 15, 20, 30);

function sampleData() {
  const data = defaultData();
  data.profile.name = 'Dipto';
  data.sessions.push({ id: 's1', startedAt: '2026-12-15T07:00:00.000Z', plannedMinutes: 10, actualMinutes: 10, completed: true });
  return data;
}

describe('backup', () => {
  it('round-trips: export then import gives the same data', () => {
    const data = sampleData();
    expect(parseBackup(backupText(data, now))).toEqual({ ok: true, data });
  });

  it('writes the header', () => {
    const file = makeBackup(sampleData(), now);
    expect(file.app).toBe('mindfulness-app');
    expect(file.schemaVersion).toBe(SCHEMA_VERSION);
    expect(file.exportedAt).toBe(now.toISOString());
  });

  it('names the file with the local date', () => {
    expect(backupFileName(now)).toBe('mindfulness-backup-2026-12-15.json');
  });

  it('turns away text that is not JSON', () => {
    expect(parseBackup('{oops')).toEqual({ ok: false, reason: 'notJson' });
  });

  it('turns away JSON from another app', () => {
    expect(parseBackup(JSON.stringify({ app: 'other', schemaVersion: 1, data: {} }))).toEqual({ ok: false, reason: 'notOurs' });
    expect(parseBackup('[1,2]')).toEqual({ ok: false, reason: 'notOurs' });
  });

  it('turns away a newer schema version', () => {
    const file = { ...makeBackup(sampleData(), now), schemaVersion: SCHEMA_VERSION + 1 };
    expect(parseBackup(JSON.stringify(file))).toEqual({ ok: false, reason: 'tooNew' });
  });

  it('turns away a backup with damaged data', () => {
    const file: any = makeBackup(sampleData(), now);
    file.data.goals = 'nope';
    expect(parseBackup(JSON.stringify(file))).toEqual({ ok: false, reason: 'invalid' });
  });

  it('turns away a missing schema version', () => {
    const file: any = makeBackup(sampleData(), now);
    delete file.schemaVersion;
    expect(parseBackup(JSON.stringify(file))).toEqual({ ok: false, reason: 'invalid' });
  });
});
