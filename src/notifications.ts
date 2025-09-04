import type { SevereAlert } from "./types";

/**
 * Ask the browser for notification permission if needed.
 */
export async function ensureNotificationPermission(): Promise<boolean> {
  if (!("Notification" in window)) return false;
  if (Notification.permission === "granted") return true;

  if (Notification.permission !== "denied") {
    const res = await Notification.requestPermission();
    return res === "granted";
  }
  return false;
}

/**
 * Show a browser notification for severe weather alerts.
 */
export function notifySevereAlerts(alerts: SevereAlert[], locName: string) {
  if (!("Notification" in window)) return;
  if (Notification.permission !== "granted") return;
  if (!alerts.length) return;

  const first = alerts[0];
  new Notification(`⚠️ Weather Alert: ${locName}`, {
    body: `${first.event}${
      first.severity ? " — " + first.severity : ""
    }`,
    tag: `alert-${locName}`,
  });
}
