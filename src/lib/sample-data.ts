// SAMPLE DATA ONLY. Nothing here is real or saved anywhere.
// When the database is added (Supabase), these lists get replaced by queries.
// Shapes roughly match supabase/schema.sql so the switch is small.

/** The app pretends today is Thu, Jan 14, 2027, so the sample dates look right. */
export const SAMPLE_TODAY = "2027-01-14";

/** Placeholder sign-up link. Real posts will carry the exact IMLeagues page. */
export const IMLEAGUES_URL = "https://www.imleagues.com";

export type OrgType = "club" | "im";
export type ImStatus = "open" | "live" | "done" | "soon";
export type Role = "Exec" | "IM Staff" | "Director";

export type Person = { name: string; initials: string; title: string };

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
  standings: { team: string; record: string }[];
};

export type EventPost = {
  id: string;
  title: string;
  posterTitle: [string, string]; // two lines for the poster block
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
  featured?: boolean;
  likes: number;
  questions?: { from: string; text: string; staff?: boolean }[];
};

export const ORGS: Org[] = [
  {
    slug: "rec-sports",
    name: "Rec Sports",
    type: "im",
    category: "Intramurals",
    blurb: "Runs every IM league on campus. Sign-ups, schedules and standings live on IMLeagues.",
    members: 0,
    meets: "Leagues run all year",
    officers: [{ name: "Jordan Lee", initials: "JL", title: "IM Staff" }],
  },
  {
    slug: "climbing-club",
    name: "Climbing Club",
    type: "club",
    category: "Sports and rec",
    blurb: "Bouldering nights for every level. We bring shoes and chalk; you bring a friend.",
    members: 48,
    meets: "meets Tue and Fri",
    instagram: "@augieclimbing",
    officers: [
      { name: "Maya Ortiz", initials: "MO", title: "President" },
      { name: "Sam Becker", initials: "SB", title: "Tech contact" },
    ],
  },
  {
    slug: "film-society",
    name: "Film Society",
    type: "club",
    category: "Arts",
    blurb: "One movie a week, picked by members. Free popcorn if you show up early.",
    members: 62,
    meets: "meets Sat nights",
    instagram: "@augiefilm",
    officers: [{ name: "Priya Shah", initials: "PS", title: "President" }],
  },
  {
    slug: "ski-club",
    name: "Ski and Snowboard Club",
    type: "club",
    category: "Sports and rec",
    blurb: "Weekend trips to the hill all winter. Rentals and rides sorted for you.",
    members: 35,
    meets: "meets every other Wed",
    officers: [{ name: "Theo Nilsson", initials: "TN", title: "President" }],
  },
  {
    slug: "chess-club",
    name: "Chess Club",
    type: "club",
    category: "Games",
    blurb: "Casual games, a few tournaments, and lessons for anyone who wants them.",
    members: 21,
    meets: "meets Thu",
    officers: [{ name: "Ana Ruiz", initials: "AR", title: "President" }],
  },
];

