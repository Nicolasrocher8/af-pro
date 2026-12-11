-- AF Pro - 0009 : module d'anglais gratuit (étape 4d). Peut être exécuté plusieurs fois.
-- Le niveau estimé par le test d'AF Pro est une estimation (N4), jamais une certification.

-- Objectif choisi par le candidat (Air France ne publie pas de niveau cible pour les Cadets).
alter table public.profiles add column if not exists objectif_anglais text not null default 'B2';
do $$ begin
  alter table public.profiles add constraint profiles_objectif_anglais check (objectif_anglais in ('B1', 'B2', 'C1'));
exception when duplicate_object then null; end $$;
grant update (objectif_anglais) on public.profiles to authenticated;

-- ───────────────────────── Tests de niveau ─────────────────────────
create table if not exists public.anglais_tests (
  id bigint generated always as identity primary key,
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  bonnes smallint not null check (bonnes >= 0),
  total smallint not null check (total between 1 and 100 and bonnes <= total),
  niveau text not null check (niveau in ('A2', 'B1', 'B2', 'C1')),
  fait_le timestamptz not null default now()
);
create index if not exists anglais_tests_user on public.anglais_tests (user_id, fait_le);
alter table public.anglais_tests enable row level security;
drop policy if exists "anglais_tests : lire les siens" on public.anglais_tests;
create policy "anglais_tests : lire les siens" on public.anglais_tests for select to authenticated using (user_id = auth.uid());
drop policy if exists "anglais_tests : ajouter" on public.anglais_tests;
create policy "anglais_tests : ajouter" on public.anglais_tests for insert to authenticated with check (user_id = auth.uid());
revoke all on public.anglais_tests from anon, authenticated;
grant select on public.anglais_tests to authenticated;
grant insert (bonnes, total, niveau) on public.anglais_tests to authenticated;

-- ───────────────────────── Révisions espacées du vocabulaire ─────────────────────────
-- Une ligne par mot vu : sa boîte (1 à 6) et la date à laquelle il revient.
create table if not exists public.anglais_revisions (
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  carte text not null check (carte ~ '^[a-z0-9-]{2,60}$'),
  boite smallint not null check (boite between 1 and 6),
  prochaine_le date not null,
  revue_le timestamptz not null default now(),
  primary key (user_id, carte)
);
alter table public.anglais_revisions enable row level security;
drop policy if exists "anglais_revisions : les siennes" on public.anglais_revisions;
create policy "anglais_revisions : les siennes" on public.anglais_revisions for all to authenticated
  using (user_id = auth.uid()) with check (user_id = auth.uid());
revoke all on public.anglais_revisions from anon, authenticated;
grant select on public.anglais_revisions to authenticated;
grant insert (carte, boite, prochaine_le, revue_le) on public.anglais_revisions to authenticated;
grant update (boite, prochaine_le, revue_le) on public.anglais_revisions to authenticated;
