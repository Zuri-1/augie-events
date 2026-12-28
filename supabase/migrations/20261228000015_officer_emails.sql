-- =====================================================================
-- 15: Officer emails
-- What the daily email job (src/app/api/cron/officer-emails) needs: each
-- person's on/off choice, and a record of what was sent so nobody gets the
-- same email twice. Safe to run more than once.
-- =====================================================================

-- Everyone can change this on their own profile (the switch is on Me).
alter table public.profiles
  add column if not exists officer_emails boolean not null default true;

-- ref says what the email was about: a club, an event and its date, or a day.
create table if not exists public.email_log (
  kind     text not null check (kind in ('welcome', 'tomorrow', 'quiet')),
  email    text not null,
  ref      text not null,
  sent_at  timestamptz not null default now(),
  primary key (kind, email, ref)
);
-- No policies: the website can't read or write it, only the job's secret key.
alter table public.email_log enable row level security;
revoke all on public.email_log from anon, authenticated;

grant usage on schema public to service_role;
grant select on public.profiles, public.orgs, public.org_execs, public.exec_invites, public.events
  to service_role;
grant select, insert, delete on public.email_log to service_role;