export const IMS: Im[] = [
  {
    slug: "3v3-basketball",
    name: "3v3 Basketball",
    mark: "3v3",
    status: "open",
    statusNote: "Winter · sign up by Fri, Jan 15",
    signupBy: "2027-01-15T23:59",
    season: "Jan 18 - Feb 26",
    games: "Mon and Wed nights, Rec Center",
    teams: "3 to 5 players",
    standings: [
      { team: "Turf Sharks", record: "4-0" },
      { team: "Net Gains", record: "3-1" },
      { team: "Spike Lee", record: "2-2" },
      { team: "Ball Hogs", record: "0-4" },
    ],
  },
  {
    slug: "co-rec-volleyball",
    name: "Co-Rec Volleyball",
    mark: "VB",
    status: "live",
    statusNote: "Playoffs this week",
    season: "Nov 30 - Jan 21",
    games: "Tue and Thu nights, Rec Center",
    teams: "6 players, at least 2 women",
    standings: [
      { team: "Spike Lee", record: "6-1" },
      { team: "Net Gains", record: "5-2" },
      { team: "Block Party", record: "3-4" },
      { team: "Dig It", record: "0-7" },
    ],
  },
  {
    slug: "bowling",
    name: "Bowling Night",
    mark: "BWL",
    status: "open",
    statusNote: "One night · sign up by Tue, Jan 19",
    signupBy: "2027-01-19T23:59",
    season: "Thu, Jan 21",
    games: "One night, off-campus lanes",
    teams: "4 players, co-rec welcome",
    standings: [],
  },
  {
    slug: "flag-football",
    name: "Flag Football",
    mark: "FF",
    status: "done",
    statusNote: "Champion: Turf Sharks",
    season: "Sep 8 - Oct 30",
    games: "Sun afternoons, upper fields",
    teams: "7 players",
    standings: [
      { team: "Turf Sharks", record: "7-0" },
      { team: "End Zoners", record: "5-2" },
      { team: "Hail Marys", record: "3-4" },
      { team: "Fumble Bees", record: "1-6" },
    ],
  },
  {
    slug: "dodgeball",
    name: "Dodgeball",
    mark: "DB",
    status: "soon",
    statusNote: "Opens Mon, Jan 25",
    season: "Feb 8 - Mar 5",
    games: "Fri nights, Rec Center",
    teams: "6 to 8 players",
    standings: [],
  },
];

export const EVENTS: EventPost[] = [
  {
    id: "im-bowling-night",
    title: "IM Bowling Night",
    posterTitle: ["Bowling", "Night"],
    orgSlug: "rec-sports",
    imSlug: "bowling",
    start: "2027-01-21T20:00",
    end: "2027-01-21T22:00",
    location: "Off-campus lanes",
    locationNote: "rides leave 7:30",
    teams: "4 players, co-rec welcome",
    blurb: "Bring friends, any skill level",
    signupBy: "2027-01-19T23:59",
    signupUrl: IMLEAGUES_URL,
    signupLabel: "Sign up on IMLeagues",
    featured: true,
    likes: 41,
    questions: [
      { from: "Jada M.", text: "Can I sign up without a full team?" },
      { from: "Rec Sports", text: "Yes. Join as a free agent on IMLeagues.", staff: true },
    ],
  },
  {
    id: "volleyball-semis",
    title: "Volleyball semifinals",
    posterTitle: ["Volleyball", "Semis"],
    orgSlug: "rec-sports",
    imSlug: "co-rec-volleyball",
    start: "2027-01-14T21:00",
    end: "2027-01-14T22:30",
    location: "Rec Center courts",
    blurb: "Top four teams. Come watch.",
    signupUrl: IMLEAGUES_URL,
    signupLabel: "Bracket on IMLeagues",
    likes: 18,
  },
  {
    id: "first-timer-bouldering",
    title: "First-timer bouldering",
    posterTitle: ["First-timer", "Bouldering"],
    orgSlug: "climbing-club",
    start: "2027-01-15T18:30",
    end: "2027-01-15T20:30",
    location: "Rec Center wall",
    blurb: "Never climbed? Perfect. Shoes and chalk provided.",
    signupUrl: "https://forms.google.com",
    signupLabel: "RSVP",
    likes: 27,
  },
  {
    id: "3v3-signups-close",
    title: "3v3 sign-ups close",
    posterTitle: ["3v3", "Basketball"],
    orgSlug: "rec-sports",
    imSlug: "3v3-basketball",
    start: "2027-01-15T23:59",
    end: "2027-01-16T00:00",
    location: "IMLeagues",
    blurb: "Last call for teams. Free agents welcome.",
    signupBy: "2027-01-15T23:59",
    signupUrl: IMLEAGUES_URL,
    signupLabel: "Sign up on IMLeagues",
    likes: 33,
  },
  {
    id: "movie-night",
    title: "Movie night",
    posterTitle: ["Movie", "Night"],
    orgSlug: "film-society",
    start: "2027-01-16T19:00",
    end: "2027-01-16T21:30",
    location: "Campus auditorium",
    blurb: "Members voted. Doors at 6:45.",
    signupUrl: "https://forms.google.com",
    signupLabel: "RSVP",
    likes: 22,
  },
  {
    id: "3v3-tipoff",
    title: "3v3 Basketball tip-off",
    posterTitle: ["3v3", "Tip-off"],
    orgSlug: "rec-sports",
    imSlug: "3v3-basketball",
    start: "2027-01-18T19:00",
    end: "2027-01-18T22:00",
    location: "Rec Center courts",
    blurb: "Opening night of the winter league.",
    signupUrl: IMLEAGUES_URL,
    signupLabel: "Schedule on IMLeagues",
    likes: 12,
  },
  {
    id: "ski-trip-meeting",
    title: "Ski trip info meeting",
    posterTitle: ["Ski Trip", "Info"],
    orgSlug: "ski-club",
    start: "2027-01-20T18:00",
    end: "2027-01-20T19:00",
    location: "Student center, room 2",
    blurb: "Dates, costs and rides for the February trip.",
    signupUrl: "https://forms.google.com",
    signupLabel: "RSVP",
    likes: 9,
  },
  {
    id: "chess-blitz",
    title: "Blitz chess night",
    posterTitle: ["Blitz", "Chess"],
    orgSlug: "chess-club",
    start: "2027-01-21T19:00",
    end: "2027-01-21T21:00",
    location: "Library, lower level",
    blurb: "Five-minute games, all levels.",
    signupUrl: "https://forms.google.com",
    signupLabel: "RSVP",
    likes: 7,
  },
];

