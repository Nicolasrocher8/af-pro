-- Avatar personnel et choix du pilote par défaut.
alter table public.profiles
  add column if not exists avatar_path text,
  add column if not exists avatar_pilote text not null default 'femme'
    check (avatar_pilote in ('femme', 'homme'));

grant update (avatar_path, avatar_pilote) on public.profiles to authenticated;

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('avatars', 'avatars', false, 4194304, array['image/jpeg', 'image/png', 'image/webp'])
on conflict (id) do update set
  public = false,
  file_size_limit = excluded.file_size_limit,
  allowed_mime_types = excluded.allowed_mime_types;

drop policy if exists "avatars : lecture publique" on storage.objects;
drop policy if exists "avatars : lecture du sien" on storage.objects;
create policy "avatars : lecture du sien" on storage.objects
  for select to authenticated using (bucket_id = 'avatars' and (storage.foldername(name))[1] = (select auth.uid())::text);

drop policy if exists "avatars : ajout du sien" on storage.objects;
create policy "avatars : ajout du sien" on storage.objects
  for insert to authenticated
  with check (bucket_id = 'avatars' and (storage.foldername(name))[1] = (select auth.uid())::text);

drop policy if exists "avatars : modification du sien" on storage.objects;
create policy "avatars : modification du sien" on storage.objects
  for update to authenticated
  using (bucket_id = 'avatars' and (storage.foldername(name))[1] = (select auth.uid())::text)
  with check (bucket_id = 'avatars' and (storage.foldername(name))[1] = (select auth.uid())::text);

drop policy if exists "avatars : suppression du sien" on storage.objects;
create policy "avatars : suppression du sien" on storage.objects
  for delete to authenticated
  using (bucket_id = 'avatars' and (storage.foldername(name))[1] = (select auth.uid())::text);
