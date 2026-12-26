-- =====================================================================
-- 7: First and last names
-- The app asks for these the first time someone signs in (an email link
-- carries no name). full_name stays, kept in step, for "Posted by" and the
-- Admin list.
-- =====================================================================

alter table public.profiles
  add column if not exists first_name text check (char_length(first_name) between 1 and 60),
  add column if not exists last_name  text check (char_length(last_name)  between 1 and 60);

-- Keep full_name = "First Last" whenever the names change.
create or replace function public.sync_full_name()
returns trigger
language plpgsql
as $$
begin
  if new.first_name is not null and new.last_name is not null then
    new.full_name = new.first_name || ' ' || new.last_name;
  end if;
  return new;
end;
$$;

drop trigger if exists profiles_sync_full_name on public.profiles;
create trigger profiles_sync_full_name
  before insert or update of first_name, last_name on public.profiles
  for each row execute function public.sync_full_name();
