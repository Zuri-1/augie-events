// ADMIN (/admin, Director only)
// Why it exists: only Execs, IM Staff and the Director can post, so someone
// has to manage that list and handle reported posts. This is that one screen.
import { AdminView } from "@/components/screens/AdminView";

export default function AdminPage() {
  return <AdminView />;
}
