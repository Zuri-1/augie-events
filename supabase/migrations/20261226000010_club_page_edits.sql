-- =====================================================================
-- 10: What Execs can edit on their club's page
-- Execs (and IM Staff, for Rec Sports) can change the descriptive fields
-- listed below. Everything else, such as the name, type, web address (slug)
-- and active/inactive status, is the Director's. Otherwise an Exec could
-- turn their club into "Intramurals". Safe to run more than once.
-- =====================================================================

create or replace function public.guard_org_change()
returns trigger
language plpgsql security definer set search_path = public
as $$
declare
  open_fields constant text[] := array[
    'category', 'description', 'meets', 'member_count', 'instagram', 'logo_url'
  ];
begin
  -- auth.uid() is null in the SQL Editor.
  if auth.uid() is null or public.my_role() = 'director' then
    return new;
  end if;
  -- Compare the rows without the open fields. A column added later is the
  -- Director's until it's added to the list.
  if (to_jsonb(new) - open_fields) is distinct from (to_jsonb(old) - open_fields) then
    raise exception 'Only the Director can change a group''s name, type, web address or status';
  end if;
  return new;
end;
$$;

drop trigger if exists orgs_guard on public.orgs;
create trigger orgs_guard
  before update on public.orgs
  for each row execute function public.guard_org_change();
