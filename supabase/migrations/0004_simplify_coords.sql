-- Simplify coordinate storage for MVP.
-- PostGIS geography types are kept for future spatial queries, but we add
-- explicit numeric lat/lng columns that the frontend can read and write
-- directly without PostGIS function calls.
--
-- pin_lat / pin_lng: the map pin (land center/entrance)
-- boundary_points:   GeoJSON-style array [{lat, lng}, ...] for the drawn polygon

alter table public.listings
  drop column if exists pin,
  drop column if exists boundary;

alter table public.listings
  add column pin_lat numeric not null default 31.9539 check (pin_lat between -90  and 90),
  add column pin_lng numeric not null default 35.9106 check (pin_lng between -180 and 180),
  add column boundary_points jsonb;  -- [{lat: number, lng: number}, ...]

-- Index for rough geographic bounding-box queries (e.g. "listings near viewport")
create index if not exists listings_coords_idx
  on public.listings (pin_lat, pin_lng);

comment on column public.listings.boundary_points is
  'Array of {lat, lng} objects defining the land boundary polygon. Optional.';
