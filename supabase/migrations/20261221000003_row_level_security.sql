-- =====================================================================
-- 3 of 5: Row Level Security
-- These rules live in the database, so they hold even if someone skips the
-- website and calls Supabase directly with the public key.
--
-- Who can do what:
--   Anyone, even signed out : read groups, officers, IMs and events
--   Students                : like, save, follow and report (their own rows only)
--   Execs                   : post and edit events for their own clubs
--   IM Staff                : post and edit IM events, remove any event
--   Director                : all of the above, plus roles, Execs and groups
-- =====================================================================

alter table public.profiles     enable row level security;
alter table public.orgs         enable row level security;
alter table public.org_officers enable row level security;
alter table public.org_execs    enable row level security;
alter table public.ims          enable row level security;
alter table public.events       enable row level security;
alter table public.likes        enable row level security;
alter table public.saves        enable row level security;
alter table public.follows      enable row level security;
alter table public.reports      enable row level security;

-- ---------- Profiles -------------------------------------------------
-- Signed-in users can see names (for "Posted by" and the Admin screen).
-- You can edit your own name/photo; role changes are blocked by a trigger
-- unless you're the Director.
create policy "profiles: signed-in read" on public.profiles
  for select to authenticated using (true);
create policy "profiles: update self or director" on public.profiles
  for update to authenticated
  using (id = (select auth.uid()) or public.my_role() = 'director')
  with check (id = (select auth.uid()) or public.my_role() = 'director');

-- ---------- Groups ---------------------------------------------------
-- Public read. Director adds and deletes groups. Director, IM Staff (for
-- Rec Sports) and a club's own Execs can edit its page.
create policy "orgs: public read" on public.orgs
  for select to anon, authenticated using (true);
create policy "orgs: director insert" on public.orgs
  for insert to authenticated with check (public.my_role() = 'director');
create policy "orgs: managers update" on public.orgs
  for update to authenticated
  using (public.can_manage_org(id)) with check (public.can_manage_org(id));
create policy "orgs: director delete" on public.orgs
  for delete to authenticated using (public.my_role() = 'director');

create policy "org_officers: public read" on public.org_officers
  for select to anon, authenticated using (true);
create policy "org_officers: managers write" on public.org_officers
  for all to authenticated
  using (public.can_manage_org(org_id)) with check (public.can_manage_org(org_id));

-- Only the Director decides who is an Exec. Signed-in users can read the list.
create policy "org_execs: signed-in read" on public.org_execs
  for select to authenticated using (true);
create policy "org_execs: director insert" on public.org_execs
  for insert to authenticated with check (public.my_role() = 'director');
create policy "org_execs: director delete" on public.org_execs
  for delete to authenticated using (public.my_role() = 'director');

-- ---------- IMs ------------------------------------------------------
create policy "ims: public read" on public.ims
  for select to anon, authenticated using (true);
create policy "ims: staff write" on public.ims
  for all to authenticated
  using (public.my_role() in ('im_staff', 'director'))
  with check (public.my_role() in ('im_staff', 'director'));

-- ---------- Events ---------------------------------------------------
-- Public read. Only people who manage the group can post or edit, and a new
-- post is always signed with your own id. IM Staff can also remove any post.
create policy "events: public read" on public.events
  for select to anon, authenticated using (true);
create policy "events: managers insert" on public.events
  for insert to authenticated
  with check (author_id = (select auth.uid()) and public.can_manage_org(org_id));
create policy "events: managers update" on public.events
  for update to authenticated
  using (public.can_manage_org(org_id)) with check (public.can_manage_org(org_id));
create policy "events: managers or staff delete" on public.events
  for delete to authenticated
  using (public.can_manage_org(org_id) or public.my_role() = 'im_staff');

-- Nobody edits like_count, author or timestamps by hand: only these columns
-- can be written from the app. (Triggers still update like_count.)
revoke insert, update on public.events from anon, authenticated;
grant insert (org_id, im_id, author_id, title, poster_line1, poster_line2, poster_url,
              starts_at, ends_at, location, location_note, teams, description,
              signup_by, signup_url, signup_label)
  on public.events to authenticated;
grant update (org_id, im_id, title, poster_line1, poster_line2, poster_url,
              starts_at, ends_at, location, location_note, teams, description,
              signup_by, signup_url, signup_label)
  on public.events to authenticated;

-- ---------- Likes, saves, follows: your own rows only ----------------
-- Saves and follows are private. Likes are private too; the public count
-- is events.like_count.
create policy "likes: own" on public.likes
  for all to authenticated
  using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()));
create policy "saves: own" on public.saves
  for all to authenticated
  using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()));
create policy "follows: own" on public.follows
  for all to authenticated
  using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()));

-- ---------- Reports --------------------------------------------------
-- Anyone signed in can report a post; you see your own reports. IM Staff
-- and the Director see and resolve all of them.
create policy "reports: file own" on public.reports
  for insert to authenticated with check (reporter_id = (select auth.uid()));
create policy "reports: read own or staff" on public.reports
  for select to authenticated
  using (reporter_id = (select auth.uid()) or public.my_role() in ('im_staff', 'director'));
create policy "reports: staff update" on public.reports
  for update to authenticated
  using (public.my_role() in ('im_staff', 'director'))
  with check (public.my_role() in ('im_staff', 'director'));
