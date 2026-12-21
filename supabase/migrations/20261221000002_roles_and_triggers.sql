-- =====================================================================
-- 2 of 5: Role helpers and triggers
-- Roles, lowest to highest: student < exec < im_staff < director
--   student  : read, like, save, follow, report
--   exec     : post and edit events for the clubs they're linked to (org_execs)
--   im_staff : post and edit IM events, remove any post, review reports
--   director : everything, plus assigning roles and club Execs
-- =====================================================================

-- ---------- Helpers used by the policies -----------------------------
-- "security definer" lets these read profiles/org_execs without tripping
-- over those tables' own policies. Each one only answers a yes/no question
-- about the signed-in user, so nothing private leaks.

-- The signed-in user's role ('student' when signed out or missing).
create or replace function public.my_role()
returns public.user_role
language sql stable security definer set search_path = public
as $$
  select coalesce(
    (select role from public.profiles where id = auth.uid()),
    'student'::public.user_role
  )
$$;

-- Is the signed-in user an Exec of this club?
create or replace function public.is_exec_of(target_org uuid)
returns boolean
language sql stable security definer set search_path = public
as $$
  select public.my_role() = 'exec'
     and exists (
       select 1 from public.org_execs
       where org_id = target_org and user_id = auth.uid()
     )
$$;

-- Can the signed-in user post and edit events for this group?
--   Director: any group. IM Staff: Rec Sports (type 'im'). Exec: their own clubs.
create or replace function public.can_manage_org(target_org uuid)
returns boolean
language sql stable security definer set search_path = public
as $$
  select case public.my_role()
    when 'director' then true
    when 'im_staff' then exists (select 1 from public.orgs where id = target_org and type = 'im')
    when 'exec'     then public.is_exec_of(target_org)
    else false
  end
$$;

-- ---------- New sign-ins ---------------------------------------------

-- Make a profile the first time someone signs in. Any email that isn't
-- @augustana.edu is rejected, so the sign-in itself fails.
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

-- ---------- Profiles: nobody promotes themselves ---------------------

-- Only a Director may change a role, and nobody may change their email.
-- auth.uid() is null in the SQL Editor, which is how the first Director
-- gets set up (see the README).
create or replace function public.guard_profile_change()
returns trigger
language plpgsql security definer set search_path = public
as $$
begin
  if auth.uid() is null then
    return new;
  end if;
  if new.role is distinct from old.role and public.my_role() <> 'director' then
    raise exception 'Only the Director can change roles';
  end if;
  if new.email is distinct from old.email or new.id is distinct from old.id then
    raise exception 'Email cannot be changed';
  end if;
  return new;
end;
$$;

create trigger profiles_guard
  before update on public.profiles
  for each row execute function public.guard_profile_change();

-- ---------- Events: housekeeping -------------------------------------

-- Keep updated_at current when a post is edited (not when someone likes it).
create or replace function public.touch_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

create trigger events_touch_updated_at
  before update on public.events
  for each row
  when (old.like_count is not distinct from new.like_count)
  execute function public.touch_updated_at();

-- Keep events.like_count in step with the likes table, so the feed can show
-- counts without anyone being able to see who liked what.
create or replace function public.sync_like_count()
returns trigger
language plpgsql security definer set search_path = public
as $$
begin
  if tg_op = 'INSERT' then
    update public.events set like_count = like_count + 1 where id = new.event_id;
  elsif tg_op = 'DELETE' then
    update public.events set like_count = greatest(like_count - 1, 0) where id = old.event_id;
  end if;
  return null;
end;
$$;

create trigger likes_sync_count
  after insert or delete on public.likes
  for each row execute function public.sync_like_count();

-- An IM event has to belong to the group that runs that IM (Rec Sports).
create or replace function public.check_event_im()
returns trigger
language plpgsql security definer set search_path = public
as $$
begin
  if new.im_id is not null
     and not exists (select 1 from public.ims where id = new.im_id and org_id = new.org_id) then
    raise exception 'That IM belongs to a different group';
  end if;
  return new;
end;
$$;

create trigger events_check_im
  before insert or update of im_id, org_id on public.events
  for each row execute function public.check_event_im();
