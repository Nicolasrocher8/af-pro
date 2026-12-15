-- AF Pro - Jours personnalisés des séances du programme hebdomadaire.
create table if not exists public.seances_planifiees (
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  semaine date not null check (extract(isodow from semaine) = 1),
  numero int not null check (numero between 1 and 7),
  jour date not null check (jour >= semaine and jour < semaine + 7),
  created_at timestamptz not null default now(),
  primary key (user_id, semaine, numero)
);

alter table public.seances_planifiees enable row level security;
drop policy if exists "programme : lire ses jours personnalisés" on public.seances_planifiees;
create policy "programme : lire ses jours personnalisés" on public.seances_planifiees
  for select to authenticated using (user_id = auth.uid());
drop policy if exists "programme : ajouter ses jours personnalisés" on public.seances_planifiees;
create policy "programme : ajouter ses jours personnalisés" on public.seances_planifiees
  for insert to authenticated with check (user_id = auth.uid());
drop policy if exists "programme : modifier ses jours personnalisés" on public.seances_planifiees;
create policy "programme : modifier ses jours personnalisés" on public.seances_planifiees
  for update to authenticated using (user_id = auth.uid()) with check (user_id = auth.uid());

revoke all on public.seances_planifiees from public, anon, authenticated;
grant select, insert, update on public.seances_planifiees to authenticated;
