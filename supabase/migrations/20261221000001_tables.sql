-- =====================================================================
-- 1 of 5: Tables
-- The shapes follow src/lib/data.ts: groups (clubs + Rec Sports), the IM
-- leagues Rec Sports runs, event posts, and each student's likes, saves
-- and follows. Times are stored as timestamptz; the app shows them in
-- Central time (Rock Island).
-- =====================================================================

-- ---------- Types ----------------------------------------------------
create type public.user_role     as enum ('student', 'exec', 'im_staff', 'director');
create type public.org_type      as enum ('club', 'im');
create type public.org_status    as enum ('active', 'inactive');
create type public.im_status     as enum ('open', 'live', 'done', 'soon');
create type public.report_status as enum ('open', 'resolved', 'dismissed');

-- ---------- People ---------------------------------------------------

-- One row per signed-in person, made automatically on first Google sign-in.
-- Everyone starts as a student; only the Director can change roles.
create table public.profiles (
  id          uuid primary key references auth.users (id) on delete cascade,
  email       text not null unique check (email ilike '%@augustana.edu'),
  full_name   text,
  avatar_url  text,
  role        public.user_role not null default 'student',
  created_at  timestamptz not null default now()
);

-- ---------- Groups ---------------------------------------------------

-- Clubs, plus Rec Sports (type 'im'), which runs every IM league.
create table public.orgs (
  id             uuid primary key default gen_random_uuid(),
  slug           text not null unique check (slug ~ '^[a-z0-9-]+$'),  -- used in URLs, e.g. /clubs/climbing-club
  name           text not null,
  type           public.org_type not null,
  status         public.org_status not null default 'active',
  category       text not null default '',      -- e.g. "Sports and rec"
  description    text not null default '',      -- the short blurb on the club page
  meets          text not null default '',      -- e.g. "Tuesdays, 7 PM, Westerlin"
  member_count   integer not null default 0 check (member_count >= 0),
  instagram      text,                          -- handle, e.g. "@augieclimbing"
  logo_url       text,
  created_at     timestamptz not null default now()
);

-- Officers listed on a club page. Plain names, so a club can list officers
-- who haven't signed in yet. Posting rights come from org_execs, not this.
create table public.org_officers (
  id          uuid primary key default gen_random_uuid(),
  org_id      uuid not null references public.orgs (id) on delete cascade,
  name        text not null,
  title       text not null default '',
  email       text,
  sort_order  integer not null default 0
);
create index org_officers_org_id_idx on public.org_officers (org_id);

-- Which Execs can post for which club. Added and removed by the Director.
create table public.org_execs (
  org_id   uuid not null references public.orgs (id) on delete cascade,
  user_id  uuid not null references public.profiles (id) on delete cascade,
  primary key (org_id, user_id)
);
create index org_execs_user_id_idx on public.org_execs (user_id);

-- IM leagues. IMLeagues stays the real place for teams and sign-ups;
-- this is only the summary the app shows, with a link out.
create table public.ims (
  id             uuid primary key default gen_random_uuid(),
  org_id         uuid not null references public.orgs (id) on delete cascade,  -- Rec Sports
  slug           text not null unique check (slug ~ '^[a-z0-9-]+$'),
  name           text not null,
  mark           text not null default '',      -- short text in the sport square, e.g. "3v3"
  status         public.im_status not null default 'soon',
  status_note    text not null default '',
  signup_by      timestamptz,
  season         text not null default '',
  games          text not null default '',
  teams          text not null default '',
  imleagues_url  text,
  created_at     timestamptz not null default now()
);
create index ims_org_id_idx on public.ims (org_id);

-- ---------- Events ---------------------------------------------------

create table public.events (
  id             uuid primary key default gen_random_uuid(),
  org_id         uuid not null references public.orgs (id) on delete cascade,
  im_id          uuid references public.ims (id) on delete set null,
  author_id      uuid references public.profiles (id) on delete set null,
  title          text not null check (char_length(title) between 1 and 120),
  poster_line1   text not null default '',      -- the two big lines on the poster block
  poster_line2   text not null default '',
  poster_url     text,                          -- image in the "posters" storage bucket
  starts_at      timestamptz not null,
  ends_at        timestamptz not null,
  location       text not null default '',
  location_note  text,
  teams          text,
  description    text not null default '',
  signup_by      timestamptz,
  signup_url     text not null default '',      -- IMLeagues for IMs, the club's form for clubs
  signup_label   text not null default 'RSVP',  -- "Sign up on IMLeagues" or "RSVP"
  like_count     integer not null default 0,    -- kept up to date by a trigger on likes
  created_at     timestamptz not null default now(),
  updated_at     timestamptz not null default now(),
  check (ends_at >= starts_at)
);
create index events_starts_at_idx on public.events (starts_at);
create index events_org_id_idx    on public.events (org_id);
create index events_im_id_idx     on public.events (im_id);

-- ---------- What students do -----------------------------------------

create table public.likes (
  user_id     uuid not null references public.profiles (id) on delete cascade,
  event_id    uuid not null references public.events (id) on delete cascade,
  created_at  timestamptz not null default now(),
  primary key (user_id, event_id)
);
create index likes_event_id_idx on public.likes (event_id);

create table public.saves (
  user_id     uuid not null references public.profiles (id) on delete cascade,
  event_id    uuid not null references public.events (id) on delete cascade,
  created_at  timestamptz not null default now(),
  primary key (user_id, event_id)
);
create index saves_event_id_idx on public.saves (event_id);

create table public.follows (
  user_id     uuid not null references public.profiles (id) on delete cascade,
  org_id      uuid not null references public.orgs (id) on delete cascade,
  created_at  timestamptz not null default now(),
  primary key (user_id, org_id)
);
create index follows_org_id_idx on public.follows (org_id);

-- Reports of problem posts, reviewed by IM Staff and the Director.
create table public.reports (
  id           uuid primary key default gen_random_uuid(),
  event_id     uuid not null references public.events (id) on delete cascade,
  reporter_id  uuid references public.profiles (id) on delete set null,
  reason       text not null check (char_length(reason) between 1 and 500),
  status       public.report_status not null default 'open',
  created_at   timestamptz not null default now()
);
create index reports_event_id_idx on public.reports (event_id);
