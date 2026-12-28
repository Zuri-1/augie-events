// The shapes the screens work with. The rows come from Supabase
// (src/lib/catalog.ts turns database rows into these). Posts made with
// New post still live in the browser until sign-in exists (local-posts.ts).

/** IMLeagues home. Real IM posts carry their exact IMLeagues page. */
export const IMLEAGUES_URL = "https://www.imleagues.com";

export type OrgType = "club" | "im";
export type ImStatus = "open" | "live" | "done" | "soon";
export type Role = "Exec" | "IM Staff" | "Director";

export type Person = { name: string; initials: string; title: string; email?: string };

export type Org = {
  id: string;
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
  id: string;
  slug: string;
  name: string;
  mark: string; // short text in the square sport mark, e.g. "3v3"
  status: ImStatus;
  statusNote: string; // one line under the name in lists
  signupBy?: string; // ISO date-time
  season: string;
  games: string;
  teams: string;
  imleaguesUrl?: string; // this league's own IMLeagues page
};

export type EventPost = {
  id: string;
  title: string;
  posterTitle: [string, string]; // two lines for the poster block
  poster?: string; // the uploaded poster image (from the graphic design team or the club)
  orgSlug: string; // who posted it (club slug or "rec-sports")
  orgName: string;
  orgType: OrgType;
  imSlug?: string; // which IM it belongs to, if any
  imName?: string;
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

/** Everything the screens read from the database, loaded once per page. */
export type Catalog = { orgs: Org[]; ims: Im[]; events: EventPost[] };

export const EMPTY_CATALOG: Catalog = { orgs: [], ims: [], events: [] };

/** Until Google sign-in exists, every visitor is shown as Sujay. */
export const PLACEHOLDER_NAME = "Sujay Tuladhar";

/** People who can post, for the Director's Admin screen. */
export type Poster = { id: string; name: string; initials: string; org: string; role: Role };

/** An Exec added by email who gets access at their first sign-in. */
export type WaitingExec = { email: string; orgId: string; org: string };

export type Report = { id: string; eventId: string; post: string; reason: string; from: string };

/* ---------- Labels ---------- */

/** "Intramurals" for Rec Sports, or the club's name, e.g. "Climbing Club" */
export const orgLabel = (org?: Pick<Org, "type" | "name">) => (org?.type === "im" ? "Intramurals" : (org?.name ?? ""));

export const categoryLabel = (e: EventPost) => (e.orgType === "im" ? "Intramurals" : e.orgName);

export const isIm = (e: EventPost) => e.orgType === "im";
