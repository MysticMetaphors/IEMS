import { BACKUP_TABLES, backupFileName, buildBackup, type BackupRow, type BackupTable } from '@/lib/backup/format';

const emptyTables = () =>
  Object.fromEntries(BACKUP_TABLES.map((table) => [table, [] as BackupRow[]])) as Record<BackupTable, BackupRow[]>;

describe('buildBackup', () => {
  const now = new Date('2026-12-09T09:30:00.000Z');

  it('describes the file so a later restore can check what it is reading', () => {
    const backup = buildBackup(emptyTables(), { now, schemaVersion: 3 });

    expect(backup).toMatchObject({
      app: 'IEMS',
      format_version: 1,
      schema_version: 3,
      exported_at: '2026-12-09T09:30:00.000Z',
    });
  });

  it('counts the rows of every table', () => {
    const tables = emptyTables();
    tables.students = [{ id: 's1' }, { id: 's2' }];
    tables.attendance = [{ id: 'a1' }];

    const backup = buildBackup(tables, { now, schemaVersion: 3 });

    expect(backup.counts).toEqual({
      students: 2,
      classes: 0,
      class_enrollments: 0,
      class_sessions: 0,
      attendance: 1,
    });
    expect(backup.tables.students).toBe(tables.students);
  });

  it('never includes account tables', () => {
    const backup = buildBackup(emptyTables(), { now, schemaVersion: 3 });

    expect(Object.keys(backup.tables)).not.toContain('users');
    expect(Object.keys(backup.tables)).not.toContain('auth_session');
    expect(JSON.stringify(backup)).not.toMatch(/password/);
  });
});

describe('backupFileName', () => {
  it('uses the local date', () => {
    expect(backupFileName(new Date(2026, 11, 9, 23, 59))).toBe('iems-backup-2026-12-09.json');
  });

  it('pads single digit months and days', () => {
    expect(backupFileName(new Date(2027, 0, 5))).toBe('iems-backup-2027-01-05.json');
  });
});
