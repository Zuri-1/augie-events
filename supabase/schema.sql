-- =====================================================================
-- Augie Events — database plan (NOT RUN YET)
-- Paste into Supabase → SQL Editor and run once, after review.
--
-- Roles:  student < exec < im_staff < director
--   student  : read, react, save, follow, report
--   exec     : post/edit/delete events for clubs they're linked to (org_execs)
--   im_staff : post/edit IM events, remove ANY post, review reports
--   director : everything, plus assign roles and club execs
-- Every rule below is enforced by Row Level Security (RLS) in the database,
-- so it holds even if someone bypasses the website.
-- =====================================================================

-- ---------- Types ----------------------------------------------------
create type public.user_role     as enum ('student', 'exec', 'im_staff', 'director');
create type public.org_type      as enum ('club', 'im');
create type public.org_status    as enum ('active', 'inactive');
create type public.report_status as enum ('open', 'resolved', 'dismissed');

-- ---------- Tables ---------------------------------------------------

-- One row per signed-in person. Created automatically on first sign-in.
create table public.profiles (
  id          uuid primary key references auth.users (id) on delete cascade,
  email       text not null unique check (email ilike '%@augustana.edu'),
  full_name   text,
  avatar_url  text,
  role        public.user_role not null default 'student',
  created_at  timestamptz not null default now()
);

-- Clubs and IM sports.
create table public.orgs (
  id                  uuid primary key default gen_random_uuid(),
  name                text not null,
  slug                text not null unique,          -- used in URLs, e.g. /orgs/chess-club
  type                public.org_type not null,
  status              public.org_status not null default 'active',
  description         text,
  logo_url            text,
  imleagues_url       text,                          -- mainly for IMs
  socials             jsonb not null default '{}',   -- e.g. {"instagram": "https://..."}
  tech_contact_name   text,
  tech_contact_email  text,
  created_at          timestamptz not null default now()
);

-- Which Execs run which club. (Needed so an Exec can only post for their own club.)
create table public.org_execs (
  org_id   uuid not null references public.orgs (id) on delete cascade,
  user_id  uuid not null references public.profiles (id) on delete cascade,
  primary key (org_id, user_id)
);

-- Event posts.
create table public.posts (
  id           uuid primary key default gen_random_uuid(),
  org_id       uuid not null references public.orgs (id) on delete cascade,
  author_id    uuid references public.profiles (id) on delete set null,
  title        text not null,
  description  text,
  starts_at    timestamptz not null,
  ends_at      timestamptz not null,
  location     text,
  poster_url   text,              -- image in the "posters" storage bucket
  signup_url   text,              -- IMLeagues link or club form
  created_at   timestamptz not null default now(),
  updated_at   timestamptz not null default now(),
  check (ends_at >= starts_at)
);
create index posts_starts_at_idx on public.posts (starts_at);
create index posts_org_id_idx    on public.posts (org_id);

-- Students following clubs/IMs.
create table public.follows (
  user_id     uuid not null references public.profiles (id) on delete cascade,
  org_id      uuid not null references public.orgs (id) on delete cascade,
  created_at  timestamptz not null default now(),
  primary key (user_id, org_id)
);

-- Students saving posts.
create table public.saves (
  user_id     uuid not null references public.profiles (id) on delete cascade,
  post_id     uuid not null references public.posts (id) on delete cascade,
  created_at  timestamptz not null default now(),
  primary key (user_id, post_id)
);

-- Emoji reactions on posts (one row per person per emoji per post).
create table public.reactions (
  user_id     uuid not null references public.profiles (id) on delete cascade,
  post_id     uuid not null references public.posts (id) on delete cascade,
  emoji       text not null check (char_length(emoji) between 1 and 16),
  created_at  timestamptz not null default now(),
  primary key (user_id, post_id, emoji)
);

-- Reports of problem posts, reviewed by IM Staff / Director.
create table public.reports (
  id           uuid primary key default gen_random_uuid(),
  post_id      uuid not null references public.posts (id) on delete cascade,
  reporter_id  uuid references public.profiles (id) on delete set null,
  reason       text not null,
  status       public.report_status not null default 'open',
  created_at   timestamptz not null default now()
);

-- ---------- Helper functions (used by the policies) ------------------

-- The signed-in user's role ('student' if somehow missing).
create or replace function public.my_role()
returns public.user_role
language sql stable security definer set search_path = public
as $$
  select coalesce((select role from public.profiles where id = auth.uid()), 'student'::public.user_role)
$$;

-- Is the signed-in user an Exec of this org?
create or replace function public.is_exec_of(target_org uuid)
returns boolean
language sql stable security definer set search_path = public
as $$
  select public.my_role() = 'exec'
     and exists (select 1 from public.org_execs where org_id = target_org and user_id = auth.uid())
$$;

-- What type is this org (club or im)?
create or replace function public.org_type_of(target_org uuid)
returns public.org_type
language sql stable security definer set search_path = public
as $$
  select type from public.orgs where id = target_org
$$;

-- Can the signed-in user post/edit events for this org?
create or replace function public.can_manage_posts(target_org uuid)
returns boolean
language sql stable security definer set search_path = public
as $$
  select public.my_role() = 'director'
      or (public.my_role() = 'im_staff' and public.org_type_of(target_org) = 'im')
      or public.is_exec_of(target_org)
$$;

-- ---------- Triggers -------------------------------------------------

