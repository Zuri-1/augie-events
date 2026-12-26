-- =====================================================================
-- 13: Deleting posters
-- Deleting a file needs permission to see it as well as to delete it, so
-- file 4's delete rule never worked by itself. These two rules let the app
-- remove the poster along with its post:
--   - the person who uploaded it, IM Staff and the Director: always
--   - an Exec: once no post uses it (they just deleted a co-Exec's post)
-- Anyone can still open a poster by its link while it exists.
-- Safe to run more than once.
-- =====================================================================

create or replace function public.can_remove_poster(file_name text, file_owner text)
returns boolean
language sql stable security definer set search_path = public
as $$
  select file_owner = auth.uid()::text
    or public.my_role() in ('im_staff', 'director')
    or (
      public.my_role() = 'exec'
      and not exists (
        select 1 from public.events
        where split_part(poster_url, '/object/public/posters/', 2) = file_name
      )
    )
$$;
revoke execute on function public.can_remove_poster(text, text) from public, anon;
grant execute on function public.can_remove_poster(text, text) to authenticated;

drop policy if exists "posters: see removable" on storage.objects;
create policy "posters: see removable" on storage.objects
  for select to authenticated
  using (bucket_id = 'posters' and public.can_remove_poster(name, owner_id));

drop policy if exists "posters: owner or staff delete" on storage.objects;
drop policy if exists "posters: delete removable" on storage.objects;
create policy "posters: delete removable" on storage.objects
  for delete to authenticated
  using (bucket_id = 'posters' and public.can_remove_poster(name, owner_id));
