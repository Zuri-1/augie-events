-- =====================================================================
-- 11: Sensible dates only
-- Postgres accepts dates like "infinity" or the year 20270, which the
-- website can't show. "not valid" means new and edited rows are checked
-- while rows already here are left alone. Safe to run more than once.
-- =====================================================================

alter table public.events
  drop constraint if exists events_dates_in_range,
  add constraint events_dates_in_range check (
    starts_at >= '2020-01-01Z' and starts_at < '2100-01-01Z'
    and ends_at >= '2020-01-01Z' and ends_at < '2100-01-01Z'
    and (signup_by is null or (signup_by >= '2020-01-01Z' and signup_by < '2100-01-01Z'))
  ) not valid;

alter table public.ims
  drop constraint if exists ims_signup_by_in_range,
  add constraint ims_signup_by_in_range check (
    signup_by is null or (signup_by >= '2020-01-01Z' and signup_by < '2100-01-01Z')
  ) not valid;
