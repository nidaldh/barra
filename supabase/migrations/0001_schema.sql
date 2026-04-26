-- Required extensions. Must run BEFORE any geography column or exclusion constraint.
create extension if not exists postgis;
create extension if not exists btree_gist;
create extension if not exists pgcrypto;

-- Profiles: one row per owner (renters do not get a profile)
create table if not exists public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  full_name text,
  phone text unique not null,
  created_at timestamptz not null default now()
);

-- Listings: a piece of land an owner offers for daily rental
create table if not exists public.listings (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null references public.profiles (id) on delete cascade,
  name text not null,
  description text,
  rules text,
  daily_price_jod numeric(10, 2) not null check (daily_price_jod >= 0),
  area_value numeric check (area_value is null or area_value > 0),
  area_unit text check (area_unit in ('dunum', 'm2')),
  max_persons int check (max_persons is null or max_persons > 0),
  amenities text[] not null default '{}',
  city text,
  pin geography(point, 4326) not null,
  boundary geography(polygon, 4326),
  status text not null default 'draft' check (status in ('draft', 'published', 'unpublished')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists listings_pin_gix on public.listings using gist (pin);
create index if not exists listings_status_city_idx on public.listings (status, city);
create index if not exists listings_owner_idx on public.listings (owner_id);

-- Listing photos: ordered set of images stored in Supabase Storage
create table if not exists public.listing_photos (
  id uuid primary key default gen_random_uuid(),
  listing_id uuid not null references public.listings (id) on delete cascade,
  storage_path text not null,
  position int not null default 0,
  created_at timestamptz not null default now()
);

create index if not exists listing_photos_listing_idx
  on public.listing_photos (listing_id, position);

-- Bookings: a renter's request for a date range on a listing.
-- Renters are not authenticated; identified by phone + status_token.
create table if not exists public.bookings (
  id uuid primary key default gen_random_uuid(),
  listing_id uuid not null references public.listings (id) on delete cascade,
  renter_name text not null,
  renter_phone text not null,
  start_date date not null,
  end_date date not null check (end_date >= start_date),
  note text,
  status text not null default 'requested'
    check (status in ('requested', 'approved', 'rejected', 'cancelled')),
  status_token text not null unique default encode(gen_random_bytes(16), 'hex'),
  created_at timestamptz not null default now(),
  decided_at timestamptz,
  date_span daterange generated always as (daterange(start_date, end_date, '[]')) stored
);

create index if not exists bookings_listing_idx on public.bookings (listing_id);
create index if not exists bookings_status_idx on public.bookings (status);
create index if not exists bookings_phone_idx on public.bookings (renter_phone);

-- Prevent two APPROVED bookings on the same listing from overlapping dates.
-- Pending/rejected/cancelled requests are intentionally excluded so multiple
-- people can request the same dates until the owner approves one.
alter table public.bookings
  drop constraint if exists no_overlap_approved;

alter table public.bookings
  add constraint no_overlap_approved
  exclude using gist (
    listing_id with =,
    date_span with &&
  ) where (status = 'approved');

-- OTP codes: short-lived hashed codes used for WhatsApp login
create table if not exists public.otp_codes (
  id uuid primary key default gen_random_uuid(),
  phone text not null,
  code_hash text not null,
  expires_at timestamptz not null,
  consumed boolean not null default false,
  created_at timestamptz not null default now()
);

create index if not exists otp_codes_phone_recent_idx
  on public.otp_codes (phone, created_at desc);

-- Trigger: keep listings.updated_at fresh on update
create or replace function public.touch_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at := now();
  return new;
end;
$$;

drop trigger if exists listings_touch_updated_at on public.listings;
create trigger listings_touch_updated_at
  before update on public.listings
  for each row execute function public.touch_updated_at();
