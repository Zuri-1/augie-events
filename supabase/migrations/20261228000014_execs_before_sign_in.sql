-- =====================================================================
-- 14: Add Execs before they sign in
-- Officers can be added from a list. Anyone who hasn't signed in yet waits
-- in exec_invites and becomes an Exec the first time they do.
-- Safe to run more than once.
-- =====================================================================

create table if not exists public.exec_invites (
  org_id      uuid not null references public.orgs (id) on delete cascade,
  email       text not null check (email = lower(email) and email ~ '^[^@[:space:]]+@augustana\.edu$'),
  created_at  timestamptz not null default now(),
  primary key (org_id, email)
);
alter table public.exec_invites enable row level security;

drop policy if exists "exec_invites: staff read" on public.exec_invites;
create policy "exec_invites: staff read" on public.exec_invites
  for select to authenticated
  using ((select public.my_role()) in ('im_staff', 'director'));
drop policy if exists "exec_invites: director delete" on public.exec_invites;
create policy "exec_invites: director delete" on public.exec_invites
  for delete to authenticated using ((select public.my_role()) = 'director');

revoke all on public.exec_invites from anon, authenticated;
grant select, delete on public.exec_invites to authenticated;

-- Make someone an Exec of a club: right away if they've signed in, otherwise
-- as soon as they do. Answers 'added' or 'waiting'. IM Staff and the Director
-- keep their higher role.
create or replace function public.add_club_exec(target_org uuid, officer_email text)
returns text
language plpgsql security definer set search_path = public
as $$
declare
  address text := lower(trim(officer_email));
  person  uuid;
begin
  -- auth.uid() is null in the SQL Editor. Signed-out visitors can't call this.
  if auth.uid() is not null and public.my_role() <> 'director' then
    raise exception 'Only the Director can add Execs';
  end if;
  if not exists (select 1 from public.orgs where id = target_org and type = 'club') then
    raise exception 'Execs belong to a club';
  end if;

  -- An account whose email was never confirmed doesn't count as signed in.
  select p.id into person
  from public.profiles p join auth.users u on u.id = p.id
  where lower(p.email) = address and u.email_confirmed_at is not null;

  if person is null then
    insert into public.exec_invites (org_id, email) values (target_org, address)
    on conflict do nothing;
    return 'waiting';
  end if;

  insert into public.org_execs (org_id, user_id) values (target_org, person)
  on conflict do nothing;
  update public.profiles set role = 'exec' where id = person and role = 'student';
  return 'added';
end;
$$;
revoke execute on function public.add_club_exec(uuid, text) from public, anon;
grant execute on function public.add_club_exec(uuid, text) to authenticated;

-- The app has no passwords. Clearing one when the email is confirmed means
-- nobody can sign up with an officer's address and their own password, then
-- share the account once the officer confirms it.
create or replace function public.clear_unused_password()
returns trigger
language plpgsql security definer set search_path = public
as $$
begin
  new.encrypted_password = null;
  return new;
end;
$$;

drop trigger if exists on_auth_email_confirmed on auth.users;
create trigger on_auth_email_confirmed
  before update of email_confirmed_at on auth.users
  for each row
  when (old.email_confirmed_at is null and new.email_confirmed_at is not null)
  execute function public.clear_unused_password();

-- First confirmed sign-in: turn waiting invites into Exec access.
create or replace function public.claim_exec_invites()
returns trigger
language plpgsql security definer set search_path = public
as $$
begin
  insert into public.org_execs (org_id, user_id)
  select org_id, new.id from public.exec_invites where email = lower(new.email)
  on conflict do nothing;
  if found then
    update public.profiles set role = 'exec' where id = new.id and role = 'student';
  end if;
  delete from public.exec_invites where email = lower(new.email);
  return new;
end;
$$;

-- Triggers run in name order: "ready" comes after "created", which makes the
-- profile this one needs.
drop trigger if exists on_auth_user_ready on auth.users;
create trigger on_auth_user_ready
  after insert on auth.users
  for each row when (new.email_confirmed_at is not null)
  execute function public.claim_exec_invites();
drop trigger if exists on_auth_user_ready_update on auth.users;
create trigger on_auth_user_ready_update
  after update of email_confirmed_at on auth.users
  for each row
  when (old.email_confirmed_at is null and new.email_confirmed_at is not null)
  execute function public.claim_exec_invites();

revoke execute on function public.clear_unused_password(), public.claim_exec_invites()
  from public, anon, authenticated;
