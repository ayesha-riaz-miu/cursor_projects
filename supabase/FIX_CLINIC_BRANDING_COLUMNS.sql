-- Run this in Supabase Dashboard → SQL Editor to fix "Could not find promotional_offer column" error
-- Adds tagline and promotional_offer to clinic_settings

alter table public.clinic_settings
  add column if not exists tagline text,
  add column if not exists promotional_offer text;

comment on column public.clinic_settings.tagline is 'Short tagline under clinic name (e.g. Ultimate Hair Care)';
comment on column public.clinic_settings.promotional_offer is 'Optional promo line (e.g. Limited Time Offer 50%)';
