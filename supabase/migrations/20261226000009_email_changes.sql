-- =====================================================================
-- 9: Accounts stay on an Augustana email
-- File 2 checks the address when an account is made. This checks it again
-- when someone changes it, so nobody can move their account (and any Exec
-- or staff access) to a personal address. Safe to run more than once.
-- =====================================================================

-- Supabase keeps the requested address in email_change until it's confirmed,
-- then copies it to email. Both are checked, so the request itself fails.
create or replace function public.guard_auth_email()
returns trigger
language plpgsql security definer set search_path = public
as $$
begin
  if new.email is distinct from old.email
     and (new.email is null or new.email not ilike '%@augustana.edu') then
    raise exception 'Only @augustana.edu emails can be used';
  end if;
  if new.email_change is distinct from old.email_change
     and coalesce(new.email_change, '') <> ''
     and new.email_change not ilike '%@augustana.edu' then
    raise exception 'Only @augustana.edu emails can be used';
  end if;
  return new;
end;
$$;

drop trigger if exists on_auth_email_guard on auth.users;
create trigger on_auth_email_guard
  before update of email, email_change on auth.users
  for each row execute function public.guard_auth_email();

-- When someone moves to a new Augustana address, the Admin screen shows it.
create or replace function public.sync_profile_email()
returns trigger
language plpgsql security definer set search_path = public
as $$
begin
  update public.profiles set email = new.email where id = new.id;
  return new;
end;
$$;

drop trigger if exists on_auth_email_changed on auth.users;
create trigger on_auth_email_changed
  after update of email on auth.users
  for each row
  when (new.email is distinct from old.email)
  execute function public.sync_profile_email();
