-- =====================================================================
-- 4 of 5: Poster images
-- A public bucket: anyone can view a poster. Only Execs, IM Staff and the
-- Director can upload, and only images up to 5 MB.
-- =====================================================================

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('posters', 'posters', true, 5242880, array['image/jpeg', 'image/png', 'image/webp'])
on conflict (id) do nothing;

create policy "posters: posters upload" on storage.objects
  for insert to authenticated
  with check (bucket_id = 'posters' and public.my_role() in ('exec', 'im_staff', 'director'));

create policy "posters: owner or staff delete" on storage.objects
  for delete to authenticated
  using (
    bucket_id = 'posters'
    and (owner_id = (select auth.uid())::text or public.my_role() in ('im_staff', 'director'))
  );
