-- ============================================================================
-- SARMAD CABS — COMPLETE SUPABASE / POSTGRESQL DATABASE & DASHBOARD SQL SCRIPT
-- ============================================================================
-- Run this entire script ONCE inside Supabase SQL Editor (Dashboard -> SQL Editor).
-- Includes:
--   1. Extensions & Admin Role Helper
--   2. All Tables (Admin Profiles, Site Settings, Fleet Vehicles, Routes,
--      Ziyarat Packages, Bookings, FAQs, Testimonials, Contact Messages)
--   3. Automatic Updated-At Trigger & New Auth User Trigger
--   4. Row Level Security (RLS) Policies:
--      - Public visitors can browse catalog & book rides / send messages directly (no login required)
--      - Only users with role = 'admin' in public.profiles can access /admin operations
--   5. Full Seed Data (matching the live website)
--   6. Ready-to-use Admin Promotion & Dashboard CRUD Queries
-- ============================================================================

create extension if not exists pgcrypto;

-- ----------------------------------------------------------------------------
-- 1. PROFILES TABLE (Admin Authentication only on /admin)
-- ----------------------------------------------------------------------------
create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  full_name text not null,
  email text not null unique,
  phone text,
  role text not null default 'customer' check (role in ('customer', 'admin')),
  created_at timestamptz not null default now()
);

create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.profiles (id, full_name, email, phone, role)
  values (
    new.id,
    coalesce(new.raw_user_meta_data->>'full_name', split_part(new.email, '@', 1)),
    lower(new.email),
    new.raw_user_meta_data->>'phone',
    'customer'
  )
  on conflict (id) do update
    set email = excluded.email,
        full_name = excluded.full_name;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1
    from public.profiles p
    where p.id = auth.uid()
      and p.role = 'admin'
  );
$$;

-- ----------------------------------------------------------------------------
-- 2. SITE SETTINGS TABLE (Singleton Row id = 1)
-- ----------------------------------------------------------------------------
create table if not exists public.site_settings (
  id int primary key default 1 check (id = 1),
  brand_name text not null default 'Sarmad Cabs',
  brand_tagline text not null default 'Makkah · Madinah · Jeddah',
  phone_display text not null default '+966 590 26 24 25',
  phone_short text not null default '+966 590 26 24 25',
  phone_href text not null default 'tel:+966590262425',
  email text not null default 'sarmadcab@gmail.com',
  email_href text not null default 'mailto:sarmadcab@gmail.com',
  whatsapp_display text not null default '+966 590 26 24 25',
  whatsapp_href text not null default 'https://wa.me/966590262425',
  address_line text not null default 'MBPA4101, 6769, Az Zahir, Makkah 24222, Saudi Arabia',
  address_city text not null default 'Makkah, Saudi Arabia',
  maps_href text not null default 'https://www.google.com/maps/search/?api=1&query=MBPA4101+6769+Az+Zahir+Makkah+24222+Saudi+Arabia',
  hours text not null default '24/7 Dispatch & Airport Pickup Support',
  sar_per_usd numeric(6,2) not null default 3.75,
  updated_at timestamptz not null default now()
);

-- ----------------------------------------------------------------------------
-- 3. FLEET VEHICLES TABLE
-- ----------------------------------------------------------------------------
create table if not exists public.vehicles (
  id text primary key,
  slug text unique not null,
  name text not null,
  category text not null check (category in (
    'Economy Sedan',
    'Premium Sedan',
    'Hyundai Staria',
    'Toyota Hiace',
    'Premium SUVs',
    'Large Group Vehicles'
  )),
  tagline text not null default '',
  seats int not null check (seats > 0),
  doors int not null default 4,
  luggage_count int not null default 3,
  luggage_label text not null default '',
  starting_fare_sar numeric(10,2) not null,
  fare_multiplier numeric(5,2) not null default 1.00,
  images jsonb not null default '[]'::jsonb,
  features jsonb not null default '[]'::jsonb,
  short_description text not null default '',
  full_description text not null default '',
  ideal_for jsonb not null default '[]'::jsonb,
  featured boolean not null default false,
  active boolean not null default true,
  sort_order int not null default 0,
  created_at timestamptz not null default now()
);

