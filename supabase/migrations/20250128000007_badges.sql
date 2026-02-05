-- Badges: per-clinic customizable pill labels (e.g. "10+ years in business", "Budget-friendly")
alter table public.clinic_settings
  add column if not exists badges jsonb not null default '[]'::jsonb;

comment on column public.clinic_settings.badges is 'Array of badge strings shown on the public form (0–6 items, each max 30 chars)';
