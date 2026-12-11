-- AF Pro - 0010 : gratuit et Premium (étape 5a). Peut être exécuté plusieurs fois.
-- Aucune donnée bancaire ici : Stripe garde la carte ; AF Pro ne garde que l'état de l'abonnement.

-- ───────────────────────── Abonnements ─────────────────────────
create table if not exists public.abonnements (
  user_id uuid primary key references auth.users (id) on delete cascade,
  stripe_client text unique check (stripe_client ~ '^cus_[A-Za-z0-9]+$'),
  stripe_abonnement text unique check (stripe_abonnement ~ '^sub_[A-Za-z0-9]+$'),
  statut text check (statut in ('trialing', 'active', 'past_due', 'unpaid', 'canceled', 'incomplete', 'incomplete_expired', 'paused')),
  offre text check (offre in ('mensuel', 'annuel')),
  fin_periode timestamptz,
  resiliation_prevue boolean not null default false,
  offert_jusqu_au date,
  updated_at timestamptz not null default now()
);
alter table public.abonnements enable row level security;
drop policy if exists "abonnements : lire le sien" on public.abonnements;
create policy "abonnements : lire le sien" on public.abonnements for select to authenticated
  using (user_id = auth.uid() or public.est_admin());
revoke all on public.abonnements from anon, authenticated;
grant select on public.abonnements to authenticated;

-- Premium : abonnement en cours (essai, actif, ou paiement en cours de relance) ou Premium offert.
create or replace function public.est_premium(p_user uuid default auth.uid()) returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (
    select 1 from public.abonnements a
    where a.user_id = p_user
      and (
        (a.statut in ('trialing', 'active', 'past_due') and (a.fin_periode is null or a.fin_periode > now()))
        or a.offert_jusqu_au >= (now() at time zone 'Europe/Paris')::date
      )
  )
$$;
revoke execute on function public.est_premium(uuid) from public, anon;
grant execute on function public.est_premium(uuid) to authenticated;

-- Accès aux contenus Premium : abonnés, et administrateurs (relecture).
create or replace function public.acces_premium() returns boolean
language sql stable security definer set search_path = '' as $$
  select public.est_premium(auth.uid()) or public.est_admin()
$$;
revoke execute on function public.acces_premium() from public, anon;
grant execute on function public.acces_premium() to authenticated;

-- Écrit par le serveur d'AF Pro à la réception d'un événement Stripe vérifié (clé secrète Supabase).
create or replace function public.enregistrer_abonnement_stripe(
  p_user uuid, p_client text, p_abonnement text, p_statut text, p_offre text, p_fin timestamptz, p_resiliation boolean
) returns void
language plpgsql security definer set search_path = '' as $$
begin
  insert into public.abonnements as a (user_id, stripe_client, stripe_abonnement, statut, offre, fin_periode, resiliation_prevue, updated_at)
  values (p_user, p_client, p_abonnement, p_statut, p_offre, p_fin, coalesce(p_resiliation, false), now())
  on conflict (user_id) do update set
    stripe_client = coalesce(excluded.stripe_client, a.stripe_client),
    stripe_abonnement = coalesce(excluded.stripe_abonnement, a.stripe_abonnement),
    statut = excluded.statut,
    offre = coalesce(excluded.offre, a.offre),
    fin_periode = excluded.fin_periode,
    resiliation_prevue = excluded.resiliation_prevue,
    updated_at = now();
  perform public.journaliser('abonnement_stripe', jsonb_build_object('user', p_user, 'statut', p_statut));
end $$;
revoke execute on function public.enregistrer_abonnement_stripe(uuid, text, text, text, text, timestamptz, boolean) from public, anon, authenticated;
grant execute on function public.enregistrer_abonnement_stripe(uuid, text, text, text, text, timestamptz, boolean) to service_role;

-- Retrouver le compte d'un client Stripe (événements qui ne portent pas l'identifiant AF Pro).
create or replace function public.compte_du_client_stripe(p_client text) returns uuid
language sql stable security definer set search_path = '' as $$
  select user_id from public.abonnements where stripe_client = p_client
$$;
revoke execute on function public.compte_du_client_stripe(text) from public, anon, authenticated;
grant execute on function public.compte_du_client_stripe(text) to service_role;

-- Premium offert par un administrateur (testeurs) : null pour le retirer.
create or replace function public.offrir_premium(p_email text, p_jusqu_au date) returns boolean
language plpgsql security definer set search_path = '' as $$
declare
  v_user uuid;
begin
  if not public.est_admin() then
    raise exception 'Réservé aux administrateurs.';
  end if;
  if p_jusqu_au is not null and (p_jusqu_au < current_date or p_jusqu_au > current_date + 366) then
    raise exception 'Date : entre aujourd''hui et un an.';
  end if;
  select id into v_user from auth.users where lower(email) = lower(trim(p_email));
  if v_user is null then
    return false;
  end if;
  insert into public.abonnements as a (user_id, offert_jusqu_au) values (v_user, p_jusqu_au)
  on conflict (user_id) do update set offert_jusqu_au = excluded.offert_jusqu_au, updated_at = now();
  perform public.journaliser('premium_offert', jsonb_build_object('user', v_user, 'jusqu_au', p_jusqu_au));
  return true;
