-- profiles: keyed by auth.users.id, stores role
create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  role text not null default 'doctor' check (role in ('doctor', 'admin')),
  email text,
  created_at timestamptz default now()
);

-- clinic_settings: one per owner
create table if not exists public.clinic_settings (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null references public.profiles(id) on delete cascade,
  clinic_name text default 'My Clinic',
  logo_url text,
  brand_color text default '#2563eb',
  notification_email text,
  created_at timestamptz default now(),
  updated_at timestamptz default now(),
  unique(owner_id)
);

create or replace function public.set_updated_at()
returns trigger language plpgsql as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

create trigger clinic_settings_updated_at
  before update on public.clinic_settings
  for each row execute function public.set_updated_at();

-- appointments (submissions)
create table if not exists public.appointments (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null references public.profiles(id) on delete cascade,
  patient_name text not null,
  patient_email text,
  patient_phone text,
  preferred_date date,
  preferred_time text,
  notes text,
  created_at timestamptz default now()
);

-- create profile on signup
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer set search_path = public
as $$
begin
  insert into public.profiles (id, email, role)
  values (
    new.id,
    new.raw_user_meta_data->>'email',
    coalesce((new.raw_user_meta_data->>'role')::text, 'doctor')
  )
  on conflict (id) do update set email = excluded.email;
  return new;
end;
$$;

create or replace trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- RLS: profiles
alter table public.profiles enable row level security;

create policy "Users can select own profile"
  on public.profiles for select
  using (auth.uid() = id);

create policy "Users can update own profile"
  on public.profiles for update
  using (auth.uid() = id);

-- RLS: clinic_settings
alter table public.clinic_settings enable row level security;

create policy "Users can select own clinic_settings"
  on public.clinic_settings for select
  using (auth.uid() = owner_id);

create policy "Users can insert own clinic_settings"
  on public.clinic_settings for insert
  with check (auth.uid() = owner_id);

create policy "Users can update own clinic_settings"
  on public.clinic_settings for update
  using (auth.uid() = owner_id);

-- RLS: appointments
alter table public.appointments enable row level security;

create policy "Owners can select own appointments"
  on public.appointments for select
  using (auth.uid() = owner_id);

-- Public insert is done via Edge Function (service role). No anon insert policy.

-- RPC: public form can fetch one clinic's settings by owner_id (no auth)
create or replace function public.get_clinic_settings(p_owner_id uuid)
returns setof public.clinic_settings
language sql
security definer
set search_path = public
stable
as $$
  select * from public.clinic_settings where owner_id = p_owner_id limit 1;
$$;

grant execute on function public.get_clinic_settings(uuid) to anon;
grant execute on function public.get_clinic_settings(uuid) to authenticated;
