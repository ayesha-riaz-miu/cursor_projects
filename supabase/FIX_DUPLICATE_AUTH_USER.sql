-- Run this in Supabase Dashboard → SQL Editor to remove a duplicate auth user (same email).
-- Keep the user you actually sign in with; delete the duplicate.

-- 1) See all auth users and their ids (find the duplicate)
-- Run this first to see which id to keep and which to delete:
select id, email, created_at from auth.users order by created_at;

-- 2) Delete the DUPLICATE user (replace DUPLICATE_USER_ID with the id you want to remove)
-- Only run this after step 1. Keep the user you use to sign in; delete the other.
-- delete from auth.users where id = 'DUPLICATE_USER_ID';

-- Example: if you see two rows with riazayesha080@gmail.com, copy the id of the one you DON'T use:
-- delete from auth.users where id = 'xxxxxxxx-xxxx-xxxx-xxxx-xxxxxxxxxxxx';

-- 3) The profile for that user will be removed automatically (profiles.id references auth.users on delete cascade).
-- If you get "violation of foreign key" from other tables, delete those rows first (e.g. clinic_settings, appointments where owner_id = that id).