-- Create a profile when someone signs in for the first time.
-- Rejects any email that isn't @augustana.edu (the sign-in fails).
create or replace function public.handle_new_user()
returns trigger
language plpgsql security definer set search_path = public
as $$
begin
  if new.email is null or new.email not ilike '%@augustana.edu' then
    raise exception 'Only @augustana.edu accounts can sign in';
  end if;
  insert into public.profiles (id, email, full_name, avatar_url)
  values (
    new.id,
    new.email,
    new.raw_user_meta_data ->> 'full_name',
    new.raw_user_meta_data ->> 'avatar_url'
  );
  return new;
end;
$$;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- Only a Director may change anyone's role (stops people promoting themselves).
-- auth.uid() is null for server-side admin tasks run with the service role key.
create or replace function public.guard_role_change()
returns trigger
language plpgsql security definer set search_path = public
as $$
begin
  if new.role is distinct from old.role
     and auth.uid() is not null
     and public.my_role() <> 'director' then
    raise exception 'Only a Director can change roles';
  end if;
  if new.email is distinct from old.email and auth.uid() is not null then
    raise exception 'Email cannot be changed';
  end if;
  return new;
end;
$$;

create trigger profiles_guard_role
  before update on public.profiles
  for each row execute function public.guard_role_change();

-- Keep posts.updated_at current.
create or replace function public.touch_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

create trigger posts_touch_updated_at
  before update on public.posts
  for each row execute function public.touch_updated_at();

-- ---------- Row Level Security ---------------------------------------
alter table public.profiles  enable row level security;
alter table public.orgs      enable row level security;
alter table public.org_execs enable row level security;
alter table public.posts     enable row level security;
alter table public.follows   enable row level security;
alter table public.saves     enable row level security;
alter table public.reactions enable row level security;
alter table public.reports   enable row level security;

-- PROFILES: signed-in users can see names/avatars; edit only their own row
-- (role changes are blocked by the trigger above unless Director).
create policy "profiles: read" on public.profiles
  for select to authenticated using (true);
create policy "profiles: update self or director" on public.profiles
  for update to authenticated
  using (id = auth.uid() or public.my_role() = 'director')
  with check (id = auth.uid() or public.my_role() = 'director');

-- ORGS: everyone signed in can read. Director creates/deletes.
-- Director edits any; IM Staff edit IMs; Execs edit their own club's page.
create policy "orgs: read" on public.orgs
  for select to authenticated using (true);
create policy "orgs: director insert" on public.orgs
  for insert to authenticated with check (public.my_role() = 'director');
create policy "orgs: update" on public.orgs
  for update to authenticated
  using (
    public.my_role() = 'director'
    or (public.my_role() = 'im_staff' and type = 'im')
    or public.is_exec_of(id)
  )
  with check (
    public.my_role() = 'director'
    or (public.my_role() = 'im_staff' and type = 'im')
    or public.is_exec_of(id)
  );
create policy "orgs: director delete" on public.orgs
  for delete to authenticated using (public.my_role() = 'director');

-- ORG_EXECS: readable; only Director adds/removes Execs.
create policy "org_execs: read" on public.org_execs
  for select to authenticated using (true);
create policy "org_execs: director insert" on public.org_execs
  for insert to authenticated with check (public.my_role() = 'director');
create policy "org_execs: director delete" on public.org_execs
  for delete to authenticated using (public.my_role() = 'director');

-- POSTS: everyone signed in reads. Create/edit only for orgs you manage.
-- Delete: whoever manages the org, plus IM Staff can remove ANY post.
create policy "posts: read" on public.posts
  for select to authenticated using (true);
create policy "posts: insert" on public.posts
  for insert to authenticated
  with check (author_id = auth.uid() and public.can_manage_posts(org_id));
create policy "posts: update" on public.posts
  for update to authenticated
  using (public.can_manage_posts(org_id))
  with check (public.can_manage_posts(org_id));
create policy "posts: delete" on public.posts
  for delete to authenticated
  using (public.can_manage_posts(org_id) or public.my_role() = 'im_staff');

-- FOLLOWS / SAVES: private to each user.
create policy "follows: own" on public.follows
  for all to authenticated
  using (user_id = auth.uid()) with check (user_id = auth.uid());
create policy "saves: own" on public.saves
  for all to authenticated
  using (user_id = auth.uid()) with check (user_id = auth.uid());

-- REACTIONS: counts are public; you can only add/remove your own.
create policy "reactions: read" on public.reactions
  for select to authenticated using (true);
create policy "reactions: insert own" on public.reactions
  for insert to authenticated with check (user_id = auth.uid());
create policy "reactions: delete own" on public.reactions
  for delete to authenticated using (user_id = auth.uid());

-- REPORTS: anyone can file; reporter sees their own; IM Staff/Director see and resolve all.
create policy "reports: insert" on public.reports
  for insert to authenticated with check (reporter_id = auth.uid());
create policy "reports: read" on public.reports
  for select to authenticated
  using (reporter_id = auth.uid() or public.my_role() in ('im_staff', 'director'));
create policy "reports: update" on public.reports
  for update to authenticated
  using (public.my_role() in ('im_staff', 'director'))
  with check (public.my_role() in ('im_staff', 'director'));

-- ---------- Image storage (event posters) ----------------------------
-- Public bucket: anyone can view posters; only Execs/IM Staff/Director upload.
insert into storage.buckets (id, name, public)
values ('posters', 'posters', true)
on conflict (id) do nothing;

create policy "posters: staff upload" on storage.objects
  for insert to authenticated
  with check (bucket_id = 'posters' and public.my_role() in ('exec', 'im_staff', 'director'));
create policy "posters: owner or staff delete" on storage.objects
  for delete to authenticated
  using (bucket_id = 'posters'
         and (owner = auth.uid() or public.my_role() in ('im_staff', 'director')));
