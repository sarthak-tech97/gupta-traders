-- =============================================================================
-- GUPTA TRADERS — SUPABASE POSTGRESQL SCHEMA, STORAGE & STRICT RLS (PHASE 5)
-- =============================================================================
-- Copy-paste this entire file into Supabase Dashboard -> SQL Editor -> Run.

create extension if not exists "pgcrypto";

-- -----------------------------------------------------------------------------
-- 1. SERVER-CONTROLLED ADMIN CHECK (app_metadata.role = 'admin')
-- Normal signed-in accounts are NEVER treated as admins.
-- -----------------------------------------------------------------------------
create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select coalesce((auth.jwt() -> 'app_metadata' ->> 'role') = 'admin', false);
$$;

-- Automatically keep updated_at current on every row update
create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

-- -----------------------------------------------------------------------------
-- 2. CORE TABLES (5 Normalized Tables)
-- -----------------------------------------------------------------------------

-- 2.1 BIKES
create table if not exists public.bikes (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  category text not null check (category in ('new', 'second-hand')),
  sub_category text default 'Commuter',
  brand text not null default 'Hero',
  name text not null,
  price integer check (price is null or price >= 0),
  manufacturing_year integer check (manufacturing_year is null or (manufacturing_year >= 1995 and manufacturing_year <= 2035)),
  km_driven integer check (km_driven is null or km_driven >= 0),
  owner_status text,
  condition_note text,
  engine_cc text,
  mileage text,
  colours jsonb not null default '[]'::jsonb,
  specs jsonb not null default '[]'::jsonb,
  features jsonb not null default '[]'::jsonb,
  description text,
  availability text not null default 'Available' check (availability in ('Available', 'Sold', 'Coming Soon')),
  is_featured boolean not null default false,
  is_demo boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_bikes_category_avail on public.bikes(category, availability);
create index if not exists idx_bikes_featured on public.bikes(is_featured) where is_featured = true;
create index if not exists idx_bikes_slug on public.bikes(slug);

drop trigger if exists trg_bikes_updated_at on public.bikes;
create trigger trg_bikes_updated_at
before update on public.bikes
for each row execute function public.set_updated_at();

-- 2.2 BIKE IMAGES
create table if not exists public.bike_images (
  id uuid primary key default gen_random_uuid(),
  bike_id uuid not null references public.bikes(id) on delete cascade,
  storage_path text not null,
  public_url text not null,
  angle_label text not null default 'Side View',
  is_primary boolean not null default false,
  sort_order integer not null default 0,
  created_at timestamptz not null default now()
);

create index if not exists idx_bike_images_bike_id on public.bike_images(bike_id, sort_order);

-- 2.3 ENQUIRIES (Private customer leads — inserted only via validated Edge Function)
create table if not exists public.enquiries (
  id uuid primary key default gen_random_uuid(),
  ref_number text not null unique,
  bike_id uuid references public.bikes(id) on delete set null,
  bike_snapshot_name text not null,
  bike_snapshot_category text not null,
  bike_snapshot_price integer,
  customer_name text not null,
  mobile text not null check (mobile ~ '^[6-9][0-9]{9}$'),
  email text,
  city_area text,
  purpose text not null check (purpose in ('Showroom Visit / Test Ride', 'Request a Callback', 'Price, Finance & EMI Details')),
  visit_date date,
  visit_time text,
  callback_time text,
  down_payment text,
  exchange_old_bike boolean default false,
  message text,
  status text not null default 'New' check (status in ('New', 'Contacted', 'Visit Scheduled', 'Converted / Sold', 'Not Interested')),
  visited_at timestamptz,
  visited_by text,
  visit_note text,
  next_followup_date date,
  internal_notes text,
  consent_given boolean not null default true check (consent_given = true),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_enquiries_status on public.enquiries(status);
create index if not exists idx_enquiries_created_at on public.enquiries(created_at desc);
create index if not exists idx_enquiries_followup on public.enquiries(next_followup_date);
create index if not exists idx_enquiries_visit_date on public.enquiries(visit_date);

drop trigger if exists trg_enquiries_updated_at on public.enquiries;
create trigger trg_enquiries_updated_at
before update on public.enquiries
for each row execute function public.set_updated_at();

-- 2.4 ENQUIRY HISTORY (Audit trail for status & manual visit updates)
create table if not exists public.enquiry_history (
  id uuid primary key default gen_random_uuid(),
  enquiry_id uuid not null references public.enquiries(id) on delete cascade,
  old_status text,
  new_status text not null,
  note text,
  changed_by text not null,
  created_at timestamptz not null default now()
);

create index if not exists idx_enquiry_history_enquiry_id on public.enquiry_history(enquiry_id, created_at desc);

-- 2.5 BUSINESS SETTINGS (Single dealership config row)
create table if not exists public.business_settings (
  id integer primary key default 1 check (id = 1),
  dealership_name text not null default 'GUPTA TRADERS',
  tagline text not null default 'Ride Your Dream...',
  phone text not null default '+91 9720328225',
  whatsapp_number text not null default '919720328225',
  email text not null default 'contact@guptatraders.in',
  address text not null default 'Showroom Address (Update in Admin -> Business Settings)',
  opening_hours text not null default 'Mon – Sun: 9:30 AM – 7:30 PM',
  map_embed_url text default '',
  updated_at timestamptz not null default now()
);

drop trigger if exists trg_settings_updated_at on public.business_settings;
create trigger trg_settings_updated_at
before update on public.business_settings
for each row execute function public.set_updated_at();

insert into public.business_settings (id) values (1) on conflict (id) do nothing;

-- -----------------------------------------------------------------------------
-- 3. STRICT ROW LEVEL SECURITY (RLS)
-- -----------------------------------------------------------------------------

alter table public.bikes enable row level security;
alter table public.bike_images enable row level security;
alter table public.enquiries enable row level security;
alter table public.enquiry_history enable row level security;
alter table public.business_settings enable row level security;

-- BIKES: Public read-only; Authorized Admins full write
drop policy if exists "Public can read bikes" on public.bikes;
create policy "Public can read bikes"
  on public.bikes for select
  to anon, authenticated
  using (true);

drop policy if exists "Admins can insert bikes" on public.bikes;
create policy "Admins can insert bikes"
  on public.bikes for insert
  to authenticated
  with check (public.is_admin());

drop policy if exists "Admins can update bikes" on public.bikes;
create policy "Admins can update bikes"
  on public.bikes for update
  to authenticated
  using (public.is_admin())
  with check (public.is_admin());

drop policy if exists "Admins can delete bikes" on public.bikes;
create policy "Admins can delete bikes"
  on public.bikes for delete
  to authenticated
  using (public.is_admin());

-- BIKE IMAGES: Public read-only; Authorized Admins full write
drop policy if exists "Public can read bike images" on public.bike_images;
create policy "Public can read bike images"
  on public.bike_images for select
  to anon, authenticated
  using (true);

drop policy if exists "Admins can manage bike images" on public.bike_images;
create policy "Admins can manage bike images"
  on public.bike_images for all
  to authenticated
  using (public.is_admin())
  with check (public.is_admin());

-- ENQUIRIES: ZERO public access (Edge Function handles validated public inserts via service_role)
drop policy if exists "Admins can read enquiries" on public.enquiries;
create policy "Admins can read enquiries"
  on public.enquiries for select
  to authenticated
  using (public.is_admin());

drop policy if exists "Admins can update enquiries" on public.enquiries;
create policy "Admins can update enquiries"
  on public.enquiries for update
  to authenticated
  using (public.is_admin())
  with check (public.is_admin());

drop policy if exists "Admins can delete enquiries" on public.enquiries;
create policy "Admins can delete enquiries"
  on public.enquiries for delete
  to authenticated
  using (public.is_admin());

-- ENQUIRY HISTORY: Authorized Admins only
drop policy if exists "Admins can manage enquiry history" on public.enquiry_history;
create policy "Admins can manage enquiry history"
  on public.enquiry_history for all
  to authenticated
  using (public.is_admin())
  with check (public.is_admin());

-- BUSINESS SETTINGS: Public can read; only Authorized Admins can update
drop policy if exists "Public can read business settings" on public.business_settings;
create policy "Public can read business settings"
  on public.business_settings for select
  to anon, authenticated
  using (true);

drop policy if exists "Admins can update business settings" on public.business_settings;
create policy "Admins can update business settings"
  on public.business_settings for update
  to authenticated
  using (public.is_admin())
  with check (public.is_admin());

-- -----------------------------------------------------------------------------
-- 4. STORAGE BUCKET ("bike-photos") & STRICT POLICIES
-- -----------------------------------------------------------------------------
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'bike-photos',
  'bike-photos',
  true,
  5242880, -- 5 MB max per uploaded image
  array['image/jpeg', 'image/png', 'image/webp']
)
on conflict (id) do nothing;

drop policy if exists "Public read bike photos" on storage.objects;
create policy "Public read bike photos"
  on storage.objects for select
  to public
  using (bucket_id = 'bike-photos');

drop policy if exists "Admins upload bike photos" on storage.objects;
create policy "Admins upload bike photos"
  on storage.objects for insert
  to authenticated
  with check (bucket_id = 'bike-photos' and public.is_admin());

drop policy if exists "Admins update bike photos" on storage.objects;
create policy "Admins update bike photos"
  on storage.objects for update
  to authenticated
  using (bucket_id = 'bike-photos' and public.is_admin());

drop policy if exists "Admins delete bike photos" on storage.objects;
create policy "Admins delete bike photos"
  on storage.objects for delete
  to authenticated
  using (bucket_id = 'bike-photos' and public.is_admin());
