import Modal from "@/components/ui/modal";
import { SettingsRow, SettingsSection } from "@/components/ui/settings-section";
import { useNotificationStatus } from "@/hooks/use-notification-status";
import { useAuth } from "@/lib/auth/auth-context";
import { shareBackup } from "@/lib/backup/share-backup";
import { errorMessage } from "@/lib/utils/error-message";
import { REMINDER_MINUTES } from "@/lib/utils/notifications";
import Constants from "expo-constants";
import { useState } from "react";
import { Pressable, ScrollView, Text, View } from "react-native";

const NOTIFICATION_VALUE = { on: "On", off: "Off", blocked: "Blocked" } as const;

export default function Settings() {
  const { state, signOut } = useAuth();
  const user = state?.user;
  const notifications = useNotificationStatus();

  const [exporting, setExporting] = useState(false);
  const [exportMessage, setExportMessage] = useState<string | null>(null);

  const [confirmLogout, setConfirmLogout] = useState(false);
  const [loggingOut, setLoggingOut] = useState(false);
  const [logoutError, setLogoutError] = useState<string | null>(null);

  const exportData = async () => {
    setExporting(true);
    setExportMessage(null);
    try {
      const result = await shareBackup();
      if (result === "unavailable") setExportMessage("Sharing isn't available on this device.");
    } catch (error) {
      setExportMessage(`Couldn't create the backup. ${errorMessage(error)}`);
    } finally {
      setExporting(false);
    }
  };

  const logOut = async () => {
    setLoggingOut(true);
    setLogoutError(null);
    try {
      // The root layout moves to the login screen once the session is gone.
      await signOut();
    } catch (error) {
      setLogoutError(errorMessage(error));
      setLoggingOut(false);
    }
  };

  const reminderText = REMINDER_MINUTES.map((m) => `${m} min`).join(" and ");

  return (
    <>
      <ScrollView
        className="flex-1 bg-white"
        showsVerticalScrollIndicator={false}
        contentContainerClassName="gap-[18px] pb-[200px]"
      >
        <SettingsSection title="Account">
          <SettingsRow label="Name" value={user?.name ?? "—"} />
          <SettingsRow label="Email" value={user?.email ?? "—"} divider />
        </SettingsSection>

        <SettingsSection title="Notifications">
          <SettingsRow
            label="Class reminders"
            description={
              notifications.status === "blocked"
                ? "Turned off in your phone's settings. Open them to allow notifications."
                : `Reminders ${reminderText} before a class starts, and alerts for forgotten attendance.`
            }
            value={notifications.status ? NOTIFICATION_VALUE[notifications.status] : undefined}
          />
          {notifications.status === "off" || notifications.status === "blocked" ? (
            <SettingsRow
              divider
              label={notifications.status === "blocked" ? "Open phone settings" : "Turn on notifications"}
              onPress={() => void notifications.enable()}
              actionLabel={notifications.status === "blocked" ? "Open" : "Turn on"}
            />
          ) : null}
        </SettingsSection>

        <SettingsSection title="Data">
          <SettingsRow
            label="Export backup"
            description="Saves your students, classes, schedule and attendance to a file you choose where to keep. The file isn't encrypted, so store it somewhere private."
            onPress={() => void exportData()}
            actionLabel={exporting ? "Preparing…" : "Export"}
            disabled={exporting}
          />
        </SettingsSection>
        {exportMessage ? (
          <Text accessibilityLiveRegion="polite" className="-mt-[10px] font-inter text-[10px] text-red-600">
            {exportMessage}
          </Text>
        ) : null}

        <SettingsSection title="Session">
          <SettingsRow
            label="Log out"
            description="You can sign back in with your email and password. Your data stays on this device."
            onPress={() => {
              setLogoutError(null);
              setConfirmLogout(true);
            }}
            actionLabel="Log out"
            destructive
          />
        </SettingsSection>

        <SettingsSection title="About">
          <SettingsRow label="Version" value={Constants.expoConfig?.version ?? "—"} />
        </SettingsSection>
      </ScrollView>

      <Modal
        visible={confirmLogout}
        onClose={() => (loggingOut ? undefined : setConfirmLogout(false))}
        dismissOnBackdrop={!loggingOut}
        title="Log out?"
        description="You'll need your email and password to get back in."
        footer={
          <>
            <Pressable
              disabled={loggingOut}
              onPress={() => setConfirmLogout(false)}
              className="rounded-[12px] border border-border bg-card px-[16px] py-[10px]"
            >
              <Text className="font-inter-semibold text-[12px]">Cancel</Text>
            </Pressable>
            <Pressable
              disabled={loggingOut}
              onPress={() => void logOut()}
              className="rounded-[12px] bg-foreground px-[16px] py-[10px]"
            >
              <Text className="font-inter-semibold text-[12px] text-white">
                {loggingOut ? "Logging out…" : "Log out"}
              </Text>
            </Pressable>
          </>
        }
      >
        {logoutError ? (
          <View>
            <Text className="font-inter text-[12px] text-red-600">{logoutError}</Text>
          </View>
        ) : null}
      </Modal>
    </>
  );
}
