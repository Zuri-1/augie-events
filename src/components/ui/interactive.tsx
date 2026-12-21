"use client";

// Small buttons that change when tapped. Once someone is signed in, likes,
// saves and follows are kept in the database (src/lib/me.ts); until then a
// page refresh resets them.

import { useState } from "react";
import { setFollowing, setLiked, setSaved, useMe } from "@/lib/me";
import { BookmarkSimple, Export, Heart } from "@phosphor-icons/react/ssr";

/** Gold Follow button for the ink header on club pages. */
export function FollowButton({ org }: { org: { id: string; slug: string } }) {
  const on = useMe().following.includes(org.slug);
  return (
    <button
      type="button"
      aria-pressed={on}
      onClick={() => setFollowing(org, !on)}
      className={`squash flex-1 py-3 text-[15px] font-semibold ${
        on ? "border-2 border-augie-gold text-augie-gold" : "bg-augie-gold text-ink"
      }`}
    >
      {on ? "Following" : "Follow"}
    </button>
  );
}

/** Like + Save under an event post. */
export function ReactBar({ eventId, likes }: { eventId: string; likes: number }) {
  const me = useMe();
  const liked = me.liked.includes(eventId);
  const isSaved = me.saved.includes(eventId);
  // likes is the count when the page loaded, which already includes a like
  // saved in the database. Only show the change made since then.
  const [likedAtLoad] = useState(liked);
  const count = likes - (likedAtLoad ? 1 : 0) + (liked ? 1 : 0);
  return (
    <div className="flex gap-6 text-sm font-semibold">
      <button
        type="button"
        aria-pressed={liked}
        onClick={() => setLiked(eventId, !liked)}
        className={`squash flex items-center gap-1.5 py-2 ${liked ? "text-alert" : "text-slate"}`}
      >
        <Heart size={20} weight={liked ? "fill" : "regular"} aria-hidden />
        {count}
        <span className="sr-only">likes</span>
      </button>
      <button
        type="button"
        aria-pressed={isSaved}
        onClick={() => setSaved(eventId, !isSaved)}
        className={`squash flex items-center gap-1.5 py-2 ${isSaved ? "text-augie-navy" : "text-slate"}`}
      >
        <BookmarkSimple size={20} weight={isSaved ? "fill" : "regular"} aria-hidden />
        {isSaved ? "Saved" : "Save"}
      </button>
    </div>
  );
}

/** Share icon for the header: the phone's share sheet, or copy the link. */
export function ShareButton({ title }: { title: string }) {
  const [copied, setCopied] = useState(false);
  async function share() {
    const url = window.location.href;
    if (navigator.share) {
      await navigator.share({ title, url }).catch(() => {});
    } else {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  }
  return (
    <button
      type="button"
      aria-label={copied ? "Link copied" : "Share"}
      onClick={share}
      className="flex h-11 min-w-11 shrink-0 items-center justify-center text-paper"
    >
      {copied ? <span className="text-meta font-semibold">Copied</span> : <Export size={22} aria-hidden />}
    </button>
  );
}
