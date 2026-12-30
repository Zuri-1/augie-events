-- =====================================================================
-- 16: No reading without signing in
-- Before this, anyone with the site's public key could read groups, officers
-- (with their emails), IMs and events. Now only signed-in people can.
-- The website itself reads these lists with its server key, so before running
-- this, SUPABASE_SECRET_KEY must be set in Vercel and the site redeployed.
-- (Files 14 and 15 belong to the officer emails; this one doesn't need them.)
-- Safe to run more than once.
-- =====================================================================

-- The website's server key may read the four lists.
grant usage on schema public to service_role;
grant select on public.orgs, public.org_officers, public.ims, public.events to service_role;

-- Signed-out visitors may not.
revoke select on public.orgs, public.org_officers, public.ims, public.events from anon;

drop policy if exists "orgs: public read" on public.orgs;
drop policy if exists "orgs: signed-in read" on public.orgs;
create policy "orgs: signed-in read" on public.orgs
  for select to authenticated using (true);

drop policy if exists "org_officers: public read" on public.org_officers;
drop policy if exists "org_officers: signed-in read" on public.org_officers;
create policy "org_officers: signed-in read" on public.org_officers
  for select to authenticated using (true);

drop policy if exists "ims: public read" on public.ims;
drop policy if exists "ims: signed-in read" on public.ims;
create policy "ims: signed-in read" on public.ims
  for select to authenticated using (true);

drop policy if exists "events: public read" on public.events;
drop policy if exists "events: signed-in read" on public.events;
create policy "events: signed-in read" on public.events
  for select to authenticated using (true);
