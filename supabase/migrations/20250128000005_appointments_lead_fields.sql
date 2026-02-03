-- Add columns for 6-step lead capture form
alter table public.appointments
  add column if not exists timing_preference text,
  add column if not exists previous_consultation text,
  add column if not exists free_consultation text,
  add column if not exists consultation_date date,
  add column if not exists consultation_time text,
  add column if not exists major_concern text,
  add column if not exists gender text,
  add column if not exists city text,
  add column if not exists allow_updates boolean default false;
