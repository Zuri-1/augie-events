-- =====================================================================
-- 8: Profiles are private
-- Before this, any signed-in student could list everyone's email and role.
-- Now you see your own profile, and IM Staff and the Director see everyone
-- (the Admin screen needs that). Safe to run more than once.
-- =====================================================================

drop policy if exists "profiles: signed-in read" on public.profiles;
drop policy if exists "profiles: read own or staff" on public.profiles;
create policy "profiles: read own or staff" on public.profiles
  for select to authenticated
  using (id = (select auth.uid()) or (select public.my_role()) in ('im_staff', 'director'));

-- Same for the list of who is an Exec of which club.
drop policy if exists "org_execs: signed-in read" on public.org_execs;
drop policy if exists "org_execs: read own or staff" on public.org_execs;
create policy "org_execs: read own or staff" on public.org_execs
  for select to authenticated
  using (user_id = (select auth.uid()) or (select public.my_role()) in ('im_staff', 'director'));
