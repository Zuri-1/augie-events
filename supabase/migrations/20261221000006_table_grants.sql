-- =====================================================================
-- 6 of 6: Table access for the app's roles
-- Newer Supabase projects don't hand the app's roles (anon = signed out,
-- authenticated = signed in) access to new tables automatically. These
-- grants open each table to the right role; the Row Level Security rules
-- in file 3 still decide which rows each person can see or change.
-- Signed-out visitors get no access to profiles, likes, saves, follows or
-- reports. Safe to run more than once.
-- =====================================================================

grant usage on schema public to anon, authenticated;

-- Anyone, even signed out, can read groups, officers, IMs and events.
grant select on public.orgs, public.org_officers, public.ims, public.events
  to anon, authenticated;

-- Signed-in people. (Insert/update on events is limited to certain columns
-- in file 3.)
grant select, update on public.profiles to authenticated;
grant insert, update, delete on public.orgs, public.org_officers, public.ims to authenticated;
grant select, insert, delete on public.org_execs to authenticated;
grant delete on public.events to authenticated;
grant select, insert, delete on public.likes, public.saves, public.follows to authenticated;
grant select, insert, update on public.reports to authenticated;

-- The helpers the rules call.
grant execute on function public.my_role(), public.is_exec_of(uuid), public.can_manage_org(uuid)
  to anon, authenticated;