end $$;
revoke execute on function public.offrir_premium(text, date) from public, anon;
grant execute on function public.offrir_premium(text, date) to authenticated;

-- Liste pour l'administration : Premium offerts et abonnements.
create or replace function public.liste_premium()
returns table (email text, statut text, offre text, fin_periode timestamptz, resiliation_prevue boolean, offert_jusqu_au date)
language plpgsql stable security definer set search_path = '' as $$
begin
  if not public.est_admin() then
    raise exception 'Réservé aux administrateurs.';
  end if;
  return query
    select u.email::text, a.statut, a.offre, a.fin_periode, a.resiliation_prevue, a.offert_jusqu_au
    from public.abonnements a join auth.users u on u.id = a.user_id
    order by a.updated_at desc;
end $$;
revoke execute on function public.liste_premium() from public, anon;
grant execute on function public.liste_premium() to authenticated;

-- ───────────────────────── Contenus Premium ─────────────────────────
-- Gratuit : les fiches officielles des épreuves et deux fiches de culture. Premium : le reste.
-- Le titre et le résumé restent visibles de tous ; le texte n'est servi qu'aux ayants droit.
do $$ begin
  if not exists (select 1 from information_schema.columns where table_schema = 'public' and table_name = 'contenus' and column_name = 'premium') then
    alter table public.contenus add column premium boolean not null default false;
    update public.contenus set premium = true
    where (rubrique in ('psy0', 'psy1', 'psy2') and niveau_fiabilite <> 'N1')
       or (rubrique = 'culture' and slug not in ('culture-quatre-forces', 'culture-alphabet-oaci'));
  end if;
end $$;

revoke select on public.contenus from authenticated;
grant select (id, slug, rubrique, titre, resume, aptitude_id, niveau_fiabilite, sources, ordre, publie, publie_le, verifie_le, premium, created_at, updated_at)
  on public.contenus to authenticated;

-- Texte d'une fiche : publiée et gratuite, ou ayant droit Premium ; toujours pour un administrateur.
create or replace function public.texte_fiche(p_id uuid) returns text
language sql stable security definer set search_path = '' as $$
  select c.corps from public.contenus c
  where c.id = p_id and ((c.publie and (not c.premium or public.est_premium(auth.uid()))) or public.est_admin())
$$;
revoke execute on function public.texte_fiche(uuid) from public, anon;
grant execute on function public.texte_fiche(uuid) to authenticated;

-- Quiz : questions des fiches publiées, et Premium seulement pour les ayants droit.
drop policy if exists "quiz : lecture" on public.quiz_questions;
create policy "quiz : lecture" on public.quiz_questions for select to authenticated using (
  exists (select 1 from public.contenus c where c.id = contenu_id and ((c.publie and (not c.premium or public.est_premium(auth.uid()))) or public.est_admin()))
);

create or replace function public.repondre_quiz(p_question uuid, p_choix int) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare
  v_user uuid := auth.uid();
  q record;
  v_correcte boolean;
begin
  if v_user is null then
    raise exception 'Connexion requise.';
  end if;
  select qq.bonne, qq.explication, jsonb_array_length(qq.choix) as n into q
  from public.quiz_questions qq join public.contenus c on c.id = qq.contenu_id
  where qq.id = p_question and c.publie and (not c.premium or public.acces_premium());
  if not found then
    raise exception 'Question introuvable.';
  end if;
  if p_choix is null or p_choix < 0 or p_choix >= q.n then
    raise exception 'Réponse invalide.';
  end if;
  if (select count(*) from public.quiz_reponses where user_id = v_user and repondu_le > now() - interval '1 day') >= 300 then
    raise exception 'Limite de réponses atteinte pour aujourd''hui.';
  end if;
  v_correcte := p_choix = q.bonne;
  insert into public.quiz_reponses (user_id, question_id, choix, correcte) values (v_user, p_question, p_choix, v_correcte);
  return jsonb_build_object('correcte', v_correcte, 'bonne', q.bonne, 'explication', q.explication);
end $$;
revoke execute on function public.repondre_quiz(uuid, int) from public, anon;
grant execute on function public.repondre_quiz(uuid, int) to authenticated;

-- ───────────────────────── Anglais Premium ─────────────────────────
-- Le test de niveau reste gratuit ; les révisions de vocabulaire sont Premium (et ouvertes aux administrateurs).
drop policy if exists "anglais_revisions : les siennes" on public.anglais_revisions;
drop policy if exists "anglais_revisions : lire les siennes" on public.anglais_revisions;
create policy "anglais_revisions : lire les siennes" on public.anglais_revisions for select to authenticated using (user_id = auth.uid());
drop policy if exists "anglais_revisions : ajouter" on public.anglais_revisions;
create policy "anglais_revisions : ajouter" on public.anglais_revisions for insert to authenticated
  with check (user_id = auth.uid() and public.acces_premium());
drop policy if exists "anglais_revisions : modifier" on public.anglais_revisions;
create policy "anglais_revisions : modifier" on public.anglais_revisions for update to authenticated
  using (user_id = auth.uid()) with check (user_id = auth.uid() and public.acces_premium());
