"use client";

// New post form. Execs and IM Staff upload the poster (usually from the
// graphic design team) and fill in a few fields. Those fields are what build
// the date rows in the feed and calendar, so nobody types a list by hand.
// For now Publish keeps the post in this browser only (src/lib/local-posts.ts).

import { useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { ImageSquare } from "@phosphor-icons/react/ssr";
import { ScreenHeader } from "@/components/ui/ScreenHeader";
import { Body, DateColumn, PosterArt } from "@/components/ui/blocks";
import { timeLabel } from "@/lib/dates";
import { addLocalPost, markJustPosted } from "@/lib/local-posts";
import { ORGS, type EventPost } from "@/lib/sample-data";

const INPUT = "h-[46px] w-full bg-mist px-3 text-body text-ink outline-none focus:ring-2 focus:ring-augie-navy";

function Field({
  id,
  label,
  hint,
  children,
}: {
  id: string;
  label: string;
  hint?: string;
  children: React.ReactNode;
}) {
  return (
    <div className="flex min-w-0 flex-col gap-1.5">
      <label htmlFor={id} className="text-meta font-semibold text-slate">
        {label}
      </label>
      {children}
      {hint && <p className="text-meta text-slate">{hint}</p>}
    </div>
  );
}

/** Shrink a big poster photo so it fits in the browser's storage. */
async function shrinkImage(file: File): Promise<string> {
  const url = URL.createObjectURL(file);
  try {
    const img = new window.Image();
    img.src = url;
    await img.decode();
    const scale = Math.min(1, 900 / img.naturalWidth);
    const canvas = document.createElement("canvas");
    canvas.width = Math.round(img.naturalWidth * scale);
    canvas.height = Math.round(img.naturalHeight * scale);
    canvas.getContext("2d")!.drawImage(img, 0, 0, canvas.width, canvas.height);
    return canvas.toDataURL("image/jpeg", 0.85);
  } finally {
    URL.revokeObjectURL(url);
  }
}

/** "2027-01-21T20:00" plus 2 hours, for the calendar end time. */
function twoHoursLater(start: string) {
  const [d, t] = start.split("T");
  const [y, m, day] = d.split("-").map(Number);
  const [hh, mm] = t.split(":").map(Number);
  return new Date(Date.UTC(y, m - 1, day, hh + 2, mm)).toISOString().slice(0, 16);
}

function splitTitle(title: string): [string, string] {
  const words = title.trim().split(/\s+/);
  const mid = Math.ceil(words.length / 2);
  return [words.slice(0, mid).join(" "), words.slice(mid).join(" ")];
}

const groupLabel = (slug: string) => {
  const org = ORGS.find((o) => o.slug === slug);
  return org?.type === "im" ? "Intramurals" : (org?.name ?? "");
};

export function CreatePostView() {
  const router = useRouter();
  const fileInput = useRef<HTMLInputElement>(null);
  const [poster, setPoster] = useState<string>();
  const [title, setTitle] = useState("");
  const [date, setDate] = useState("");
  const [time, setTime] = useState("");
  const [place, setPlace] = useState("");
  const [group, setGroup] = useState("rec-sports");
  const [link, setLink] = useState("");
  const [details, setDetails] = useState("");
  const [preview, setPreview] = useState(false);
  const [fileError, setFileError] = useState("");
  const [tried, setTried] = useState(false);

  const start = date && time ? `${date}T${time}` : "2027-01-21T19:00";
  const draft = { start, title: title || "Your event", posterTitle: splitTitle(title || "Your event"), poster };

  async function pickPoster(file?: File) {
    if (!file) return;
    if (!file.type.startsWith("image/")) {
      setFileError("The poster needs to be an image (JPG or PNG).");
      return;
    }
    setFileError("");
    setPoster(await shrinkImage(file));
  }

  // What's still empty. Shown only after a first try at Publish, and it
  // updates as the fields get filled in.
  const missing = [!title.trim() && "title", !date && "date", !time && "time", !place.trim() && "place"].filter(Boolean);
  const error = fileError || (tried && missing.length ? `Add the ${missing.join(", ")} before publishing.` : "");

  function publish() {
    if (missing.length) {
      setTried(true);
      setPreview(false);
      return;
    }
    const isIm = ORGS.find((o) => o.slug === group)?.type === "im";
    const post: EventPost = {
      id: `local-${Date.now().toString(36)}`,
      title: title.trim(),
      posterTitle: splitTitle(title),
      poster,
      orgSlug: group,
      start: `${date}T${time}`,
      end: twoHoursLater(`${date}T${time}`),
      location: place.trim(),
      blurb: details.trim(),
      signupUrl: link.trim(),
      signupLabel: !isIm ? "RSVP" : link.includes("imleagues") ? "Sign up on IMLeagues" : "Sign up",
      likes: 0,
    };
    addLocalPost(post);
    markJustPosted(post.id);
    router.push("/feed");
  }

  // The post exactly as it will look in the feed.
  const feedPreview = (
    <div className="flex flex-col gap-3">
      <div className="flex gap-4">
        <DateColumn iso={start} />
        <div className="flex min-w-0 flex-col justify-center gap-[3px]">
          <div className="font-display text-meta font-semibold text-augie-navy uppercase">{groupLabel(group)}</div>
          <div className="font-display text-[21px] leading-6 font-bold">{draft.title}</div>
          <div className="text-meta text-slate">
            {timeLabel(start)}, {place || "Place"}
          </div>
        </div>
      </div>
      <PosterArt event={draft} kicker={groupLabel(group)} />
    </div>
  );

  return (
    <>
      <ScreenHeader title="New post" backHref="/feed" sub={`Posting for ${groupLabel(group)}`} />
      <Body className="gap-4 lg:grid lg:grid-cols-[minmax(0,1fr)_minmax(0,400px)] lg:items-start lg:gap-16">
        {/* Laptop: the feed preview is always visible on the right. */}
        <div className="hidden lg:sticky lg:top-10 lg:order-2 lg:flex lg:flex-col lg:gap-3">
          <h2 className="font-display text-sm font-semibold text-slate uppercase">How it shows in the feed</h2>
          {feedPreview}
        </div>

        <div className="flex flex-col gap-4 lg:order-1 lg:gap-5">
          {preview ? (
            feedPreview
          ) : (
            <>
              {/* 1. The poster */}
              <input
                ref={fileInput}
                type="file"
                accept="image/*"
                className="sr-only"
                aria-label="Upload poster"
                onChange={(e) => pickPoster(e.target.files?.[0])}
              />
              {poster ? (
                <div className="flex items-end gap-4">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={poster} alt="Your poster" className="w-28 bg-ink lg:w-36" />
                  <div className="flex flex-col gap-1">
                    <button
                      type="button"
                      onClick={() => fileInput.current?.click()}
                      className="py-1 text-left text-sm font-semibold text-augie-navy"
                    >
                      Change poster
                    </button>
                    <button
                      type="button"
                      onClick={() => setPoster(undefined)}
                      className="py-1 text-left text-sm font-semibold text-alert"
                    >
                      Remove
                    </button>
                  </div>
                </div>
              ) : (
                <button
                  type="button"
                  onClick={() => fileInput.current?.click()}
                  onDragOver={(e) => e.preventDefault()}
                  onDrop={(e) => {
                    e.preventDefault();
                    pickPoster(e.dataTransfer.files[0]);
                  }}
                  className="flex h-[150px] flex-col items-center justify-center gap-1.5 bg-ink px-6 text-center text-paper hover:bg-augie-navy lg:h-[190px]"
                >
                  <ImageSquare size={30} aria-hidden className="text-augie-gold" />
                  <span className="font-display text-lg font-bold uppercase">Upload the poster</span>
                  <span className="text-meta text-soft">
                    JPG or PNG. No poster yet? We make a simple one from the title.
                  </span>
                </button>
              )}

              {/* 2. The few facts that build the date rows */}
              <Field id="t" label="Title">
                <input id="t" value={title} onChange={(e) => setTitle(e.target.value)} placeholder="3v3 Basketball tip-off" className={INPUT} />
              </Field>
              <div className="flex gap-2.5">
                <div className="min-w-0 flex-1">
                  <Field id="d" label="Date">
                    <input id="d" type="date" value={date} onChange={(e) => setDate(e.target.value)} className={INPUT} />
                  </Field>
                </div>
                <div className="min-w-0 flex-1">
                  <Field id="tm" label="Time">
                    <input id="tm" type="time" value={time} onChange={(e) => setTime(e.target.value)} className={INPUT} />
                  </Field>
                </div>
              </div>
              <Field id="l" label="Place">
                <input id="l" value={place} onChange={(e) => setPlace(e.target.value)} placeholder="Rec Center courts" className={INPUT} />
              </Field>
              <Field id="g" label="Club or IM">
                <select id="g" value={group} onChange={(e) => setGroup(e.target.value)} className={INPUT}>
                  {ORGS.map((o) => (
                    <option key={o.slug} value={o.slug}>
                      {o.type === "im" ? "Intramurals" : o.name}
                    </option>
                  ))}
                </select>
              </Field>
              <Field id="u" label="Sign-up or RSVP link (optional)" hint="For IMs, paste the IMLeagues page.">
                <input id="u" type="url" value={link} onChange={(e) => setLink(e.target.value)} placeholder="https://www.imleagues.com/..." className={INPUT} />
              </Field>
              <Field id="x" label="Details (optional)">
                <textarea
                  id="x"
                  value={details}
                  onChange={(e) => setDetails(e.target.value)}
                  rows={3}
                  placeholder="Bring friends, any skill level"
                  className="w-full bg-mist p-3 text-body text-ink outline-none focus:ring-2 focus:ring-augie-navy"
                />
              </Field>
              <p className="text-meta font-semibold text-status-open">The Add to Google Calendar button is made for you.</p>
            </>
          )}

          {error && (
            <p role="alert" className="bg-alert-tint px-3.5 py-3 text-sm font-semibold text-alert">
              {error}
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
            onClick={publish}
            className="flex flex-1 items-center justify-center bg-ink py-3 text-[15px] font-semibold text-paper hover:bg-augie-navy lg:max-w-[calc(100%-464px)] lg:py-4 lg:text-base"
          >
            Publish
          </button>
        </div>
      </div>
    </>
  );
}
