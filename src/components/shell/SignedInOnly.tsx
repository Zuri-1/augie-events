"use client";

// Leaves the page when the session ends while it's open: logged out in
// another tab, or came back with the browser's Back button after logging out.
// (proxy.ts stops signed-out visitors before a page loads.)

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useMe } from "@/lib/me";

export function SignedInOnly() {
  const { signedOut } = useMe();
  const router = useRouter();
  useEffect(() => {
    if (signedOut) router.replace("/logout");
  }, [signedOut, router]);
  return null;
}
