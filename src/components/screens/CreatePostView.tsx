"use client";

// New post form. Client-side so Preview can show the poster as you type.
// Sample only: Publish doesn't save anything yet.

import { useState } from "react";
import { ImageSquare } from "@phosphor-icons/react/ssr";
import { ScreenHeader } from "@/components/ui/ScreenHeader";
import { Body, PosterBlock } from "@/components/ui/blocks";
import { timeLabel } from "@/lib/dates";

function Field({
  id,
  label,
  type = "text",
  value,
  onChange,
}: {
  id: string;
  label: string;
  type?: string;
  value: string;
  onChange: (v: string) => void;
}) {
  return (
    <div className="flex min-w-0 flex-col gap-1.5">
      <label htmlFor={id} className="text-meta font-semibold text-slate">
        {label}
      </label>
      <input
        id={id}
        type={type}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="h-[46px] w-full bg-mist px-3 text-body text-ink outline-none focus:ring-2 focus:ring-augie-navy"
      />
    </div>
  );
}

export function CreatePostView() {
  const [title, setTitle] = useState("IM Bowling Night");
  const [date, setDate] = useState("2027-01-21");
  const [time, setTime] = useState("20:00");
  const [location, setLocation] = useState("Off-campus lanes");
  const [link, setLink] = useState("https://www.imleagues.com");
  const [preview, setPreview] = useState(false);
  const [published, setPublished] = useState(false);

  const words = title.trim().split(/\s+/);
  const mid = Math.ceil(words.length / 2);
  const posterTitle: [string, string] = [words.slice(0, mid).join(" "), words.slice(mid).join(" ")];

  return (
    <>
      <ScreenHeader title="New post" backHref="/" sub="Posting as Rec Sports · IM Staff" />
      <Body className="gap-3 lg:grid lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)] lg:items-start lg:gap-12">
        {/* Laptop: the poster preview is always visible on the right. */}
        <div className="hidden lg:sticky lg:top-10 lg:order-2 lg:flex lg:flex-col lg:gap-3">
          <h2 className="font-display text-sm font-semibold text-slate uppercase">Preview</h2>
          <PosterBlock
            size="hero"
            event={{ start: `${date}T${time}`, posterTitle }}
            kicker="IM · Rec Sports"
            meta={`${timeLabel(`${date}T${time}`)} · ${location}`}
          />
          <p className="text-meta text-slate">This is how it shows up at the top of the feed.</p>
        </div>
        <div className="flex flex-col gap-3 lg:order-1 lg:gap-4">
        {preview ? (
          <PosterBlock
            event={{ start: `${date}T${time}`, posterTitle }}
            kicker="IM · Rec Sports"
            meta={`${timeLabel(`${date}T${time}`)} · ${location}`}
          />
        ) : (
          <button
            type="button"
            className="flex h-[118px] flex-col items-center justify-center gap-1.5 border-2 border-dashed border-soft text-sm font-semibold text-slate"
          >
            <ImageSquare size={26} aria-hidden />
            Add poster or photo
          </button>
        )}
        <Field id="t" label="Title" value={title} onChange={setTitle} />
        <div className="flex gap-2.5">
          <div className="min-w-0 flex-1">
            <Field id="d" label="Date" type="date" value={date} onChange={setDate} />
          </div>
          <div className="min-w-0 flex-1">
            <Field id="tm" label="Time" type="time" value={time} onChange={setTime} />
          </div>
        </div>
        <Field id="l" label="Location" value={location} onChange={setLocation} />
        <Field id="u" label="Sign-up link" type="url" value={link} onChange={setLink} />
        <p className="text-meta font-semibold text-status-open">The Add to calendar button is made for you.</p>

        {published && (
          <p role="status" className="bg-mist px-3.5 py-3 text-sm font-semibold">
            Looks good. Posting goes live once sign-in and the database are set up.
          </p>
        )}
        </div>
      </Body>

      {/* One primary action, full width at the bottom (DESIGN.md §5). */}
      <div className="sticky bottom-0 shrink-0 bg-paper px-5 pt-3.5 pb-[calc(26px+env(safe-area-inset-bottom))] lg:px-10">
        <div className="mx-auto flex w-full max-w-[1200px] gap-2.5 lg:pb-4">
        <button
          type="button"
          aria-pressed={preview}
          onClick={() => setPreview(!preview)}
          className="w-[110px] shrink-0 py-3 font-semibold text-ink lg:hidden"
        >
          {preview ? "Edit" : "Preview"}
        </button>
        <button
          type="button"
          onClick={() => setPublished(true)}
          className="flex flex-1 items-center justify-center bg-ink py-3 text-[15px] font-semibold text-paper hover:bg-augie-navy lg:max-w-[calc(50%-24px)] lg:py-4 lg:text-base"
        >
          Publish
        </button>
        </div>
      </div>
    </>
  );
}
