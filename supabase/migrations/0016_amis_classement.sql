-- Pseudo unique et comparaison privée des indices avec les amis acceptés.

alter table public.profiles add column if not exists pseudo text;
do $$ begin
  alter table public.profiles add constraint profiles_pseudo_format
    check (pseudo is null or (pseudo ~ '^[A-Za-z0-9_]{3,20}$' and lower(pseudo) not in ('afpro', 'admin', 'support', 'airfrance', 'pilotest')));
exception when duplicate_object then null; end $$;
create unique index if not exists profiles_pseudo_lower_uq on public.profiles (lower(pseudo)) where pseudo is not null;
grant update (pseudo) on public.profiles to authenticated;

create table if not exists public.demandes_amis (
  id uuid primary key default gen_random_uuid(),
  demandeur_id uuid not null references auth.users (id) on delete cascade,
  destinataire_id uuid not null references auth.users (id) on delete cascade,
  statut text not null default 'pending' check (statut in ('pending', 'accepted')),
  created_at timestamptz not null default now(),
  repondu_le timestamptz,
  constraint demandes_amis_pas_soi_meme check (demandeur_id <> destinataire_id)
);
create unique index if not exists demandes_amis_relation_unique
  on public.demandes_amis (least(demandeur_id, destinataire_id), greatest(demandeur_id, destinataire_id));
create index if not exists demandes_amis_destinataire_pending
  on public.demandes_amis (destinataire_id, created_at desc) where statut = 'pending';
create index if not exists demandes_amis_demandeur_pending
  on public.demandes_amis (demandeur_id, created_at desc) where statut = 'pending';
alter table public.demandes_amis enable row level security;
revoke all on public.demandes_amis from anon, authenticated;

-- Retourne uniquement un statut, sans exposer de profil ni d'adresse e-mail.
create or replace function public.demander_ami(p_pseudo text) returns text
language plpgsql security definer set search_path = '' as $$
declare
  v_user uuid := auth.uid();
  v_cible uuid;
  v_demandeur uuid;
  v_statut text;
  v_nb integer;
  v_pseudo text := regexp_replace(lower(btrim(coalesce(p_pseudo, ''))), '^@', '');
begin
  if v_user is null then raise exception 'Connexion requise.'; end if;
  if v_pseudo !~ '^[a-z0-9_]{3,20}$' then return 'pseudo_invalide'; end if;

  select p.id into v_cible from public.profiles p where lower(p.pseudo) = v_pseudo limit 1;
  if v_cible is null or v_cible = v_user then return 'introuvable'; end if;

  select d.demandeur_id, d.statut into v_demandeur, v_statut
  from public.demandes_amis d
  where (d.demandeur_id = v_user and d.destinataire_id = v_cible)
     or (d.demandeur_id = v_cible and d.destinataire_id = v_user)
  limit 1;
  if v_statut = 'accepted' then return 'deja_ami'; end if;
  if v_statut = 'pending' then
    return case when v_demandeur = v_user then 'en_attente' else 'demande_recue' end;
  end if;

  select count(*) into v_nb from public.demandes_amis d
  where d.demandeur_id = v_user and d.statut = 'pending';
  if v_nb >= 10 then return 'limite'; end if;

  insert into public.demandes_amis (demandeur_id, destinataire_id)
  values (v_user, v_cible) on conflict do nothing;
  get diagnostics v_nb = row_count;
  if v_nb = 0 then return 'en_attente'; end if;
  return 'envoyee';
end $$;

create or replace function public.repondre_ami(p_demande_id uuid, p_accepter boolean) returns boolean
language plpgsql security definer set search_path = '' as $$
declare
  v_user uuid := auth.uid();
  v_ligne public.demandes_amis%rowtype;
begin
  if v_user is null then raise exception 'Connexion requise.'; end if;
  select * into v_ligne from public.demandes_amis d
    where d.id = p_demande_id and d.destinataire_id = v_user and d.statut = 'pending' for update;
  if not found then return false; end if;
  if coalesce(p_accepter, false) then
    update public.demandes_amis set statut = 'accepted', repondu_le = now() where id = p_demande_id;
  else
    delete from public.demandes_amis where id = p_demande_id;
  end if;
  return true;
end $$;

create or replace function public.retirer_ami(p_relation_id uuid) returns boolean
language plpgsql security definer set search_path = '' as $$
declare
  v_user uuid := auth.uid();
  v_nb integer;
begin
  if v_user is null then raise exception 'Connexion requise.'; end if;
  delete from public.demandes_amis d
    where d.id = p_relation_id and (d.demandeur_id = v_user or d.destinataire_id = v_user);
  get diagnostics v_nb = row_count;
  return v_nb > 0;
end $$;

-- Le classement ne renvoie que le pseudo, les trois indices et le rang, jamais les tentatives détaillées.
create or replace function public.tableau_amis() returns jsonb
language plpgsql stable security definer set search_path = '' as $$
declare
  v_user uuid := auth.uid();
  v_ids uuid[];
  v_pseudo text;
  v_classement jsonb;
  v_recues jsonb;
  v_envoyees jsonb;
