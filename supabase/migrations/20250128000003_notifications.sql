-- Store email notification attempts for retry/debugging
create table if not exists public.notification_log (
  id uuid primary key default gen_random_uuid(),
  appointment_id uuid references public.appointments(id) on delete set null,
  owner_id uuid references public.profiles(id) on delete cascade,
  to_email text not null,
  status text not null check (status in ('sent', 'failed', 'pending')),
  error_message text,
  created_at timestamptz default now()
);

alter table public.notification_log enable row level security;

create policy "Only service role can manage notification_log"
  on public.notification_log for all
  using (false)
  with check (false);

comment on table public.notification_log is 'Used by Edge Function only; RLS blocks direct access.';
