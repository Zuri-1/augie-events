// The app's data. The lists start empty until Supabase is connected; then
// they get replaced by queries. Shapes roughly match supabase/schema.sql.
// Posts made with New post live in the browser for now (local-posts.ts).

/** IMLeagues home. Real IM posts carry their exact IMLeagues page. */
export const IMLEAGUES_URL = "https://www.imleagues.com";

export type OrgType = "club" | "im";
export type ImStatus = "open" | "live" | "done" | "soon";
export type Role = "Exec" | "IM Staff" | "Director";

export type Person = { name: string; initials: string; title: string; email?: string };

export type Org = {
  slug: string;
  name: string;
  type: OrgType;
  category: string; // e.g. "Sports and rec"
  blurb: string;
  members: number;
  meets: string;
  instagram?: string;
  officers: Person[];
};

export type Im = {
  slug: string;
  name: string;
  mark: string; // short text in the square sport mark, e.g. "3v3"
  status: ImStatus;
  statusNote: string; // one line under the name in lists
  signupBy?: string; // ISO date-time
  season: string;
  games: string;
  teams: string;
};

export type EventPost = {
  id: string;
  title: string;
  posterTitle: [string, string]; // two lines for the poster block
  poster?: string; // the uploaded poster image (from the graphic design team or the club)
  orgSlug: string; // who posted it (club slug or "rec-sports")
  imSlug?: string; // which IM it belongs to, if any
  start: string; // ISO local time (Central)
  end: string;
  location: string;
  locationNote?: string;
  teams?: string;
  blurb: string;
  signupBy?: string;
  signupUrl: string; // IMLeagues for IMs, the club's form for clubs
  signupLabel: string; // "Sign up on IMLeagues" or "RSVP"
  likes: number;
  questions?: { from: string; text: string; staff?: boolean }[];
};

/** Rec Sports runs the IMs. Clubs get added once there is a database. */
export const ORGS: Org[] = [
  {
    slug: "rec-sports",
    name: "Rec Sports",
    type: "im",
    category: "Intramurals",
    blurb: "Runs every IM league on campus. Sign-ups, schedules and standings live on IMLeagues.",
    members: 0,
    meets: "Leagues run all year",
    officers: [],
  },
];

export const IMS: Im[] = [];

export const EVENTS: EventPost[] = [];

/** Everyone who opens the site is signed in as Sujay until real sign-in exists. */
export const ME = {
  name: "Sujay Tuladhar",
  following: [] as string[],
  saved: [] as string[],
  addedToCalendar: [] as string[],
};

/** People who can post, for the Director's Admin screen. */
export const POSTERS: { name: string; initials: string; org: string; role: Role }[] = [];

export const REPORTS: { id: string; post: string; reason: string; from: string }[] = [];

/* ---------- Lookups ---------- */

export const getOrg = (slug: string) => ORGS.find((o) => o.slug === slug);
export const getIm = (slug: string) => IMS.find((i) => i.slug === slug);
export const getEvent = (id: string) => EVENTS.find((e) => e.id === id);

/** Events sorted soonest first. */
export const eventsByDate = () => [...EVENTS].sort((a, b) => a.start.localeCompare(b.start));

/** "Intramurals" for Rec Sports, or the club's name, e.g. "Climbing Club" */
export function orgLabel(slug: string) {
  const org = getOrg(slug);
  return org?.type === "im" ? "Intramurals" : (org?.name ?? "");
}

export const categoryLabel = (e: EventPost) => orgLabel(e.orgSlug);

export const isIm = (e: EventPost) => getOrg(e.orgSlug)?.type === "im";
