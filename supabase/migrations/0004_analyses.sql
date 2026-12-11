-- AF Pro - 0004 : analyses rédigées par l'IA après un import (étape 3d).
-- Chaque candidat ne voit que les siennes. Une analyse est conservée telle quelle : ni modifiée, ni supprimée
-- (sauf avec le compte). Le résumé chiffré envoyé à l'IA est gardé pour pouvoir vérifier chaque chiffre.
-- Peut être exécuté plusieurs fois.

create table if not exists public.analyses (
  id bigint generated always as identity primary key,
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  created_at timestamptz not null default now(),
  modele text not null,
  tentatives int not null check (tentatives >= 0),
  resume jsonb not null,
  bilan text not null check (length(bilan) between 1 and 4000),
  priorites jsonb not null check (jsonb_typeof(priorites) = 'array' and jsonb_array_length(priorites) <= 3)
);
create index if not exists analyses_user_date on public.analyses (user_id, created_at desc);

alter table public.analyses enable row level security;
drop policy if exists "analyses : lire les siennes" on public.analyses;
create policy "analyses : lire les siennes" on public.analyses for select to authenticated using (user_id = auth.uid());
drop policy if exists "analyses : ajouter les siennes" on public.analyses;
create policy "analyses : ajouter les siennes" on public.analyses for insert to authenticated with check (user_id = auth.uid());

revoke all on public.analyses from anon, authenticated;
grant select on public.analyses to authenticated;
grant insert (modele, tentatives, resume, bilan, priorites) on public.analyses to authenticated;
