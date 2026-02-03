-- Run this entire script in Supabase Dashboard → SQL Editor → New query
-- This creates the profiles table and lets the app work (fixes 404)

-- 1. Create profiles table (safe to run multiple times)
create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  role text not null default 'doctor' check (role in ('doctor', 'admin')),
  email text,
  created_at timestamptz default now()
);

-- 2. Enable RLS
alter table public.profiles enable row level security;

-- 3. Drop existing policies if they exist (avoids "already exists" errors)
drop policy if exists "Users can select own profile" on public.profiles;
drop policy if exists "Users can update own profile" on public.profiles;
drop policy if exists "Users can insert own profile" on public.profiles;

-- 4. Create policies
create policy "Users can select own profile"
  on public.profiles for select
  using (auth.uid() = id);

create policy "Users can update own profile"
  on public.profiles for update
  using (auth.uid() = id);

create policy "Users can insert own profile"
  on public.profiles for insert
  with check (auth.uid() = id);

-- 5. Backfill your user so you get dashboard access immediately
-- (Replace the UUID below with your user id from the 404 URL if different)
insert into public.profiles (id, email, role)
select id, email, 'doctor'
from auth.users
where id = '60e508ab-a92a-4ab9-b746-d1cf52e90f02'
on conflict (id) do update set email = excluded.email;
