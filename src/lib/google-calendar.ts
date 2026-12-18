// Builds an "Add to Google Calendar" link. No sign-in or API key needed:
// Google opens a pre-filled event the student can save with one tap.

import type { EventPost } from "./sample-data";

// "2027-01-21T20:00" → "20270121T200000"
const gcalTime = (iso: string) => iso.replace(/[-:]/g, "").padEnd(13, "0") + "00";

export function googleCalendarUrl(e: EventPost) {
  const params = new URLSearchParams({
    action: "TEMPLATE",
    text: e.title,
    dates: `${gcalTime(e.start)}/${gcalTime(e.end)}`,
    ctz: "America/Chicago", // sample times are Central (Rock Island)
    location: e.location,
    details: [e.blurb, e.signupUrl && `Sign up: ${e.signupUrl}`].filter(Boolean).join("\n\n"),
  });
  return `https://calendar.google.com/calendar/render?${params.toString()}`;
}