-- ----------------------------------------------------------------------------
-- 4. TRANSFER ROUTES & FARES TABLE
-- ----------------------------------------------------------------------------
create table if not exists public.routes (
  id text primary key,
  type text not null check (type in ('airport', 'intercity', 'local')),
  from_location text not null,
  to_location text not null,
  label text not null,
  distance_km int not null default 0,
  duration_label text not null default '',
  base_fare_sar numeric(10,2) not null,
  popular boolean not null default false,
  via_stop text,
  highlights jsonb not null default '[]'::jsonb,
  image text not null default '',
  active boolean not null default true,
  created_at timestamptz not null default now()
);

-- ----------------------------------------------------------------------------
-- 5. ZIYARAT PACKAGES TABLE
-- ----------------------------------------------------------------------------
create table if not exists public.ziyarat_packages (
  id text primary key,
  slug text unique not null,
  region text not null check (region in ('Makkah', 'Madinah', 'Taif', 'Badr')),
  title text not null,
  subtitle text not null default '',
  duration text not null default '',
  base_fare_sar numeric(10,2) not null,
  description text not null default '',
  stops jsonb not null default '[]'::jsonb,
  includes jsonb not null default '[]'::jsonb,
  image text not null default '',
  recommended_vehicle_ids jsonb not null default '[]'::jsonb,
  active boolean not null default true,
  created_at timestamptz not null default now()
);

