-- Run after schema.sql (fresh database) or after person_groups_migration.sql (existing database).\n-- Public profile photos use stable person IDs and two fixed purposes.
-- This follows the app's existing anonymous shared-write model; it is not authentication.
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('member-profiles', 'member-profiles', true, 5242880, array['image/jpeg', 'image/png', 'image/webp'])
on conflict (id) do update
set public = excluded.public,
    file_size_limit = excluded.file_size_limit,
    allowed_mime_types = excluded.allowed_mime_types;

drop policy if exists "Read Vinklubben member photos" on storage.objects;
create policy "Read Vinklubben member photos"
  on storage.objects for select to anon, authenticated
  using (
    bucket_id = 'member-profiles'
    and name ~ '^[a-z0-9-]{1,80}/(identification|app)$'
    and exists (select 1 from public.vinklubben_people person where person.id = split_part(storage.objects.name, '/', 1))
  );

drop policy if exists "Upload Vinklubben member photos" on storage.objects;
create policy "Upload Vinklubben member photos"
  on storage.objects for insert to anon, authenticated
  with check (
    bucket_id = 'member-profiles'
    and name ~ '^[a-z0-9-]{1,80}/(identification|app)$'
    and exists (select 1 from public.vinklubben_people person where person.id = split_part(storage.objects.name, '/', 1))
  );

drop policy if exists "Replace Vinklubben member photos" on storage.objects;
create policy "Replace Vinklubben member photos"
  on storage.objects for update to anon, authenticated
  using (
    bucket_id = 'member-profiles'
    and name ~ '^[a-z0-9-]{1,80}/(identification|app)$'
    and exists (select 1 from public.vinklubben_people person where person.id = split_part(storage.objects.name, '/', 1))
  )
  with check (
    bucket_id = 'member-profiles'
    and name ~ '^[a-z0-9-]{1,80}/(identification|app)$'
    and exists (select 1 from public.vinklubben_people person where person.id = split_part(storage.objects.name, '/', 1))
  );
