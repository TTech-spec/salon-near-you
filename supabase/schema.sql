-- Run this once in Supabase: Dashboard > SQL Editor > New query > paste > Run.

-- Profiles: one row per signed-in user.
create table if not exists public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  contact text,
  full_name text,
  created_at timestamptz not null default now()
);

-- Bookings made in the app.
create table if not exists public.bookings (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  salon_id text not null,
  service_ids text[] not null default '{}',
  stylist_id text not null default 'any',
  date date not null,
  time text not null,
  total numeric(10,2) not null default 0,
  payment_method text not null,
  status text not null default 'upcoming' check (status in ('upcoming', 'completed', 'cancelled')),
  created_at timestamptz not null default now()
);
create index if not exists bookings_user_date_idx on public.bookings (user_id, date);

-- Favourite salons.
create table if not exists public.favourites (
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  salon_id text not null,
  created_at timestamptz not null default now(),
  primary key (user_id, salon_id)
);

-- Row Level Security: each user can only see and change their own rows.
alter table public.profiles enable row level security;
alter table public.bookings enable row level security;
alter table public.favourites enable row level security;

drop policy if exists "own profile" on public.profiles;
create policy "own profile" on public.profiles for all
  using (auth.uid() = id) with check (auth.uid() = id);

drop policy if exists "read own bookings" on public.bookings;
create policy "read own bookings" on public.bookings for select using (auth.uid() = user_id);
drop policy if exists "create own bookings" on public.bookings;
create policy "create own bookings" on public.bookings for insert with check (auth.uid() = user_id);
-- Users may only cancel; anything else (e.g. marking completed) should be done by the salon/admin with the service key.
drop policy if exists "cancel own bookings" on public.bookings;
create policy "cancel own bookings" on public.bookings for update
  using (auth.uid() = user_id) with check (auth.uid() = user_id and status = 'cancelled');

drop policy if exists "own favourites" on public.favourites;
create policy "own favourites" on public.favourites for all
  using (auth.uid() = user_id) with check (auth.uid() = user_id);

-- Realtime updates for the Bookings and Favourites screens.
do $$ begin
  alter publication supabase_realtime add table public.bookings;
exception when duplicate_object then null; end $$;
do $$ begin
  alter publication supabase_realtime add table public.favourites;
exception when duplicate_object then null; end $$;
