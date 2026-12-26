-- =====================================================================
-- 12: Links and posters
-- Sign-up links must be https, button labels come from a fixed list, IM
-- pages can only link to IMLeagues, and a poster must be a file uploaded to
-- the app's "posters" bucket. src/lib/links.ts has the same rules.
-- "not valid" leaves rows already here alone. Safe to run more than once.
-- =====================================================================

alter table public.events
  drop constraint if exists events_signup_url_https,
  add constraint events_signup_url_https check (
    signup_url = ''
    or (char_length(signup_url) <= 2000 and signup_url ~* '^https://[a-z0-9.-]+(:[0-9]+)?([/?#][^[:space:]]*)?$')
  ) not valid,
  drop constraint if exists events_signup_label_known,
  add constraint events_signup_label_known check (
    signup_label in ('RSVP', 'Sign up', 'Sign up on IMLeagues')
  ) not valid,
  drop constraint if exists events_poster_in_bucket,
  add constraint events_poster_in_bucket check (
    poster_url is null
    or poster_url ~ '^https://[a-z0-9-]+\.supabase\.co/storage/v1/object/public/posters/[0-9a-f-]{36}/[0-9a-f-]{36}\.jpg$'
  ) not valid;

alter table public.ims
  drop constraint if exists ims_imleagues_url,
  add constraint ims_imleagues_url check (
    imleagues_url is null
    or imleagues_url ~* '^https://([a-z0-9-]+\.)*imleagues\.com([/?#][^[:space:]]*)?$'
  ) not valid;

alter table public.orgs
  drop constraint if exists orgs_logo_url_https,
  add constraint orgs_logo_url_https check (logo_url is null or logo_url ~* '^https://[a-z0-9.-]+/[^[:space:]]*$') not valid;

-- The poster has to exist in the bucket, in the folder of the person adding
-- it, so a post can't point at (and later delete) someone else's file.
create or replace function public.check_event_poster()
returns trigger
language plpgsql security definer set search_path = public
as $$
declare
  path text := split_part(new.poster_url, '/object/public/posters/', 2);
begin
  if new.poster_url is null or auth.uid() is null
     or (tg_op = 'UPDATE' and new.poster_url is not distinct from old.poster_url) then
    return new;
  end if;
  if split_part(path, '/', 1) <> auth.uid()::text
     or not exists (select 1 from storage.objects where bucket_id = 'posters' and name = path) then
    raise exception 'Upload the poster through the app first';
  end if;
  return new;
end;
$$;

drop trigger if exists events_check_poster on public.events;
create trigger events_check_poster
  before insert or update of poster_url on public.events
  for each row execute function public.check_event_poster();
