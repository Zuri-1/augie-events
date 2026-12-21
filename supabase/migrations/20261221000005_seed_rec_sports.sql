-- =====================================================================
-- 5 of 5: Starting data
-- Rec Sports runs every IM, so it exists from day one (it was the only
-- group in src/lib/data.ts). Clubs and IM leagues get added later.
-- =====================================================================

insert into public.orgs (slug, name, type, category, description, meets)
values (
  'rec-sports',
  'Rec Sports',
  'im',
  'Intramurals',
  'Runs every IM league on campus. Sign-ups, schedules and standings live on IMLeagues.',
  'Leagues run all year'
)
on conflict (slug) do nothing;
