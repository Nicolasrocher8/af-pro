-- Ajoute les teints disponibles pour les variantes emoji Apple du pilote.
alter table public.profiles
  add column if not exists avatar_pilote_teint text not null default 'defaut';

do $$ begin
  alter table public.profiles add constraint profiles_avatar_pilote_teint_check
    check (avatar_pilote_teint in ('defaut', 'clair', 'clair_moyen', 'moyen', 'fonce_moyen', 'fonce'));
exception when duplicate_object then null; end $$;

grant update (avatar_pilote_teint) on public.profiles to authenticated;
