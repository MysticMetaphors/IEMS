import { buildBackup, type Backup, type BackupRow, type BackupTable } from "@/lib/backup/format";
import { getDatabase } from "./index";
import { LATEST_SCHEMA_VERSION } from "./migrations";

/*
  Deleted rows are soft deleted (deleted_at is set), and they are left out of a
  backup: a student the teacher removed should not come back in an export.
  Rows that point at a removed student, class or session are left out as well,
  so every reference inside the file resolves to a row that is in the file.
*/
const LIVE_STUDENTS = "SELECT id FROM students WHERE deleted_at IS NULL";
const LIVE_CLASSES = "SELECT id FROM classes WHERE deleted_at IS NULL";
const LIVE_SESSIONS = `SELECT id FROM class_sessions
  WHERE deleted_at IS NULL AND class_id IN (${LIVE_CLASSES})`;

const QUERIES: Record<BackupTable, string> = {
  students: `SELECT * FROM students WHERE deleted_at IS NULL ORDER BY created_at, id`,
  classes: `SELECT * FROM classes WHERE deleted_at IS NULL ORDER BY created_at, id`,
  class_enrollments: `SELECT * FROM class_enrollments
    WHERE deleted_at IS NULL
      AND student_id IN (${LIVE_STUDENTS})
      AND class_id IN (${LIVE_CLASSES})
    ORDER BY created_at, id`,
  class_sessions: `SELECT * FROM class_sessions
    WHERE deleted_at IS NULL AND class_id IN (${LIVE_CLASSES})
    ORDER BY starts_at, id`,
  attendance: `SELECT * FROM attendance
    WHERE deleted_at IS NULL
      AND session_id IN (${LIVE_SESSIONS})
      AND student_id IN (${LIVE_STUDENTS})
    ORDER BY created_at, id`,
};

/** Reads everything worth backing up in one transaction, so the tables agree with each other. */
export async function readBackup(now: Date = new Date()): Promise<Backup> {
  const db = await getDatabase();
  const tables = {} as Record<BackupTable, BackupRow[]>;

  await db.withTransactionAsync(async () => {
    for (const table of Object.keys(QUERIES) as BackupTable[]) {
      tables[table] = await db.getAllAsync<BackupRow>(QUERIES[table]);
    }
  });

  return buildBackup(tables, { now, schemaVersion: LATEST_SCHEMA_VERSION });
}
