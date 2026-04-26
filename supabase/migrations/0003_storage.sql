-- Storage bucket for listing photos.
-- Run this AFTER the schema/RLS migrations, ideally via Supabase dashboard
-- (Storage settings) or the supabase CLI. The SQL form below also works.

insert into storage.buckets (id, name, public)
values ('listing-photos', 'listing-photos', true)
on conflict (id) do nothing;

-- Allow public reads from this bucket (photos are shown on public listings).
drop policy if exists listing_photos_public_read on storage.objects;
create policy listing_photos_public_read
  on storage.objects for select
  using (bucket_id = 'listing-photos');

-- Owners can upload/update/delete photos in folders named after their auth uid:
--   listing-photos/<owner_uid>/<listing_id>/<filename>
drop policy if exists listing_photos_owner_write on storage.objects;
create policy listing_photos_owner_write
  on storage.objects for all
  using (
    bucket_id = 'listing-photos'
    and auth.uid()::text = (storage.foldername(name))[1]
  )
  with check (
    bucket_id = 'listing-photos'
    and auth.uid()::text = (storage.foldername(name))[1]
  );
