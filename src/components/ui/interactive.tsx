"use client";

// Small buttons that change when tapped. Sample only: nothing is saved,
// so a page refresh resets them. Later these call the database.

import { useState } from "react";
import { BookmarkSimple, Export, Heart } from "@phosphor-icons/react/ssr";

/** Gold Follow button for the ink header on club pages. */
export function FollowButton({ initial = false }: { initial?: boolean }) {
  const [on, setOn] = useState(initial);
  return (
    <button
      type="button"
      aria-pressed={on}
      onClick={() => setOn(!on)}
      className={`squash flex-1 py-3 text-[15px] font-semibold ${
        on ? "border-2 border-augie-gold text-augie-gold" : "bg-augie-gold text-ink"
      }`}
    >
      {on ? "Following" : "Follow"}
    </button>
  );
}

/** Like + Save under an event post. */
export function ReactBar({ likes, saved = false }: { likes: number; saved?: boolean }) {
  const [liked, setLiked] = useState(false);
  const [isSaved, setSaved] = useState(saved);
  return (
    <div className="flex gap-6 text-sm font-semibold">
      <button
        type="button"
        aria-pressed={liked}
        onClick={() => setLiked(!liked)}
        className={`squash flex items-center gap-1.5 py-2 ${liked ? "text-alert" : "text-slate"}`}
      >
        <Heart size={20} weight={liked ? "fill" : "regular"} aria-hidden />
        {likes + (liked ? 1 : 0)}
        <span className="sr-only">likes</span>
      </button>
      <button
        type="button"
        aria-pressed={isSaved}
        onClick={() => setSaved(!isSaved)}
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
