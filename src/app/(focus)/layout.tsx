// Focused screens with a back arrow and no phone tab bar: an event post,
// New post and Admin. Desktop still shows the sidebar.
import { AppShell } from "@/components/shell/AppShell";

export default function FocusLayout({ children }: { children: React.ReactNode }) {
  return <AppShell phoneTabs={false}>{children}</AppShell>;
}