-- ----------------------------------------------------------------------------
-- 6. RIDE BOOKINGS TABLE (Direct Customer Submissions + Admin Dispatch)
-- ----------------------------------------------------------------------------
create table if not exists public.bookings (
  id uuid primary key default gen_random_uuid(),
  reference text unique not null,
  status text not null default 'Pending' check (status in (
    'Pending',
    'Confirmed',
    'Driver Assigned',
    'Completed',
    'Cancelled'
  )),
  mode text not null default 'single' check (mode in ('single', 'cart')),
  rides jsonb not null default '[]'::jsonb,
  passenger_info jsonb not null default '{}'::jsonb,
  total_fare_sar numeric(10,2) not null default 0,
  driver_notes text not null default '',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_bookings_status on public.bookings(status);
create index if not exists idx_bookings_created_at on public.bookings(created_at desc);
create index if not exists idx_bookings_reference on public.bookings(reference);

-- ----------------------------------------------------------------------------
-- 7. FAQS & TESTIMONIALS TABLES
-- ----------------------------------------------------------------------------
create table if not exists public.faqs (
  id text primary key,
  category text not null check (category in (
    'Airport Transfers',
    'Ziyarat',
    'Booking',
    'Payments',
    'Cancellations'
  )),
  question text not null,
  answer text not null,
  sort_order int not null default 0,
  active boolean not null default true,
  created_at timestamptz not null default now()
);

create table if not exists public.testimonials (
  id text primary key,
  name text not null,
  trip_tag text not null,
  quote text not null,
  image text not null default '',
  rating int not null default 5 check (rating between 1 and 5),
  active boolean not null default true,
  created_at timestamptz not null default now()
);

-- ----------------------------------------------------------------------------
-- 8. CONTACT INQUIRIES TABLE (From Contact Us Page)
-- ----------------------------------------------------------------------------
create table if not exists public.contact_messages (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  phone text not null default '',
  email text not null default '',
  subject text not null default '',
  message text not null,
  is_read boolean not null default false,
  created_at timestamptz not null default now()
);

-- Automatic updated_at trigger
create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists trg_bookings_updated_at on public.bookings;
create trigger trg_bookings_updated_at
  before update on public.bookings
  for each row execute function public.set_updated_at();

drop trigger if exists trg_site_settings_updated_at on public.site_settings;
create trigger trg_site_settings_updated_at
  before update on public.site_settings
  for each row execute function public.set_updated_at();

-- ----------------------------------------------------------------------------
-- 9. ROW LEVEL SECURITY (RLS) POLICIES
-- ----------------------------------------------------------------------------
alter table public.profiles enable row level security;
alter table public.site_settings enable row level security;
alter table public.vehicles enable row level security;
alter table public.routes enable row level security;
alter table public.ziyarat_packages enable row level security;
alter table public.bookings enable row level security;
alter table public.faqs enable row level security;
alter table public.testimonials enable row level security;
alter table public.contact_messages enable row level security;

-- Profiles: Users read own profile, Admins manage all profiles
drop policy if exists "Users view own profile" on public.profiles;
create policy "Users view own profile" on public.profiles
  for select using (auth.uid() = id or public.is_admin());

drop policy if exists "Admins manage profiles" on public.profiles;
create policy "Admins manage profiles" on public.profiles
  for all using (public.is_admin()) with check (public.is_admin());

-- Public Storefront Catalog: Everyone can READ active items; only Admin can INSERT/UPDATE/DELETE
drop policy if exists "Public read site_settings" on public.site_settings;
create policy "Public read site_settings" on public.site_settings
  for select using (true);
drop policy if exists "Admins manage site_settings" on public.site_settings;
create policy "Admins manage site_settings" on public.site_settings
  for all using (public.is_admin()) with check (public.is_admin());

drop policy if exists "Public read active vehicles" on public.vehicles;
create policy "Public read active vehicles" on public.vehicles
  for select using (active = true or public.is_admin());
drop policy if exists "Admins manage vehicles" on public.vehicles;
create policy "Admins manage vehicles" on public.vehicles
  for all using (public.is_admin()) with check (public.is_admin());

drop policy if exists "Public read active routes" on public.routes;
create policy "Public read active routes" on public.routes
  for select using (active = true or public.is_admin());
drop policy if exists "Admins manage routes" on public.routes;
create policy "Admins manage routes" on public.routes
  for all using (public.is_admin()) with check (public.is_admin());

drop policy if exists "Public read active ziyarat" on public.ziyarat_packages;
create policy "Public read active ziyarat" on public.ziyarat_packages
  for select using (active = true or public.is_admin());
drop policy if exists "Admins manage ziyarat" on public.ziyarat_packages;
create policy "Admins manage ziyarat" on public.ziyarat_packages
  for all using (public.is_admin()) with check (public.is_admin());

drop policy if exists "Public read active faqs" on public.faqs;
create policy "Public read active faqs" on public.faqs
  for select using (active = true or public.is_admin());
drop policy if exists "Admins manage faqs" on public.faqs;
create policy "Admins manage faqs" on public.faqs
  for all using (public.is_admin()) with check (public.is_admin());

drop policy if exists "Public read active testimonials" on public.testimonials;
create policy "Public read active testimonials" on public.testimonials
  for select using (active = true or public.is_admin());
drop policy if exists "Admins manage testimonials" on public.testimonials;
create policy "Admins manage testimonials" on public.testimonials
  for all using (public.is_admin()) with check (public.is_admin());

-- Bookings & Contact Messages: Anyone can submit directly (no signup/login required), ONLY Admin can view/update/delete
drop policy if exists "Public create bookings" on public.bookings;
create policy "Public create bookings" on public.bookings
  for insert with check (true);
drop policy if exists "Admins manage all bookings" on public.bookings;
create policy "Admins manage all bookings" on public.bookings
  for all using (public.is_admin()) with check (public.is_admin());

drop policy if exists "Public send contact messages" on public.contact_messages;
create policy "Public send contact messages" on public.contact_messages
  for insert with check (true);
drop policy if exists "Admins manage contact messages" on public.contact_messages;
create policy "Admins manage contact messages" on public.contact_messages
  for all using (public.is_admin()) with check (public.is_admin());

-- ----------------------------------------------------------------------------
-- 10. SEED DATA (Site Settings, Vehicles, Routes, Ziyarat, FAQs, Testimonials)
-- ----------------------------------------------------------------------------

insert into public.site_settings (
  id, brand_name, brand_tagline, phone_display, phone_short, phone_href,
  email, email_href, whatsapp_display, whatsapp_href,
  address_line, address_city, maps_href, hours, sar_per_usd
) values (
  1,
  'Sarmad Cabs',
  'Makkah · Madinah · Jeddah',
  '+966 590 26 24 25',
  '+966 590 26 24 25',
  'tel:+966590262425',
  'sarmadcab@gmail.com',
  'mailto:sarmadcab@gmail.com',
  '+966 590 26 24 25',
  'https://wa.me/966590262425',
  'MBPA4101, 6769, Az Zahir, Makkah 24222, Saudi Arabia',
  'Makkah, Saudi Arabia',
  'https://www.google.com/maps/search/?api=1&query=MBPA4101+6769+Az+Zahir+Makkah+24222+Saudi+Arabia',
  '24/7 Dispatch & Airport Pickup Support',
  3.75
)
on conflict (id) do update set
  phone_display = excluded.phone_display,
  phone_short = excluded.phone_short,
  phone_href = excluded.phone_href,
  email = excluded.email,
  email_href = excluded.email_href,
  whatsapp_display = excluded.whatsapp_display,
  whatsapp_href = excluded.whatsapp_href,
  address_line = excluded.address_line,
  address_city = excluded.address_city,
  maps_href = excluded.maps_href;

insert into public.vehicles (
  id, slug, name, category, tagline, seats, doors, luggage_count, luggage_label,
  starting_fare_sar, fare_multiplier, features, short_description, full_description,
  ideal_for, featured, sort_order
) values
(
  'hyundai-staria', 'hyundai-staria', 'Hyundai Staria', 'Hyundai Staria',
  'Premium Family & Group Car', 7, 4, 7, 'Spacious boot (7 bags)',
  320, 1.45,
  '["Private ride with a professional driver","Dual-zone front & rear air conditioning","Wide sliding doors & captain-style comfort","Ideal for airport pickups & Ziyarat trips"]'::jsonb,
  'Spacious, quiet and comfortable modern MPV tailored for families, elders, and airport arrivals with generous luggage space.',
  'Our flagship Hyundai Staria combines panoramic cabin comfort, smooth highway suspension, and generous boot depth.',
  '["Families up to 7","Jeddah Airport arrivals","Makkah–Madinah highway","Full-day Ziyarat"]'::jsonb,
  true, 1
),
(
  'toyota-camry', 'toyota-camry', 'Toyota Camry', 'Economy Sedan',
  'Reliable Comfort Sedan', 4, 4, 3, 'Standard boot (3 bags)',
  200, 1.00,
  '["Smooth fuel-efficient highway ride","Strong desert-grade air conditioning","Ideal for couples or small families","Quick hotel & train station drop-offs"]'::jsonb,
  'Clean, quiet executive-economy sedan ideal for solo travelers, couples, or small families traveling light between cities.',
  'The Toyota Camry is Saudi Arabia’s most trusted airport and intercity sedan with refined suspension and cold air conditioning.',
  '["Solo travelers & couples","Up to 4 passengers","Haramain station pickups","City transfers"]'::jsonb,
  false, 2
),
(
  'hyundai-sonata', 'hyundai-sonata', 'Hyundai Sonata', 'Premium Sedan',
  'Refined Executive Sedan', 4, 4, 3, 'Standard boot (3 bags)',
  230, 1.12,
  '["Quiet insulated cabin for peaceful rest","Plush seating & rear USB charging ports","Private chauffeur with door-to-door service","Polished presentation for business & VIP guests"]'::jsonb,
  'Modern executive sedan offering a tranquil, quiet cabin and elevated rear-seat comfort for Jeddah, Makkah, and Madinah trips.',
  'The Hyundai Sonata delivers an extra tier of quietness and interior polish for pilgrims and business visitors.',
  '["Business visitors","Couples & small families","VIP airport pickups","Intercity rides"]'::jsonb,
  false, 3
),
(
  'gmc-yukon', 'gmc-yukon', 'GMC Yukon XL', 'Premium SUVs',
  'Luxury Full-Size SUV', 7, 4, 6, 'Large boot (6 bags)',
  420, 1.85,
  '["Executive leather interior & tri-zone climate","Commanding highway stability & smooth ride","Generous luggage capacity behind 3rd row","Top choice for families seeking VIP comfort"]'::jsonb,
  'Full-size luxury American SUV with commanding presence, plush seating for up to 7 passengers, and effortless highway refinement.',
  'Tri-zone climate control, generous legroom across three rows, and room for full international luggage.',
  '["VIP family transfers","Makkah–Madinah highway","Taif mountain climbs","Up to 7 passengers"]'::jsonb,
  false, 4
),
(
  'toyota-hiace', 'toyota-hiace', 'Toyota Hiace', 'Toyota Hiace',
  'High-Roof Group Van', 11, 4, 12, 'Large luggage area (12 bags)',
  380, 1.70,
  '["High-roof standing clearance & wide aisle","Individual roof-mounted AC vents per row","Dedicated rear & side space for Zamzam & bags","Perfect for extended families & Umrah groups"]'::jsonb,
  'Spacious 11-seater high-roof van built for extended families and group Umrah delegations with abundant space for suitcases.',
  'High-roof group van with dedicated rear A/C cooling vents and ample luggage space.',
  '["Extended families","Groups of 8–11","Group Ziyarat tours","Airport transfers with heavy luggage"]'::jsonb,
  false, 5
),
(
  'toyota-coaster', 'toyota-coaster', 'Toyota Coaster Mini-Bus', 'Large Group Vehicles',
  '22-Seat Group Coach', 22, 2, 24, 'Dedicated luggage bay (24 bags)',
  680, 2.90,
  '["22 comfortable reclined coach seats","Heavy-duty roof air conditioning system","Microphone system for Ziyarat group leaders","Ideal for Umrah tour operators & large families"]'::jsonb,
  'Clean, climate-controlled 22-passenger group coach built for organized Umrah delegations, mosque visits, and multi-family transfers.',
  'Designed for organized Umrah groups, community delegations, and multi-family gatherings.',
  '["Groups of 12–22","Umrah tour delegations","Badr & Makkah group Ziyarat","Corporate events"]'::jsonb,
  false, 6
)
on conflict (id) do update set
  name = excluded.name,
  category = excluded.category,
  seats = excluded.seats,
  luggage_count = excluded.luggage_count,
  starting_fare_sar = excluded.starting_fare_sar,
  fare_multiplier = excluded.fare_multiplier;

insert into public.routes (
  id, type, from_location, to_location, label, distance_km, duration_label,
  base_fare_sar, popular, via_stop, highlights
) values
('jed-makkah', 'airport', 'Jeddah Airport (JED)', 'Makkah Hotel', 'Jeddah Airport to Makkah Hotel', 95, '75–90 mins', 200, true, null, '["Arrivals gate meet & greet with name sign","Flight tracking included at no extra fee","Direct drop-off to your Makkah hotel lobby"]'::jsonb),
('jed-madinah', 'airport', 'Jeddah Airport (JED)', 'Madinah Hotel', 'Jeddah Airport to Madinah Hotel', 415, '4 hrs 15 mins', 520, true, null, '["Direct expressway transfer from JED terminals","Complimentary rest & prayer stops on request","Spacious trunk space for international luggage"]'::jsonb),
('jed-jeddah-city', 'airport', 'Jeddah Airport (JED)', 'Jeddah City Hotel / Corniche', 'Jeddah Airport to Jeddah City', 28, '25–35 mins', 120, false, null, '["Terminal 1, North Terminal & Hajj Terminal","24/7 rapid pickup for late-night arrivals","Fixed agreed fare with zero meter surprises"]'::jsonb),
('med-madinah', 'airport', 'Madinah Airport (MED)', 'Madinah Hotel', 'Madinah Airport to Madinah Hotel', 22, '25 mins', 130, true, null, '["Direct pickup outside Prince Mohammad Airport","Drop-off right near Al-Masjid an-Nabawi","Waiting buffer included for customs & baggage"]'::jsonb),
('makkah-jed-return', 'airport', 'Makkah Hotel', 'Jeddah Airport (JED)', 'Makkah Hotel to Jeddah Airport', 95, '75–90 mins', 200, false, null, '["Prompt hotel lobby pickup timed to your flight","Room for Zamzam water & departure suitcases","Drop-off at your exact departure terminal"]'::jsonb),
('makkah-madinah', 'intercity', 'Makkah', 'Madinah', 'Makkah to Madinah Hotel', 450, '4 hrs 30 mins', 450, true, null, '["Hotel-to-hotel private door-to-door transfer","Optional Miqat Dhul Hulayfah / rest stop","Quiet highway ride with cold bottled water"]'::jsonb),
('madinah-makkah', 'intercity', 'Madinah', 'Makkah', 'Madinah to Makkah (via Miqat)', 455, '4 hrs 45 mins', 470, true, 'Dhul Hulayfah (Abyar Ali) Miqat Stop Included', '["Includes 30-minute stop at Abyar Ali Miqat for Ihram","Direct arrival to your Makkah hotel near Haram","Flexible rest breaks for families & elders"]'::jsonb),
('makkah-madinah-badr', 'intercity', 'Makkah', 'Madinah', 'Makkah to Madinah via Badr', 520, '6 hrs (incl. Ziyarat)', 620, false, 'Historic Battle of Badr Stopover', '["Visit Badr Battlefield, Shuhada Mosque & Jabal Malaika","Uninterrupted prayer & reflection time","Direct onward transfer to your Madinah hotel"]'::jsonb),
('madinah-jeddah', 'intercity', 'Madinah', 'Jeddah', 'Madinah to Jeddah City / Airport', 415, '4 hrs 15 mins', 520, true, null, '["Smooth expressway journey to Jeddah or JED Airport","Ideal for departure flights after Madinah stay","Scheduled rest stops along Al-Hijrah Highway"]'::jsonb),
('makkah-taif', 'intercity', 'Makkah', 'Taif', 'Makkah to Taif (One-Way or Return)', 90, '1 hr 30 mins', 280, false, null, '["Scenic Al-Hada mountain pass ascent","Visit Masjid Abdullah Ibn Abbas & rose farms","Optional Qarn Al-Manazil Miqat stop"]'::jsonb),
('makkah-station', 'local', 'Makkah Haramain Train Station', 'Makkah Hotel', 'Makkah Train Station to Hotel', 10, '15–20 mins', 90, false, null, '["Pickup synced to Haramain High-Speed Rail arrival","Luggage assistance right outside station gates","Direct drop-off to hotel entrance"]'::jsonb),
('madinah-station', 'local', 'Madinah Haramain Train Station', 'Madinah Hotel', 'Madinah Train Station to Hotel', 12, '18 mins', 90, false, null, '["Smooth station-to-hotel transfer near Haram","No waiting in station taxi queues","Fixed pre-agreed rate"]'::jsonb)
on conflict (id) do update set
  label = excluded.label,
  base_fare_sar = excluded.base_fare_sar,
  distance_km = excluded.distance_km,
  duration_label = excluded.duration_label;

insert into public.ziyarat_packages (
  id, slug, region, title, subtitle, duration, base_fare_sar,
  description, stops, includes, recommended_vehicle_ids
) values
(
  'makkah-classic-ziyarat', 'makkah-classic-ziyarat', 'Makkah',
  'Makkah Historic Ziyarat Tour', 'Sacred Mountains, Plains & Mosques of Makkah',
  '3.5 – 4 Hours', 220,
  'Visit Makkah’s revered Islamic heritage sites in complete comfort. Your private driver waits patiently at every stop.',
  '["Jabal al-Nour (Cave of Hira exterior view)","Jabal al-Thawr","Plains of Arafat & Jabal al-Rahmah","Mina, Muzdalifah & Jamarat Bridge","Masjid al-Jinn & Jannat al-Mu''alla"]'::jsonb,
  '["Hotel pickup & drop-off in Makkah","Private air-conditioned vehicle","Patient waiting time at each stop","Optional stop at Masjid Aisha (Taneem) for Miqat"]'::jsonb,
  '["toyota-camry","hyundai-staria","gmc-yukon","toyota-hiace"]'::jsonb
),
(
  'makkah-umrah-ziyarat', 'makkah-ziyarat-with-umrah', 'Makkah',
  'Makkah Ziyarat + Miqat Umrah Renewal', 'Full Heritage Circuit with Masjid Aisha or Juranah Stop',
  '4.5 – 5 Hours', 270,
  'Combine Makkah’s historical Ziyarat tour with dedicated waiting time at Masjid Aisha (Taneem) or Masjid al-Juranah for Umrah Ihram.',
  '["Arafat, Mina & Muzdalifah valleys","Jabal al-Nour & Jabal al-Thawr","Masjid al-Juranah or Masjid Aisha (Taneem) Miqat","Masjid Nimrah exterior visit","Direct drop-off near Masjid al-Haram gates"]'::jsonb,
  '["Flexible pacing for elders & children","Dedicated waiting during Ihram preparation","Bottled drinking water onboard","Door-to-door Makkah hotel service"]'::jsonb,
  '["hyundai-staria","gmc-yukon","toyota-hiace"]'::jsonb
),
(
  'madinah-classic-ziyarat', 'madinah-historic-ziyarat', 'Madinah',
  'Madinah Blessed Landmarks Ziyarat', 'Masjid Quba, Uhud & Seven Mosques Tour',
  '3 – 4 Hours', 200,
  'Explore the peaceful historical landmarks of Madinah al-Munawwarah in a modern private vehicle with ample waiting time.',
  '["Masjid Quba (first mosque in Islam)","Mount Uhud & Martyrs of Uhud Cemetery","Masjid al-Qiblatayn","The Seven Mosques (Khandaq)","Masjid al-Ghamamah & Date Garden stop"]'::jsonb,
  '["Pickup & return to your Madinah hotel","Unrushed prayer time at Masjid Quba","Experienced driver familiar with all gates","Private car with zero ride-sharing"]'::jsonb,
  '["toyota-camry","hyundai-staria","toyota-hiace"]'::jsonb
),
(
  'taif-day-trip', 'taif-ziyarat-day-trip', 'Taif',
  'Taif Mountain Ziyarat & Return', 'Scenic Al-Hada Ascent, Historic Sites & Rose Gardens',
  '6 – 7 Hours (Round Trip)', 420,
  'Refreshing highland day trip from your Makkah hotel up the scenic Al-Hada escarpment to Taif.',
  '["Masjid Abdullah Ibn Abbas (RA)","Masjid Addas & Masjid Al-Kou''","Al-Hada Mountain Viewpoint","Traditional Taif Rose Factory & Fruit Market","Optional Qarn al-Manazil Miqat stop"]'::jsonb,
  '["Full round-trip transfer from Makkah hotel","Mountain-ready AC vehicle & experienced driver","Customizable stops & dining break","Flexible return time to Makkah"]'::jsonb,
  '["hyundai-staria","gmc-yukon","toyota-camry"]'::jsonb
),
(
  'badr-battlefield-tour', 'badr-historic-ziyarat', 'Badr',
  'Badr Battlefield Heritage Trip', 'Day Excursion from Madinah or Stopover En Route',
  '5 – 6 Hours', 460,
  'Travel to the historic valley of Badr to reflect at the site of the first decisive battle in Islamic history.',
  '["Badr Battlefield & Shuhada Site","Masjid al-Arish","Jabal al-Malaika","Bir Rawha (historic well en route)"]'::jsonb,
  '["Round-trip from Madinah or Makkah–Madinah stopover","Patient waiting time at each landmark","Spacious highway vehicle with cold A/C","Private itinerary tailored to your group"]'::jsonb,
  '["hyundai-staria","gmc-yukon","toyota-hiace"]'::jsonb
)
on conflict (id) do update set
  title = excluded.title,
  base_fare_sar = excluded.base_fare_sar,
  duration = excluded.duration;

insert into public.faqs (id, category, question, answer, sort_order) values
('faq-1', 'Booking', 'How do I book a ride?', 'Use the quick booking widget on the Home page or open Book A Ride to choose your route, date, time, and vehicle and confirm your request.', 1),
('faq-2', 'Payments', 'Do I pay online?', 'No upfront online card charge is required. Your fare is agreed transparently in SAR or USD before your trip, and you pay your driver directly upon pickup.', 2),
('faq-3', 'Airport Transfers', 'Will someone meet me at Jeddah Airport?', 'Yes. For all Jeddah Airport (JED) pickups across Terminal 1, North Terminal, and Hajj Terminal, your driver tracks your flight and meets you outside arrivals.', 3),
('faq-4', 'Booking', 'Which places do you cover?', 'We cover Jeddah Airport (JED), Jeddah City, Makkah, Madinah (including MED Airport), Taif, Badr, and both Haramain High-Speed Railway stations.', 4),
('faq-5', 'Booking', 'How many people and bags fit in your cars?', 'Sedans fit 4 passengers/3 bags, Hyundai Staria & GMC Yukon fit 7 passengers/6-7 bags, Toyota Hiace fits 11 passengers/12 bags, and Toyota Coaster fits 22 passengers.', 5),
('faq-6', 'Cancellations', 'Can I change or cancel my booking?', 'Yes. You can adjust pickup times, hotel names, or cancel free of charge with advance notice via WhatsApp or our Contact desk.', 6)
on conflict (id) do update set
  question = excluded.question,
  answer = excluded.answer;

insert into public.testimonials (id, name, trip_tag, quote, rating) values
('rev-1', 'Tariq Al-Mansoor', 'Airport Transfer • Jeddah Airport to Makkah', 'Having our driver waiting right outside Terminal 1 with a clean Hyundai Staria made our arrival calm and effortless.', 5),
('rev-2', 'Amina Rahman', 'Intercity • Makkah to Madinah', 'Spacious seating, cold air conditioning, and a very respectful driver who stopped whenever our family needed a break.', 5),
('rev-3', 'Yusuf Patel', 'Group Van • Toyota Hiace (9 Guests)', 'We were nine family members with twelve suitcases. The Toyota Hiace fit everyone comfortably and the fare was clear upfront.', 5)
on conflict (id) do nothing;

-- ============================================================================
-- 11. ADMIN AUTHENTICATION & DASHBOARD QUERIES (COPY & USE IN BACKEND / SQL)
-- ============================================================================

-- A) Promote your admin email (FIRST create user in Supabase Auth -> Users -> Add User, THEN run this):
-- update public.profiles
-- set role = 'admin'
-- where email = 'your-admin@gmail.com';

