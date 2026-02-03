-- Run this in Supabase Dashboard → SQL Editor to fix 403 on profile insert.
-- Creates an RPC that creates ONLY the current user's profile (no duplicates for other accounts).

-- Function: create profile for current user only (avoids creating profiles for duplicate auth users)
create or replace function public.sync_profiles_from_auth()
returns void
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.profiles (id, email, role)
  select id, email, 'doctor'
  from auth.users
  where id = auth.uid()
  on conflict (id) do update set email = excluded.email;
end;
$$;

grant execute on function public.sync_profiles_from_auth() to authenticated;
grant execute on function public.sync_profiles_from_auth() to service_role;
