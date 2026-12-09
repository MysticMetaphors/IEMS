import { readBackup } from "@/db/backup";
import { File, Paths } from "expo-file-system";
import * as Sharing from "expo-sharing";
import { backupFileName } from "./format";

export type ShareBackupResult = "shared" | "unavailable";

/**
 * Writes a backup file and opens the system share sheet, so the teacher
 * chooses where it goes (Files, Drive, email, ...). Nothing leaves the device
 * unless they pick a destination.
 */
export async function shareBackup(now: Date = new Date()): Promise<ShareBackupResult> {
  if (!(await Sharing.isAvailableAsync())) return "unavailable";

  const backup = await readBackup(now);

  const file = new File(Paths.cache, backupFileName(now));
  file.create({ overwrite: true });
  file.write(JSON.stringify(backup, null, 2));

  await Sharing.shareAsync(file.uri, {
    mimeType: "application/json",
    dialogTitle: "Save IEMS backup",
    UTI: "public.json",
  });

  return "shared";
}
