-- AF Pro · socle de la base (phase 2)
-- Peut être exécuté plusieurs fois sans dommage.
-- Principes : chaque candidat ne voit que ses données (RLS partout) ; les tentatives Pilotest
-- ne sont jamais modifiées ni supprimées, sauf avec le compte entier ; la Stanine est stockée telle quelle.

-- ───────────────────────── Profils ─────────────────────────
create table if not exists public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  prenom text check (char_length(prenom) <= 60),
  profil_candidat text check (profil_candidat in ('decouverte', 'preparation', 'en_selection')),
  langue text not null default 'fr' check (langue in ('fr', 'en', 'es')),
  theme text not null default 'systeme' check (theme in ('systeme', 'clair', 'sombre')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
alter table public.profiles enable row level security;

drop policy if exists "profil : lire le sien" on public.profiles;
create policy "profil : lire le sien" on public.profiles for select to authenticated using (id = auth.uid());
drop policy if exists "profil : modifier le sien" on public.profiles;
create policy "profil : modifier le sien" on public.profiles for update to authenticated
  using (id = auth.uid()) with check (id = auth.uid());

create or replace function public.creer_profil() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  insert into public.profiles (id) values (new.id) on conflict (id) do nothing;
  return new;
end $$;

drop trigger if exists creer_profil on auth.users;
create trigger creer_profil after insert on auth.users for each row execute function public.creer_profil();

create or replace function public.maj_updated_at() returns trigger
language plpgsql set search_path = '' as $$
begin
  new.updated_at := now();
  return new;
end $$;

drop trigger if exists maj_updated_at on public.profiles;
create trigger maj_updated_at before update on public.profiles for each row execute function public.maj_updated_at();

-- ───────────────────────── Administrateurs ─────────────────────────
-- Ajout uniquement depuis l'éditeur SQL de Supabase : aucune règle ne permet de s'ajouter soi-même.
create table if not exists public.administrateurs (
  user_id uuid primary key references auth.users (id) on delete cascade,
  ajoute_le timestamptz not null default now()
);
alter table public.administrateurs enable row level security;
drop policy if exists "admin : se voir" on public.administrateurs;
create policy "admin : se voir" on public.administrateurs for select to authenticated using (user_id = auth.uid());

create or replace function public.est_admin() returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (select 1 from public.administrateurs where user_id = auth.uid())
$$;

-- ───────────────────────── Journal des opérations sensibles ─────────────────────────
create table if not exists public.journal (
  id bigint generated always as identity primary key,
  acteur uuid default auth.uid(),
  action text not null,
  details jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);
alter table public.journal enable row level security;
drop policy if exists "journal : lecture admin" on public.journal;
create policy "journal : lecture admin" on public.journal for select to authenticated using (public.est_admin());

create or replace function public.journaliser(p_action text, p_details jsonb default '{}'::jsonb) returns void
language sql security definer set search_path = '' as $$
  insert into public.journal (acteur, action, details) values (auth.uid(), p_action, coalesce(p_details, '{}'::jsonb))
$$;
revoke execute on function public.journaliser(text, jsonb) from public, anon, authenticated;

-- ───────────────────────── Aptitudes et épreuves (référentiel) ─────────────────────────
-- Le classement des épreuves par aptitude est une interprétation (N4) des noms d'épreuves.
-- Il se modifie depuis l'administration.
create table if not exists public.aptitudes (
  id text primary key check (id ~ '^[a-z0-9-]{2,40}$'),
  nom text not null,
  ordre int not null default 0,
  niveau_fiabilite text not null default 'N4' check (niveau_fiabilite in ('N1', 'N2', 'N3', 'N4'))
);
alter table public.aptitudes enable row level security;
drop policy if exists "aptitudes : lecture" on public.aptitudes;
create policy "aptitudes : lecture" on public.aptitudes for select to authenticated using (true);
drop policy if exists "aptitudes : admin" on public.aptitudes;
create policy "aptitudes : admin" on public.aptitudes for all to authenticated using (public.est_admin()) with check (public.est_admin());

create table if not exists public.epreuves (
  nom_pilotest text primary key check (char_length(nom_pilotest) between 1 and 120),
  aptitude_id text references public.aptitudes (id) on update cascade on delete set null,
  phases text[] not null default '{}',
  niveau_fiabilite text not null default 'N4' check (niveau_fiabilite in ('N1', 'N2', 'N3', 'N4')),
  note text
);
alter table public.epreuves enable row level security;
drop policy if exists "epreuves : lecture" on public.epreuves;
create policy "epreuves : lecture" on public.epreuves for select to authenticated using (true);
drop policy if exists "epreuves : admin" on public.epreuves;
create policy "epreuves : admin" on public.epreuves for all to authenticated using (public.est_admin()) with check (public.est_admin());

insert into public.aptitudes (id, nom, ordre) values
  ('vision-spatiale', 'Vision spatiale', 1),
  ('memoire-travail', 'Mémoire de travail', 2),
  ('attention', 'Attention et vitesse', 3),
  ('raisonnement-numerique', 'Raisonnement numérique', 4),
  ('verbal', 'Aptitude verbale', 5),
  ('psychomotricite', 'Psychomotricité', 6),
  ('culture-aero', 'Culture aéronautique', 7),
  ('anglais', 'Anglais', 8)
on conflict (id) do nothing;

insert into public.epreuves (nom_pilotest, aptitude_id, phases) values
  ('Objets 3D', 'vision-spatiale', '{psy0,psy1}'),
  ('Cubes 2D/3D - psy0 Air France', 'vision-spatiale', '{psy0,psy1}'),
  ('Memory 2 Back couleurs', 'memoire-travail', '{psy0,psy1}'),
  ('M2 Back numérique', 'memoire-travail', '{psy0,psy1}'),
  ('Mémoire de travail I', 'memoire-travail', '{psy0,psy1}'),
  ('Pair ou impair', 'attention', '{psy0,psy1}'),
  ('Formes et couleurs', 'attention', '{psy0,psy1}'),
  ('Billes', 'attention', '{psy0,psy1}'),
  ('Grilles de calculs', 'raisonnement-numerique', '{psy0,psy1}'),
  ('Calcul mental 1', 'raisonnement-numerique', '{psy0,psy1}'),
  ('Boîtes à mots', 'verbal', '{psy0}'),
  ('Mots en étoile', 'verbal', '{psy0}'),
  ('Lecture de textes', 'verbal', '{psy0}'),
  ('Psychomoteur psy0 AF cadet', 'psychomotricite', '{psy0,psy1}'),
  ('PILAPT® - Suivi ILS', 'psychomotricite', '{psy0,psy1}'),
  ('Airways', 'psychomotricite', '{psy0,psy1}'),
  ('Culture aéronautique psy0 cadets Air France', 'culture-aero', '{psy0}'),
  ('Anglais présélection cadets Air France', 'anglais', '{psy0}'),
  ('Formes glissées - II', null, '{}')
on conflict (nom_pilotest) do nothing;

-- ───────────────────────── Imports et tentatives ─────────────────────────
create table if not exists public.imports (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  fichier_nom text not null check (char_length(fichier_nom) <= 200),
  format text not null,
  lignes_lues int not null check (lignes_lues >= 0),
  nouvelles int not null check (nouvelles >= 0),
  deja_importees int not null check (deja_importees >= 0),
  rejetees int not null check (rejetees >= 0),
  identiques_dans_fichier int not null default 0,
  rejets jsonb not null default '[]'::jsonb,
  created_at timestamptz not null default now()
);
create index if not exists imports_user on public.imports (user_id, created_at desc);
alter table public.imports enable row level security;
drop policy if exists "imports : lire les siens" on public.imports;
create policy "imports : lire les siens" on public.imports for select to authenticated using (user_id = auth.uid());

create table if not exists public.tentatives (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  import_id uuid not null references public.imports (id) on delete cascade,
  epreuve text not null check (char_length(epreuve) between 1 and 120),
  score_pct smallint not null check (score_pct between 0 and 100),
  stanine smallint not null check (stanine between 1 and 9),
  faite_le timestamptz not null,
  date_texte text not null,
  ligne_origine text not null,
  cle text not null,
  created_at timestamptz not null default now()
);
create index if not exists tentatives_user_date on public.tentatives (user_id, faite_le desc);
create index if not exists tentatives_user_cle on public.tentatives (user_id, cle);
alter table public.tentatives enable row level security;
drop policy if exists "tentatives : lire les siennes" on public.tentatives;
create policy "tentatives : lire les siennes" on public.tentatives for select to authenticated using (user_id = auth.uid());
-- Aucune règle d'écriture directe : les tentatives arrivent seulement par importer_pilotest().

-- Une tentative ne se modifie jamais. Elle ne disparaît qu'avec le compte (suppression en cascade).
create or replace function public.tentative_immuable() returns trigger
language plpgsql set search_path = '' as $$
begin
  raise exception 'Une tentative Pilotest ne peut pas être modifiée.';
end $$;
drop trigger if exists tentative_immuable on public.tentatives;
create trigger tentative_immuable before update on public.tentatives for each row execute function public.tentative_immuable();

/*
  Import d'un export Pilotest déjà lu par l'application (src/lib/pilotest/lecteur.ts).
  p_lues : tableau JSON de {epreuve, scorePct, stanine, faiteLe, dateTexte, brut}.
  La base refait le classement nouvelles / déjà importées, par occurrence, pour ne jamais
  dépendre du navigateur : une ligne déjà en base n'est ni ajoutée ni supprimée.
*/
create or replace function public.importer_pilotest(
  p_fichier_nom text,
  p_format text,
  p_lues jsonb,
  p_rejets jsonb default '[]'::jsonb,
  p_identiques int default 0
) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare
  v_user uuid := auth.uid();
  v_import uuid;
  v_lues int;
  v_nouvelles int;
begin
  if v_user is null then
    raise exception 'Connexion requise.';
  end if;
  if jsonb_typeof(p_lues) <> 'array' or jsonb_array_length(p_lues) > 20000 then
    raise exception 'Fichier refusé : liste de tentatives invalide ou trop longue.';
  end if;
  v_lues := jsonb_array_length(p_lues);

  create temporary table if not exists pg_temp.lot (
    n int, epreuve text, score_pct smallint, stanine smallint, faite_le timestamptz,
    date_texte text, ligne_origine text, cle text, rang int
  ) on commit drop;
  truncate pg_temp.lot;

  insert into pg_temp.lot (n, epreuve, score_pct, stanine, faite_le, date_texte, ligne_origine)
  select ordinality, trim(e ->> 'epreuve'), (e ->> 'scorePct')::smallint, (e ->> 'stanine')::smallint,
         date_trunc('minute', (e ->> 'faiteLe')::timestamptz), coalesce(e ->> 'dateTexte', ''), coalesce(e ->> 'brut', '')
  from jsonb_array_elements(p_lues) with ordinality as x(e, ordinality);

  update pg_temp.lot set cle = epreuve || '|' || to_char(faite_le at time zone 'UTC', 'YYYY-MM-DD"T"HH24:MI') || '|' || score_pct || '|' || stanine;
  update pg_temp.lot l set rang = r.rang
  from (select n, row_number() over (partition by cle order by n) as rang from pg_temp.lot) r
  where r.n = l.n;

  insert into public.imports (user_id, fichier_nom, format, lignes_lues, nouvelles, deja_importees, rejetees, identiques_dans_fichier, rejets)
  values (v_user, left(p_fichier_nom, 200), p_format, v_lues, 0, 0,
          coalesce(jsonb_array_length(p_rejets), 0), coalesce(p_identiques, 0), coalesce(p_rejets, '[]'::jsonb))
  returning id into v_import;

  insert into public.tentatives (user_id, import_id, epreuve, score_pct, stanine, faite_le, date_texte, ligne_origine, cle)
  select v_user, v_import, l.epreuve, l.score_pct, l.stanine, l.faite_le, l.date_texte, l.ligne_origine, l.cle
  from pg_temp.lot l
  where l.rang > (select count(*) from public.tentatives t where t.user_id = v_user and t.cle = l.cle);
  get diagnostics v_nouvelles = row_count;

  update public.imports set nouvelles = v_nouvelles, deja_importees = v_lues - v_nouvelles where id = v_import;
  perform public.journaliser('import_pilotest', jsonb_build_object('import', v_import, 'lues', v_lues, 'nouvelles', v_nouvelles));

  return jsonb_build_object('import', v_import, 'lues', v_lues, 'nouvelles', v_nouvelles, 'deja_importees', v_lues - v_nouvelles);
end $$;
revoke execute on function public.importer_pilotest(text, text, jsonb, jsonb, int) from public, anon;
grant execute on function public.importer_pilotest(text, text, jsonb, jsonb, int) to authenticated;

-- ───────────────────────── Échéances (compte à rebours) ─────────────────────────
create table if not exists public.echeances (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  etape text not null check (etape in ('candidature', 'psy0', 'psy1', 'psy2', 'autre')),
  libelle text not null check (char_length(libelle) between 1 and 120),
  date_cible timestamptz not null,
  -- Nature de la date, toujours affichée : jamais une date personnelle présentée comme officielle.
  nature text not null check (nature in ('officielle', 'previsionnelle', 'personnelle')),
  source_url text check (source_url is null or source_url ~ '^https://'),
  created_at timestamptz not null default now()
);
alter table public.echeances enable row level security;
drop policy if exists "echeances : les siennes" on public.echeances;
create policy "echeances : les siennes" on public.echeances for all to authenticated
  using (user_id = auth.uid()) with check (user_id = auth.uid());

-- ───────────────────────── Suppression du compte ─────────────────────────
create or replace function public.supprimer_mon_compte() returns void
language plpgsql security definer set search_path = '' as $$
declare
  v_user uuid := auth.uid();
begin
  if v_user is null then
    raise exception 'Connexion requise.';
  end if;
  -- Le journal garde la trace de l'opération, sans aucune donnée du compte.
  insert into public.journal (acteur, action, details) values (null, 'suppression_compte', '{}'::jsonb);
  delete from auth.users where id = v_user;
end $$;
revoke execute on function public.supprimer_mon_compte() from public, anon;
grant execute on function public.supprimer_mon_compte() to authenticated;
