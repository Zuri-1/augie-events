"use client";

// Shown under an event only to people who may remove it: the group's Execs,
// IM Staff (any post) and the Director. Press and hold to delete.

import { useState } from "react";
import { useRouter } from "next/navigation";
import { HoldToConfirm } from "./HoldToConfirm";
import { canRemoveFor, useMe } from "@/lib/me";
import { deletePost } from "@/lib/posts";
import { refreshCatalog } from "@/lib/actions";
import type { EventPost } from "@/lib/data";

export function ManagePost({ event }: { event: EventPost }) {
  const me = useMe();
  const router = useRouter();
  const [error, setError] = useState("");

  if (event.id.startsWith("local-") || !canRemoveFor(me, { slug: event.orgSlug, type: event.orgType })) return null;

  async function remove() {
    const problem = await deletePost(event.id);
    if (problem) return setError(`Couldn't delete it: ${problem}`);
    await refreshCatalog();
    router.push("/feed");
  }

  return (
    <div className="flex flex-col gap-1 bg-mist px-4 py-3 text-meta text-slate">
      <div className="flex items-center justify-between gap-3">
        <span>You can manage this post.</span>
        <HoldToConfirm label="Delete post" onConfirm={remove} />
      </div>
      {error && (
        <p role="alert" className="font-semibold text-alert">
          {error}
        </p>
      )}
    </div>
  );
}
