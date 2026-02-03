-- Storage bucket for clinic logos (public read, authenticated upload per-owner)
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'clinic-logos',
  'clinic-logos',
  true,
  2097152,
  array['image/jpeg', 'image/png', 'image/gif', 'image/webp']
)
on conflict (id) do nothing;

-- RLS: only owner can upload/update/delete their logo (path = owner_id/filename)
create policy "Users can upload own logo"
  on storage.objects for insert
  with check (
    bucket_id = 'clinic-logos'
    and auth.role() = 'authenticated'
    and (storage.foldername(name))[1] = auth.uid()::text
  );

create policy "Users can update own logo"
  on storage.objects for update
  using (
    bucket_id = 'clinic-logos'
    and auth.uid()::text = (storage.foldername(name))[1]
  );

create policy "Users can delete own logo"
  on storage.objects for delete
  using (
    bucket_id = 'clinic-logos'
    and auth.uid()::text = (storage.foldername(name))[1]
  );

create policy "Public can read clinic logos"
  on storage.objects for select
  using (bucket_id = 'clinic-logos');