begin
  if v_user is null then raise exception 'Connexion requise.'; end if;

  select p.pseudo into v_pseudo from public.profiles p where p.id = v_user;
  select array_prepend(v_user, coalesce(array_agg(
    case when d.demandeur_id = v_user then d.destinataire_id else d.demandeur_id end
  ), array[]::uuid[])) into v_ids
  from public.demandes_amis d
  where d.statut = 'accepted' and (d.demandeur_id = v_user or d.destinataire_id = v_user);

  with visibles(user_id) as (
    select unnest(v_ids)
  ), tentatives_ordonnees as (
    select t.user_id, t.epreuve, t.stanine,
      row_number() over (partition by t.user_id, t.epreuve order by t.faite_le desc, t.id desc) as n
    from public.tentatives t where t.user_id = any(v_ids)
  ), medianes as (
    select t.user_id, t.epreuve, percentile_disc(0.5) within group (order by t.stanine) as stanine
    from tentatives_ordonnees t where t.n <= 5
    group by t.user_id, t.epreuve having count(*) = 5
  ), psy01 as (
    select v.user_id,
      round(avg((m.stanine - 1) * 100.0 / 8) filter (where 'psy0' = any(e.phases)))::integer as psy0,
      round(avg((m.stanine - 1) * 100.0 / 8) filter (where 'psy1' = any(e.phases)))::integer as psy1
    from visibles v
    left join medianes m on m.user_id = v.user_id
    left join public.epreuves e on e.nom_pilotest = m.epreuve
    group by v.user_id
  ), dernier_anglais as (
    select distinct on (a.user_id) a.user_id, a.niveau
    from public.anglais_tests a where a.user_id = any(v_ids)
    order by a.user_id, a.fait_le desc, a.id desc
  ), psy2_base as (
    select v.user_id,
      case a.niveau when 'A2' then 1 when 'B1' then 2 when 'B2' then 3 when 'C1' then 4 else null end as rang_anglais,
      case coalesce(p.objectif_anglais, 'B2') when 'B1' then 2 when 'B2' then 3 when 'C1' then 4 else 3 end as objectif_anglais,
      tc.secondes
    from visibles v
    left join public.profiles p on p.id = v.user_id
    left join dernier_anglais a on a.user_id = v.user_id
    left join lateral (
      select sum(t.secondes) as secondes from public.temps_cours_psy2 t where t.user_id = v.user_id
    ) tc on true
  ), scores as (
    select p.user_id, p.psy0, p.psy1,
      case
        when b.rang_anglais is not null and b.secondes > 0 then round((least(100, round(b.rang_anglais * 100.0 / b.objectif_anglais)) + least(100, round(b.secondes * 100.0 / 3600))) / 2.0)::integer
        when b.rang_anglais is not null then least(100, round(b.rang_anglais * 100.0 / b.objectif_anglais))::integer
        when b.secondes > 0 then least(100, round(b.secondes * 100.0 / 3600))::integer
        else null
      end as psy2
    from psy01 p join psy2_base b on b.user_id = p.user_id
  ), moyennes as (
    select s.*, m.moyenne
    from scores s
    cross join lateral (
      select avg(v) as moyenne from (values (s.psy0::numeric), (s.psy1::numeric), (s.psy2::numeric)) scores_mesures(v)
    ) m
  ), ranges as (
    select m.*, dense_rank() over (order by m.moyenne desc nulls last) as rang
    from moyennes m
  )
  select coalesce(jsonb_agg(jsonb_build_object(
    'rang', r.rang,
    'pseudo', coalesce(p.pseudo, case when r.user_id = v_user then 'Moi' else 'Pseudo indisponible' end),
    'moi', r.user_id = v_user,
    'relation_id', (select d.id from public.demandes_amis d where d.statut = 'accepted' and ((d.demandeur_id = v_user and d.destinataire_id = r.user_id) or (d.destinataire_id = v_user and d.demandeur_id = r.user_id)) limit 1),
    'psy0', r.psy0,
    'psy1', r.psy1,
    'psy2', r.psy2
  ) order by r.rang, lower(coalesce(p.pseudo, ''))), '[]'::jsonb)
  into v_classement
  from ranges r join public.profiles p on p.id = r.user_id;

  select coalesce(jsonb_agg(jsonb_build_object('id', d.id, 'pseudo', coalesce(p.pseudo, 'Pseudo indisponible'), 'created_at', d.created_at) order by d.created_at desc), '[]'::jsonb)
    into v_recues
  from public.demandes_amis d join public.profiles p on p.id = d.demandeur_id
  where d.destinataire_id = v_user and d.statut = 'pending';

  select coalesce(jsonb_agg(jsonb_build_object('id', d.id, 'pseudo', coalesce(p.pseudo, 'Pseudo indisponible'), 'created_at', d.created_at) order by d.created_at desc), '[]'::jsonb)
    into v_envoyees
  from public.demandes_amis d join public.profiles p on p.id = d.destinataire_id
  where d.demandeur_id = v_user and d.statut = 'pending';

  return jsonb_build_object(
    'pseudo', v_pseudo,
    'classement', v_classement,
    'recues', v_recues,
    'envoyees', v_envoyees
  );
end $$;

revoke all on function public.demander_ami(text) from public, anon;
revoke all on function public.repondre_ami(uuid, boolean) from public, anon;
revoke all on function public.retirer_ami(uuid) from public, anon;
revoke all on function public.tableau_amis() from public, anon;
grant execute on function public.demander_ami(text) to authenticated;
grant execute on function public.repondre_ami(uuid, boolean) to authenticated;
grant execute on function public.retirer_ami(uuid) to authenticated;
grant execute on function public.tableau_amis() to authenticated;
