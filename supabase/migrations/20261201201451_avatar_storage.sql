-- Yoru · 5 · Profile pictures in Supabase Storage.
--
-- Avatars live in the public `avatars` bucket at `<clerk user id>/<file>`.
-- Anyone can read them by URL (they are shown to friends and on profiles);
-- only the owner can list, upload or delete files in their own folder.
-- `profiles.avatar_url` (from migration 1) stores the public URL.

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('avatars', 'avatars', true, 1572864, array['image/png', 'image/jpeg', 'image/webp'])
on conflict (id) do update
set public = excluded.public,
    file_size_limit = excluded.file_size_limit,
    allowed_mime_types = excluded.allowed_mime_types;

create policy "Users list their own avatars"
on storage.objects for select to authenticated
using (bucket_id = 'avatars' and (storage.foldername(name))[1] = (select private.requesting_user_id()));

create policy "Users upload their own avatars"
on storage.objects for insert to authenticated
with check (bucket_id = 'avatars' and (storage.foldername(name))[1] = (select private.requesting_user_id()));

create policy "Users delete their own avatars"
on storage.objects for delete to authenticated
using (bucket_id = 'avatars' and (storage.foldername(name))[1] = (select private.requesting_user_id()));

-- Only accept avatar URLs whose path is the owner's own folder in an avatars
-- bucket. The host isn't checked here; the app only renders avatar URLs that
-- start with this project's NEXT_PUBLIC_SUPABASE_URL.
alter table public.profiles drop constraint if exists profiles_avatar_url_check;
alter table public.profiles add constraint profiles_avatar_url_check check (
  avatar_url is null
  or (
    avatar_url ~ '^https://'
    and position('/storage/v1/object/public/avatars/' || id || '/' in avatar_url) > 0
  )
);
