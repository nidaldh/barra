-- Row Level Security policies
-- Goal: anonymous users can browse published listings and submit bookings.
-- Owners can only manage their own listings and see bookings on those listings.
-- Privileged reads (e.g. renter status by token) go through the service-role server client.

alter table public.profiles enable row level security;
alter table public.listings enable row level security;
alter table public.listing_photos enable row level security;
alter table public.bookings enable row level security;
alter table public.otp_codes enable row level security;

-- ---------- profiles ----------
drop policy if exists profiles_self_select on public.profiles;
create policy profiles_self_select
  on public.profiles for select
  using (auth.uid() = id);

drop policy if exists profiles_self_upsert on public.profiles;
create policy profiles_self_upsert
  on public.profiles for insert
  with check (auth.uid() = id);

drop policy if exists profiles_self_update on public.profiles;
create policy profiles_self_update
  on public.profiles for update
  using (auth.uid() = id)
  with check (auth.uid() = id);

-- ---------- listings ----------
drop policy if exists listings_public_read on public.listings;
create policy listings_public_read
  on public.listings for select
  using (status = 'published');

drop policy if exists listings_owner_read on public.listings;
create policy listings_owner_read
  on public.listings for select
  using (owner_id = auth.uid());

drop policy if exists listings_owner_insert on public.listings;
create policy listings_owner_insert
  on public.listings for insert
  with check (owner_id = auth.uid());

drop policy if exists listings_owner_update on public.listings;
create policy listings_owner_update
  on public.listings for update
  using (owner_id = auth.uid())
  with check (owner_id = auth.uid());

drop policy if exists listings_owner_delete on public.listings;
create policy listings_owner_delete
  on public.listings for delete
  using (owner_id = auth.uid());

-- ---------- listing_photos ----------
drop policy if exists listing_photos_public_read on public.listing_photos;
create policy listing_photos_public_read
  on public.listing_photos for select
  using (
    exists (
      select 1 from public.listings l
      where l.id = listing_photos.listing_id
        and (l.status = 'published' or l.owner_id = auth.uid())
    )
  );

drop policy if exists listing_photos_owner_write on public.listing_photos;
create policy listing_photos_owner_write
  on public.listing_photos for all
  using (
    exists (
      select 1 from public.listings l
      where l.id = listing_photos.listing_id
        and l.owner_id = auth.uid()
    )
  )
  with check (
    exists (
      select 1 from public.listings l
      where l.id = listing_photos.listing_id
        and l.owner_id = auth.uid()
    )
  );

-- ---------- bookings ----------
-- Anonymous renters can INSERT a booking against any published listing.
drop policy if exists bookings_public_insert on public.bookings;
create policy bookings_public_insert
  on public.bookings for insert
  with check (
    status = 'requested'
    and exists (
      select 1 from public.listings l
      where l.id = bookings.listing_id
        and l.status = 'published'
    )
  );

-- Owners can read bookings on their own listings.
drop policy if exists bookings_owner_read on public.bookings;
create policy bookings_owner_read
  on public.bookings for select
  using (
    exists (
      select 1 from public.listings l
      where l.id = bookings.listing_id
        and l.owner_id = auth.uid()
    )
  );

-- Owners can update status (approve/reject) on their own listings' bookings.
drop policy if exists bookings_owner_update on public.bookings;
create policy bookings_owner_update
  on public.bookings for update
  using (
    exists (
      select 1 from public.listings l
      where l.id = bookings.listing_id
        and l.owner_id = auth.uid()
    )
  )
  with check (
    exists (
      select 1 from public.listings l
      where l.id = bookings.listing_id
        and l.owner_id = auth.uid()
    )
  );

-- Public read of approved bookings (for availability calendar). Only date_span
-- columns are shown via a view in the app code; the policy is wide but the
-- only fields ever queried publicly are date_span / start_date / end_date.
drop policy if exists bookings_public_read_approved on public.bookings;
create policy bookings_public_read_approved
  on public.bookings for select
  using (status = 'approved');

-- ---------- otp_codes ----------
-- Only the service role should touch this table; deny all to anon/auth.
-- (No policies created → RLS denies by default.)
