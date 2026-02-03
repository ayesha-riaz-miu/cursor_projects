-- Run this in Supabase Dashboard → SQL Editor to fix clinic logo upload 400 error
-- 1. Creates the bucket if it doesn't exist
-- 2. Sets up RLS so authenticated users can upload to their own folder (path = user_id/filename)

-- Create bucket (skip if already exists)
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'clinic-logos',
  'clinic-logos',
  true,
  2097152,
  array['image/jpeg', 'image/png', 'image/gif', 'image/webp']
)
on conflict (id) do update set
  public = excluded.public,
  file_size_limit = excluded.file_size_limit,
  allowed_mime_types = excluded.allowed_mime_types;

-- Drop existing policies to avoid duplicates
drop policy if exists "Users can upload own logo" on storage.objects;
drop policy if exists "Users can update own logo" on storage.objects;
drop policy if exists "Users can delete own logo" on storage.objects;
drop policy if exists "Public can read clinic logos" on storage.objects;

-- Allow authenticated users to insert into their own folder (first path segment = auth.uid())
create policy "Users can upload own logo"
  on storage.objects for insert
  to authenticated
  with check (
    bucket_id = 'clinic-logos'
    and (storage.foldername(name))[1] = (auth.jwt() ->> 'sub')
  );

create policy "Users can update own logo"
  on storage.objects for update
  to authenticated
  using (
    bucket_id = 'clinic-logos'
    and (storage.foldername(name))[1] = (auth.jwt() ->> 'sub')
  );

create policy "Users can delete own logo"
  on storage.objects for delete
  to authenticated
  using (
    bucket_id = 'clinic-logos'
    and (storage.foldername(name))[1] = (auth.jwt() ->> 'sub')
  );

create policy "Public can read clinic logos"
  on storage.objects for select
  to public
  using (bucket_id = 'clinic-logos');
