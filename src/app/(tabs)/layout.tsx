// Screens that show the phone tab bar: Feed, Explore, Calendar, Alerts, Me,
// and the club and IM pages you reach from Explore.
import { AppShell } from "@/components/shell/AppShell";
import { CatalogProvider } from "@/components/data/CatalogProvider";
import { getCatalog } from "@/lib/catalog";

export default async function TabsLayout({ children }: { children: React.ReactNode }) {
  return (
    <CatalogProvider catalog={await getCatalog()}>
      <AppShell>{children}</AppShell>
    </CatalogProvider>
  );
}
