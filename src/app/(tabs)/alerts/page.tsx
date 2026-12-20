// ALERTS (/alerts, desktop sidebar only)
// Why it exists: deadlines are the part of the old emails that actually
// mattered. Alerts keeps the "closes tomorrow" and "new post from a club you
// follow" nudges in one list, so nothing important hides in the feed.
import { AlertsView } from "@/components/screens/AlertsView";

export default function AlertsPage() {
  return <AlertsView />;
}
