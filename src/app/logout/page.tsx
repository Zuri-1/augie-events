// LOG OUT (/logout)
// Why it exists: after tapping Log out, students on a shared or library
// computer need to see that it worked, and have a quick way back in.
import type { Metadata } from "next";
import { LogOutView } from "@/components/screens/LogOutView";

export const metadata: Metadata = { title: "Log out | Augie Events" };

export default function LogOutPage() {
  return <LogOutView />;
}
