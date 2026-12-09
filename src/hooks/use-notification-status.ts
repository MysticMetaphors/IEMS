import { configureNotifications, syncNotifications } from "@/lib/utils/notifications";
import { useFocusEffect } from "expo-router";
import * as Notifications from "expo-notifications";
import { useCallback, useEffect, useState } from "react";
import { AppState, Linking } from "react-native";

/** null = still reading, on = allowed, off = can be asked for, blocked = only the system settings can change it */
export type NotificationStatus = "on" | "off" | "blocked" | null;

/**
 * Whether the phone lets IEMS send notifications, kept up to date when the
 * screen is shown again and when the app returns from the system settings.
 */
export function useNotificationStatus() {
  const [status, setStatus] = useState<NotificationStatus>(null);

  const read = useCallback(async () => {
    const permission = await Notifications.getPermissionsAsync();
    setStatus(permission.granted ? "on" : permission.canAskAgain ? "off" : "blocked");
  }, []);

  useFocusEffect(
    useCallback(() => {
      void read();
    }, [read]),
  );

  useEffect(() => {
    const subscription = AppState.addEventListener("change", (next) => {
      if (next === "active") void read();
    });
    return () => subscription.remove();
  }, [read]);

  /** Asks for permission (or opens the system settings when it can no longer be asked) and plans the reminders. */
  const enable = useCallback(async () => {
    if (status === "blocked") {
      await Linking.openSettings();
      return;
    }

    const granted = await configureNotifications();
    if (granted) await syncNotifications();
    await read();
  }, [status, read]);

  return { status, enable };
}
