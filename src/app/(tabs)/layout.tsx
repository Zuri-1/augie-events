// Screens that show the phone tab bar: Feed, Explore, Calendar, Alerts, Me,
// and the club and IM pages you reach from Explore.
import { AppShell } from "@/components/shell/AppShell";

export default function TabsLayout({ children }: { children: React.ReactNode }) {
  return <AppShell>{children}</AppShell>;
}
