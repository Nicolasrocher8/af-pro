-- AF Pro - 0006 : contenus pédagogiques (fiches) et signalements d'erreur (étape 4a). Peut être exécuté plusieurs fois.
-- Chaque fiche porte son niveau de fiabilité (N1 à N4), ses sources, sa date de publication et de dernière vérification.
-- Une fiche N1, N2 ou N3 doit citer au moins une source en https. Un brouillon n'est visible que des administrateurs.

-- ───────────────────────── Sources : forme contrôlée ─────────────────────────
create or replace function public.sources_valides(s jsonb) returns boolean
language sql immutable set search_path = '' as $$
  select jsonb_typeof(s) = 'array'
    and jsonb_array_length(s) <= 12
    and not exists (
      select 1 from jsonb_array_elements(s) e
      where jsonb_typeof(e) <> 'object'
        or coalesce(char_length(e ->> 'nom'), 0) not between 1 and 200
        or coalesce(e ->> 'url', '') !~ '^https://[^\s]+$'
        or coalesce(e ->> 'consulte_le', '') !~ '^\d{4}-\d{2}-\d{2}$'
    )
$$;

-- ───────────────────────── Fiches ─────────────────────────
create table if not exists public.contenus (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique check (slug ~ '^[a-z0-9-]{2,80}$'),
  rubrique text not null check (rubrique in ('psy0', 'psy1', 'psy2', 'culture', 'anglais')),
  titre text not null check (char_length(titre) between 1 and 140),
  resume text not null default '' check (char_length(resume) <= 300),
  corps text not null check (char_length(corps) between 1 and 30000),
  aptitude_id text references public.aptitudes (id) on update cascade on delete set null,
  niveau_fiabilite text not null check (niveau_fiabilite in ('N1', 'N2', 'N3', 'N4')),
  sources jsonb not null default '[]'::jsonb check (public.sources_valides(sources)),
  ordre int not null default 0,
  publie boolean not null default false,
  publie_le date not null default current_date,
  verifie_le date not null default current_date,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint contenus_source_obligatoire check (niveau_fiabilite = 'N4' or jsonb_array_length(sources) >= 1)
);
create index if not exists contenus_rubrique on public.contenus (rubrique, ordre);
alter table public.contenus enable row level security;

drop policy if exists "contenus : lecture" on public.contenus;
create policy "contenus : lecture" on public.contenus for select to authenticated using (publie or public.est_admin());
drop policy if exists "contenus : admin" on public.contenus;
create policy "contenus : admin" on public.contenus for all to authenticated using (public.est_admin()) with check (public.est_admin());

revoke all on public.contenus from anon, authenticated;
grant select, insert, update, delete on public.contenus to authenticated;

drop trigger if exists maj_updated_at on public.contenus;
create trigger maj_updated_at before update on public.contenus for each row execute function public.maj_updated_at();

-- Chaque création, modification ou suppression de fiche est inscrite au journal.
create or replace function public.journaliser_contenu() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  perform public.journaliser('contenu_' || lower(tg_op), jsonb_build_object('slug', coalesce(new.slug, old.slug)));
  return null;
end $$;
revoke execute on function public.journaliser_contenu() from public, anon, authenticated;
drop trigger if exists journaliser_contenu on public.contenus;
create trigger journaliser_contenu after insert or update or delete on public.contenus
  for each row execute function public.journaliser_contenu();

-- ───────────────────────── Signalements d'erreur ─────────────────────────
create table if not exists public.signalements (
  id bigint generated always as identity primary key,
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  contenu_id uuid not null references public.contenus (id) on delete cascade,
  message text not null check (char_length(message) between 3 and 1000),
  traite boolean not null default false,
  created_at timestamptz not null default now()
);
alter table public.signalements enable row level security;

drop policy if exists "signalements : lire les siens" on public.signalements;
create policy "signalements : lire les siens" on public.signalements for select to authenticated
  using (user_id = auth.uid() or public.est_admin());
drop policy if exists "signalements : envoyer" on public.signalements;
create policy "signalements : envoyer" on public.signalements for insert to authenticated
  with check (user_id = auth.uid());
drop policy if exists "signalements : traiter" on public.signalements;
create policy "signalements : traiter" on public.signalements for update to authenticated
  using (public.est_admin()) with check (public.est_admin());

revoke all on public.signalements from anon, authenticated;
grant select on public.signalements to authenticated;
grant insert (contenu_id, message) on public.signalements to authenticated;
grant update (traite) on public.signalements to authenticated;

-- Garde-fou contre les envois en masse : 20 signalements par jour et par compte.
create or replace function public.limiter_signalements() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  if (select count(*) from public.signalements
      where user_id = new.user_id and created_at > now() - interval '1 day') >= 20 then
    raise exception 'Limite de signalements atteinte pour aujourd''hui.';
  end if;
  return new;
end $$;
revoke execute on function public.limiter_signalements() from public, anon, authenticated;
drop trigger if exists limiter_signalements on public.signalements;
create trigger limiter_signalements before insert on public.signalements
  for each row execute function public.limiter_signalements();
