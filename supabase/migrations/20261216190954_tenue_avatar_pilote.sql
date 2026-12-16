-- Tenue du personnage pilote affiché dans le Carnet (uniforme par défaut).
alter table public.profiles
  add column if not exists avatar_pilote_tenue text not null default 'uniforme';

do $$ begin
  alter table public.profiles add constraint profiles_avatar_pilote_tenue_check
    check (avatar_pilote_tenue in ('uniforme', 'ete', 'combinaison', 'decontracte'));
exception when duplicate_object then null; end $$;

grant update (avatar_pilote_tenue) on public.profiles to authenticated;