/** Latest final score, shown as the ink score module on the feed. */
export const LATEST_SCORE = {
  label: "Final · Volleyball",
  home: { team: "Spike Lee", score: 25 },
  away: { team: "Net Gains", score: 21 },
};

/** The pretend signed-in student. */
export const ME = {
  name: "Alex Lindqvist",
  classYear: 2028,
  following: ["climbing-club", "rec-sports", "film-society"],
  saved: ["im-bowling-night", "first-timer-bouldering", "movie-night"],
  addedToCalendar: ["im-bowling-night", "3v3-signups-close"],
};

/** People who can post, for the Director's Admin screen. */
export const POSTERS: { name: string; initials: string; org: string; role: Role }[] = [
  { name: "Maya Ortiz", initials: "MO", org: "Climbing Club", role: "Exec" },
  { name: "Jordan Lee", initials: "JL", org: "Rec Sports", role: "IM Staff" },
  { name: "Priya Shah", initials: "PS", org: "Film Society", role: "Exec" },
  { name: "Theo Nilsson", initials: "TN", org: "Ski and Snowboard Club", role: "Exec" },
];

export const REPORTS = [
  { id: "r1", post: "Movie night", reason: "Wrong date in the poster", from: "A student" },
];

/* ---------- Lookups ---------- */

export const getOrg = (slug: string) => ORGS.find((o) => o.slug === slug);
export const getIm = (slug: string) => IMS.find((i) => i.slug === slug);
export const getEvent = (id: string) => EVENTS.find((e) => e.id === id);

/** Events sorted soonest first. */
export const eventsByDate = () => [...EVENTS].sort((a, b) => a.start.localeCompare(b.start));

/** "IM · Rec Sports" or "Club · Climbing Club" */
export function categoryLabel(e: EventPost) {
  const org = getOrg(e.orgSlug);
  return org?.type === "im" ? `IM · ${org.name}` : `Club · ${org?.name ?? ""}`;
}

export const isIm = (e: EventPost) => getOrg(e.orgSlug)?.type === "im";