-- B) Verify Admin Login Role Check (backend / /admin gate):
-- select id, full_name, email, role from public.profiles where id = auth.uid() and role = 'admin';

-- C) Dashboard Overview KPI Stats Query:
-- select
--   count(*) as total_bookings,
--   count(*) filter (where status = 'Pending') as pending_bookings,
--   coalesce(sum(total_fare_sar) filter (where status <> 'Cancelled'), 0) as total_revenue_sar,
--   (select count(*) from public.vehicles where active = true) as active_vehicles,
--   (select count(*) from public.routes where active = true) as active_routes
-- from public.bookings;

-- D) Get All Bookings (for /admin -> Bookings Tab):
-- select * from public.bookings order by created_at desc;

-- E) Update Booking Status & Dispatch Driver Note:
-- update public.bookings
-- set status = 'Driver Assigned',
--     driver_notes = 'Driver Khalid (+966 5X XXX XXXX), White Hyundai Staria - Terminal 1 Gate B'
-- where id = 'BOOKING_UUID_HERE';

-- F) Add New Route:
-- insert into public.routes (id, type, from_location, to_location, label, distance_km, duration_label, base_fare_sar, popular)
-- values ('rt-jed-taif', 'intercity', 'Jeddah', 'Taif', 'Jeddah to Taif', 170, '2 hrs 15 mins', 320, true);

-- G) Update Route Fare:
-- update public.routes set base_fare_sar = 220 where id = 'jed-makkah';

-- H) Add / Update Fleet Vehicle Fare & Seats:
-- update public.vehicles set starting_fare_sar = 340, seats = 7 where id = 'hyundai-staria';

-- I) Update Site Settings (Phone, Email, WhatsApp, Address, SAR/USD Rate):
-- update public.site_settings
-- set phone_display = '+966 590 26 24 25',
--     phone_short = '+966 590 26 24 25',
--     email = 'sarmadcab@gmail.com',
--     whatsapp_display = '+966 590 26 24 25',
--     address_line = 'MBPA4101, 6769, Az Zahir, Makkah 24222, Saudi Arabia',
--     sar_per_usd = 3.75
-- where id = 1;

-- J) Mark Contact Message Read / List Unread Contact Messages:
-- select * from public.contact_messages order by created_at desc;
-- update public.contact_messages set is_read = true where id = 'MESSAGE_UUID_HERE';
