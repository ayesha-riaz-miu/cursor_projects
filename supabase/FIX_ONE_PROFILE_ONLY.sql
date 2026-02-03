-- Run this ENTIRE script in Supabase Dashboard → SQL Editor.
-- Result: Only YOUR sign-in account (riazayesha080@gmail.com) will have a profile.

-- 1) Update the function so it only creates the CURRENT user's profile (not all users)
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

-- 2) Remove the profile for the other email so only riazayesha080@gmail.com remains
-- (Replace with the other email if you want to keep ayeshariazfamily instead.)
delete from public.profiles where email = 'ayeshariazfamily@gmail.com';
