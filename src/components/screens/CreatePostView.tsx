"use client";

// New post form. Execs and IM Staff upload the poster (usually from the
// graphic design team) and fill in a few fields. Those fields are what build
// the date rows in the feed and calendar, so nobody types a list by hand.
// Publish uploads the poster and saves the event to Supabase. Only Execs (for
// their own clubs), IM Staff (for IMs) and the Director can post; the
// database checks this too.

import { useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { ImageSquare } from "@phosphor-icons/react/ssr";
import { ScreenHeader } from "@/components/ui/ScreenHeader";
import { Body, EventSummary, PosterArt, WIDE } from "@/components/ui/blocks";
import { addDays, addHours, dayLabel, fromCentral, inRange } from "@/lib/dates";
import { useToday } from "@/lib/today";
import { markJustPosted } from "@/lib/local-posts";
import { orgLabel } from "@/lib/data";
import { canPostFor, useMe } from "@/lib/me";
import { browserClient } from "@/lib/supabase/browser";
import { httpsLink, signupLabel } from "@/lib/links";
import { deletePosterFile } from "@/lib/posts";
import { refreshCatalog } from "@/lib/actions";
import Link from "next/link";
import { useCatalog } from "@/components/data/CatalogProvider";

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

/** Shrink a big poster photo to 1400px wide so it uploads fast on phone data. */
async function shrinkImage(file: File): Promise<string> {
  const url = URL.createObjectURL(file);
  try {
    const img = new window.Image();
    img.src = url;
    await img.decode();
    const scale = Math.min(1, 1400 / img.naturalWidth);
    const canvas = document.createElement("canvas");
    canvas.width = Math.round(img.naturalWidth * scale);
    canvas.height = Math.round(img.naturalHeight * scale);
    canvas.getContext("2d")!.drawImage(img, 0, 0, canvas.width, canvas.height);
    return canvas.toDataURL("image/jpeg", 0.85);
  } finally {
    URL.revokeObjectURL(url);
  }
}

function splitTitle(title: string): [string, string] {
  const words = title.trim().split(/\s+/);
  const mid = Math.ceil(words.length / 2);
  return [words.slice(0, mid).join(" "), words.slice(mid).join(" ")];
}

export function CreatePostView() {
  const router = useRouter();
  const fileInput = useRef<HTMLInputElement>(null);
  const [poster, setPoster] = useState<string>();
  const [title, setTitle] = useState("");
  const [date, setDate] = useState("");
  const [time, setTime] = useState("");
  const [pickedEnd, setEnd] = useState<string | null>(null);
  const [place, setPlace] = useState("");
  const [picked, setGroup] = useState("");
  const [imId, setImId] = useState("");
  const [saving, setSaving] = useState(false);
  const [saveError, setSaveError] = useState("");
  const [link, setLink] = useState("");
  const [details, setDetails] = useState("");
  const [closeDate, setCloseDate] = useState("");
  const [closeTime, setCloseTime] = useState("23:59");
  const [preview, setPreview] = useState(false);
  const [fileError, setFileError] = useState("");
  const [tried, setTried] = useState(false);

  const me = useMe();
  const catalog = useCatalog();
  // Only the groups this person may post for.
  const orgs = catalog.orgs.filter((o) => canPostFor(me, o));
  const group = picked || orgs[0]?.slug || "";
  const org = orgs.find((o) => o.slug === group);
  const today = useToday();
  // Ends 2 hours after the start until someone picks another time. An end
  // time at or before the start means after midnight, so the next day.
  const endTime = pickedEnd ?? (time ? addHours(`2027-01-01T${time}`, 2).slice(11) : "");
  const nextDay = Boolean(time && endTime && endTime <= time);
  // Until a date is picked, the preview shows today at 7 PM.
  const start = date && time ? `${date}T${time}` : today && `${date || today}T${time || "19:00"}`;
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
  const missing = [!title.trim() && "title", !date && "date", !time && "start time", !endTime && "end time", !place.trim() && "place"].filter(Boolean);
  const signupUrl = httpsLink(link);
  const signupBy = closeDate && `${closeDate}T${closeTime || "23:59"}`;
  const wrong =
    date && !inRange(date)
      ? "Check the year in the date."
      : link.trim() && !signupUrl
        ? "Use a full link that starts with https://"
        : signupBy && !inRange(signupBy)
          ? "Check the year in the sign-up deadline."
          : signupBy && signupBy > `${date}T${time}`
            ? "Sign-ups need to close before the event starts."
            : "";
  const error =
    saveError || fileError || (tried && (missing.length ? `Add the ${missing.join(", ")} before publishing.` : wrong));

  async function publish() {
    if (missing.length || wrong) {
      setTried(true);
      setPreview(false);
      return;
    }
    const db = browserClient();
    if (!db || !me.userId || !org) return;
    setSaving(true);
    setSaveError("");
    try {
      // 1. The poster goes to the public "posters" bucket, in a folder per person.
      let posterFile = "";
      let posterUrl: string | null = null;
      if (poster) {
        const blob = await (await fetch(poster)).blob();
        const path = `${me.userId}/${crypto.randomUUID()}.jpg`;
        const up = await db.storage.from("posters").upload(path, blob, { contentType: "image/jpeg" });
        if (up.error) throw up.error;
        posterFile = path;
        posterUrl = db.storage.from("posters").getPublicUrl(path).data.publicUrl;
      }

      // 2. The event row. Row Level Security refuses it unless you can post for this group.
      const isIm = org.type === "im";
      const startsAt = `${date}T${time}`;
      const [line1, line2] = splitTitle(title);
      const { data, error } = await db
        .from("events")
        .insert({
          org_id: org.id,
          im_id: isIm && imId ? imId : null,
          author_id: me.userId,
          title: title.trim(),
          poster_line1: line1,
          poster_line2: line2,
          poster_url: posterUrl,
          starts_at: fromCentral(startsAt),
          ends_at: fromCentral(`${nextDay ? addDays(date, 1) : date}T${endTime}`),
          location: place.trim(),
          signup_by: signupBy ? fromCentral(signupBy) : null,
          description: details.trim(),
          signup_url: signupUrl ?? "",
          signup_label: signupLabel(org.type, signupUrl),
        })
        .select("id")
        .single();
      if (error) {
        // The database said no (a code, not a dropped connection), so don't
        // leave the poster online without its post.
        if (posterFile && error.code) await deletePosterFile(posterFile);
        throw error;
      }

      // 3. Clear the cached lists so the feed shows it now.
      await refreshCatalog();
      markJustPosted(data.id);
      router.push("/feed");
    } catch (e) {
      setSaving(false);
      setSaveError(
        `Couldn't publish: ${e instanceof Error ? e.message : "something went wrong"}. Nothing was posted.`,
      );
    }
  }

  // The post exactly as it will look in the feed.
  const feedPreview = start && (
    <div className="flex flex-col gap-3">
      <EventSummary start={start} kicker={orgLabel(org)} title={draft.title} location={place || "Place"} />
      <PosterArt
        event={{ ...draft, start }}
        kicker={orgLabel(org)}
        tag={signupBy && inRange(signupBy) ? `Sign-ups close ${dayLabel(signupBy)}` : undefined}
      />
    </div>
  );

  if (!orgs.length) {
    return (
      <>
        <ScreenHeader title="New post" backHref="/feed" />
        <Body className="gap-4">
          <p className="text-body text-slate lg:max-w-xl">
            {me.signedIn
              ? "Only Execs, IM Staff and the Director can post. Ask the Director to add you."
              : "Sign in with your Augustana account to post."}
          </p>
          {!me.signedIn && (
            <Link href="/" className="self-start bg-ink px-6 py-3 text-[15px] font-semibold text-paper">
              Sign in
            </Link>
          )}
        </Body>
      </>
    );
  }

  return (
    <>
      <ScreenHeader title="New post" backHref="/feed" sub={`Posting for ${orgLabel(org)}`} />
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
                    JPG or PNG. No poster? The title stands in for one.
                  </span>
                </button>
              )}

              <Field id="t" label="Title">
                <input id="t" value={title} onChange={(e) => setTitle(e.target.value)} placeholder="3v3 Basketball tip-off" className={INPUT} />
              </Field>
              <Field id="d" label="Date" hint={today && date && inRange(date) && date < today ? "This date has already passed." : undefined}>
                <input id="d" type="date" max="2099-12-31" value={date} onChange={(e) => setDate(e.target.value)} className={INPUT} />
              </Field>
              <div className="flex gap-2.5">
                <div className="min-w-0 flex-1">
                  <Field id="tm" label="Starts">
                    <input id="tm" type="time" value={time} onChange={(e) => setTime(e.target.value)} className={INPUT} />
                  </Field>
                </div>
                <div className="min-w-0 flex-1">
                  <Field id="te" label="Ends" hint={nextDay && date && inRange(date) ? `Ends ${dayLabel(addDays(date, 1))}.` : undefined}>
                    <input id="te" type="time" value={endTime} onChange={(e) => setEnd(e.target.value)} className={INPUT} />
                  </Field>
                </div>
              </div>
              <Field id="l" label="Place">
                <input id="l" value={place} onChange={(e) => setPlace(e.target.value)} placeholder="Rec Center courts" className={INPUT} />
              </Field>
              <Field id="g" label="Club or IM">
                <select id="g" value={group} onChange={(e) => setGroup(e.target.value)} className={INPUT}>
                  {orgs.map((o) => (
                    <option key={o.slug} value={o.slug}>
                      {o.type === "im" ? "Intramurals" : o.name}
                    </option>
                  ))}
                </select>
              </Field>
              {org?.type === "im" && catalog.ims.length > 0 && (
                <Field id="im" label="Which IM (optional)">
                  <select id="im" value={imId} onChange={(e) => setImId(e.target.value)} className={INPUT}>
                    <option value="">Not one league</option>
                    {catalog.ims.map((i) => (
                      <option key={i.id} value={i.id}>
                        {i.name}
                      </option>
                    ))}
                  </select>
                </Field>
              )}
              <Field id="u" label="Sign-up or RSVP link (optional)" hint="For IMs, paste the IMLeagues page.">
                <input id="u" type="url" value={link} onChange={(e) => setLink(e.target.value)} placeholder="https://www.imleagues.com/..." className={INPUT} />
              </Field>
              <div className="flex gap-2.5">
                <div className="min-w-0 flex-1">
                  <Field id="cd" label="Sign-ups close (optional)">
                    <input id="cd" type="date" max="2099-12-31" value={closeDate} onChange={(e) => setCloseDate(e.target.value)} className={INPUT} />
                  </Field>
                </div>
                {closeDate && (
                  <div className="min-w-0 flex-1">
                    <Field id="ct" label="At">
                      <input id="ct" type="time" value={closeTime} onChange={(e) => setCloseTime(e.target.value)} className={INPUT} />
                    </Field>
                  </div>
                )}
              </div>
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
              <p className="text-meta font-semibold text-status-open">Every post gets an Add to Google Calendar button.</p>
            </>
          )}

          {error && (
            <p role="alert" className="bg-alert-tint px-3.5 py-3 text-sm font-semibold text-alert">
              {error}
            </p>
          )}
        </div>
      </Body>

      <div className="sticky bottom-0 shrink-0 bg-paper px-5 pt-3.5 pb-[calc(26px+env(safe-area-inset-bottom))] lg:px-10">
        <div className={`${WIDE} flex gap-2.5 lg:pb-4`}>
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
            disabled={saving}
            className="flex flex-1 items-center justify-center bg-ink py-3 disabled:opacity-60 text-[15px] font-semibold text-paper hover:bg-augie-navy lg:max-w-[calc(100%-464px)] lg:py-4 lg:text-base"
          >
            {saving ? "Publishing" : "Publish"}
          </button>
        </div>
      </div>
    </>
  );
}
