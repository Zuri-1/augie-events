// Focused screens with a back arrow and no phone tab bar: an event post,
// New post and Admin. Desktop still shows the sidebar.
import { AppShell } from "@/components/shell/AppShell";
import { CatalogProvider } from "@/components/data/CatalogProvider";
import { getCatalog } from "@/lib/catalog";

export default async function FocusLayout({ children }: { children: React.ReactNode }) {
  return (
    <CatalogProvider catalog={await getCatalog()}>
      <AppShell phoneTabs={false}>{children}</AppShell>
    </CatalogProvider>
  );
}
