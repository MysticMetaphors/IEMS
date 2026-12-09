/**
 * The shape of a backup file and the pure helpers around it. Nothing here
 * touches the database or the file system, so it can be unit tested.
 */

/** Tables that hold the teacher's data. Accounts (and password hashes) are never included. */
export const BACKUP_TABLES = [
  "students",
  "classes",
  "class_enrollments",
  "class_sessions",
  "attendance",
] as const;

export type BackupTable = (typeof BACKUP_TABLES)[number];
export type BackupRow = Record<string, unknown>;

export const BACKUP_FORMAT_VERSION = 1;

export type Backup = {
  app: "IEMS";
  /** Layout of this file. Bumped if the file structure itself ever changes. */
  format_version: typeof BACKUP_FORMAT_VERSION;
  /** Database schema the rows were read from (see migrations.ts). */
  schema_version: number;
  exported_at: string;
  counts: Record<BackupTable, number>;
  tables: Record<BackupTable, BackupRow[]>;
};

export function buildBackup(
  tables: Record<BackupTable, BackupRow[]>,
  { now, schemaVersion }: { now: Date; schemaVersion: number },
): Backup {
  const counts = {} as Record<BackupTable, number>;
  for (const table of BACKUP_TABLES) {
    counts[table] = tables[table].length;
  }

  return {
    app: "IEMS",
    format_version: BACKUP_FORMAT_VERSION,
    schema_version: schemaVersion,
    exported_at: now.toISOString(),
    counts,
    tables,
  };
}

const pad = (n: number) => String(n).padStart(2, "0");

/** iems-backup-2026-12-09.json, using the teacher's local date. */
export function backupFileName(now: Date): string {
  return `iems-backup-${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}.json`;
}
