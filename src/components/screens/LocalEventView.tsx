"use client";

// Event page for a post made in this browser with New post. It lives in
// localStorage, so it can only be shown here, after the page loads.

import { useRouter } from "next/navigation";
import { EventDetail } from "@/components/screens/EventDetail";
import { ScreenHeader } from "@/components/ui/ScreenHeader";
import { Body } from "@/components/ui/blocks";
import { HoldToConfirm } from "@/components/ui/HoldToConfirm";
import { removeLocalPost, useLocalPosts } from "@/lib/local-posts";

export function LocalEventView({ id }: { id: string }) {
  const router = useRouter();
  const event = useLocalPosts().find((p) => p.id === id);

  if (!event) {
    return (
      <>
        <ScreenHeader title="Post not found" backHref="/feed" />
        <Body>
          <p className="text-slate">
            This post was made in another browser or has been removed. Until the database is set up, posts only
            live in the browser they were made in.
          </p>
        </Body>
      </>
    );
  }

  return (
    <EventDetail
      event={event}
      extra={
        <div className="flex items-center justify-between gap-3 bg-mist px-4 py-3 text-meta text-slate">
          <span>Only this browser can see this post for now.</span>
          <HoldToConfirm
            label="Delete post"
            onConfirm={() => {
              removeLocalPost(id);
              router.push("/feed");
            }}
          />
        </div>
      }
    />
  );
}
