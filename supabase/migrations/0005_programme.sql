-- AF Pro - 0005 : programme de la semaine et règles des échéances (étape 3e). Peut être exécuté plusieurs fois.

-- Une date « officielle » cite toujours sa source.
do $$ begin
  if not exists (select 1 from pg_constraint where conname = 'echeances_officielle_avec_source') then
    alter table public.echeances add constraint echeances_officielle_avec_source
      check (nature <> 'officielle' or source_url is not null);
  end if;
end $$;

-- Disponibilités du candidat : nombre de séances par semaine et durée d'une séance (10 à 25 minutes).
alter table public.profiles add column if not exists seances_par_semaine int not null default 4
  check (seances_par_semaine between 1 and 7);
alter table public.profiles add column if not exists minutes_par_seance int not null default 15
  check (minutes_par_seance between 10 and 25);
grant update (seances_par_semaine, minutes_par_seance) on public.profiles to authenticated;

-- Séances cochées « faites ». Décocher est permis (retirer la coche), rien d'autre ne se modifie.
create table if not exists public.seances_faites (
  id bigint generated always as identity primary key,
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  semaine date not null check (extract(isodow from semaine) = 1),
  numero int not null check (numero between 1 and 7),
  faite_le timestamptz not null default now(),
  unique (user_id, semaine, numero)
);
alter table public.seances_faites enable row level security;
drop policy if exists "seances : lire les siennes" on public.seances_faites;
create policy "seances : lire les siennes" on public.seances_faites for select to authenticated using (user_id = auth.uid());
drop policy if exists "seances : cocher les siennes" on public.seances_faites;
create policy "seances : cocher les siennes" on public.seances_faites for insert to authenticated with check (user_id = auth.uid());
drop policy if exists "seances : décocher les siennes" on public.seances_faites;
create policy "seances : décocher les siennes" on public.seances_faites for delete to authenticated using (user_id = auth.uid());

revoke all on public.seances_faites from anon, authenticated;
grant select, delete on public.seances_faites to authenticated;
grant insert (semaine, numero) on public.seances_faites to authenticated;
