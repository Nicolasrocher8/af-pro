-- Profils publics réservés aux membres connectés. Les profils existants restent privés.
alter table public.profiles
  add column if not exists visibilite text not null default 'prive'
    check (visibilite in ('prive', 'public'));

grant update (visibilite) on public.profiles to authenticated;
create index if not exists profiles_publics_pseudo
  on public.profiles (lower(pseudo)) where visibilite = 'public' and pseudo is not null;

-- Un avatar reste dans le bucket privé ; seuls les objets choisis par un profil public
-- peuvent servir à créer une URL signée par un membre authentifié.
create or replace function public.avatar_profil_public(p_nom text)
returns boolean
language sql stable security definer set search_path = '' as $$
  select auth.uid() is not null and exists (
    select 1 from public.profiles p
    where p.visibilite = 'public'
      and p.id::text = (storage.foldername(p_nom))[1]
      and p.avatar_path = p_nom
  )
$$;
revoke all on function public.avatar_profil_public(text) from public, anon;
grant execute on function public.avatar_profil_public(text) to authenticated;

drop policy if exists "avatars : lecture du profil public" on storage.objects;
create policy "avatars : lecture du profil public" on storage.objects
  for select to authenticated using (bucket_id = 'avatars' and public.avatar_profil_public(name));

-- Recherche, scores agrégés et rang global. Aucun identifiant, nom, e-mail ou historique
-- de tentatives n'est renvoyé. La fonction est l'unique porte d'accès aux résultats publics.
create or replace function public.profils_publics(p_recherche text default '', p_limite integer default 30, p_offset integer default 0)
returns jsonb
language plpgsql stable security definer set search_path = '' as $$
declare
  v_user uuid := auth.uid();
  v_recherche text := lower(btrim(coalesce(p_recherche, '')));
  v_limite integer := least(greatest(coalesce(p_limite, 30), 1), 50);
  v_offset integer := least(greatest(coalesce(p_offset, 0), 0), 5000);
  v_resultat jsonb;
begin
  if v_user is null then raise exception 'Connexion requise.'; end if;
  v_recherche := left(v_recherche, 20);

  with publics as (
    select p.id, p.pseudo, p.avatar_path, p.avatar_pilote, p.avatar_pilote_teint, p.objectif_anglais
    from public.profiles p
    where p.visibilite = 'public' and p.pseudo is not null
  ), tentatives_ordonnees as (
    select t.user_id, t.epreuve, t.stanine,
      row_number() over (partition by t.user_id, t.epreuve order by t.faite_le desc, t.id desc) as n
    from public.tentatives t join publics p on p.id = t.user_id
  ), medianes as (
    select t.user_id, t.epreuve, percentile_disc(0.5) within group (order by t.stanine) as stanine
    from tentatives_ordonnees t where t.n <= 5
    group by t.user_id, t.epreuve having count(*) = 5
  ), scores_psy01 as (
    select p.id as user_id,
      round(avg((m.stanine - 1) * 100.0 / 8) filter (where 'psy0' = any(e.phases)))::integer as psy0,
      round(avg((m.stanine - 1) * 100.0 / 8) filter (where 'psy1' = any(e.phases)))::integer as psy1
    from publics p
    left join medianes m on m.user_id = p.id
    left join public.epreuves e on e.nom_pilotest = m.epreuve
    group by p.id
  ), derniers_anglais as (
    select distinct on (a.user_id) a.user_id, a.niveau
    from public.anglais_tests a join publics p on p.id = a.user_id
    order by a.user_id, a.fait_le desc, a.id desc
  ), bases_psy2 as (
    select p.id as user_id,
      case a.niveau when 'A2' then 1 when 'B1' then 2 when 'B2' then 3 when 'C1' then 4 else null end as rang_anglais,
      case coalesce(p.objectif_anglais, 'B2') when 'B1' then 2 when 'B2' then 3 when 'C1' then 4 else 3 end as objectif_anglais,
      tc.secondes
    from publics p
    left join derniers_anglais a on a.user_id = p.id
    left join lateral (
      select sum(t.secondes) as secondes from public.temps_cours_psy2 t where t.user_id = p.id
    ) tc on true
  ), scores as (
    select s.user_id, s.psy0, s.psy1,
      case
        when b.rang_anglais is not null and b.secondes > 0 then round((least(100, round(b.rang_anglais * 100.0 / b.objectif_anglais)) + least(100, round(b.secondes * 100.0 / 3600))) / 2.0)::integer
        when b.rang_anglais is not null then least(100, round(b.rang_anglais * 100.0 / b.objectif_anglais))::integer
        when b.secondes > 0 then least(100, round(b.secondes * 100.0 / 3600))::integer
        else null
      end as psy2
    from scores_psy01 s join bases_psy2 b on b.user_id = s.user_id
  ), notes as (
    select s.*, m.moyenne,
      case when m.moyenne is null then null else dense_rank() over (order by m.moyenne desc nulls last) end as rang
    from scores s
    cross join lateral (
      select avg(v) as moyenne from (values (s.psy0::numeric), (s.psy1::numeric), (s.psy2::numeric)) valeurs(v)
    ) m
  ), lignes as (
    select p.pseudo, p.avatar_path, p.avatar_pilote, p.avatar_pilote_teint,
      n.psy0, n.psy1, n.psy2, n.rang, n.moyenne
    from notes n join publics p on p.id = n.user_id
    where v_recherche = '' or position(v_recherche in lower(p.pseudo)) > 0
  ), page as (
    select * from lignes order by rang nulls last, lower(pseudo) limit v_limite offset v_offset
  )
  select jsonb_build_object(
    'total', (select count(*) from lignes),
    'items', coalesce((select jsonb_agg(jsonb_build_object(
      'pseudo', p.pseudo,
      'avatar_path', p.avatar_path,
      'avatar_pilote', p.avatar_pilote,
      'avatar_pilote_teint', p.avatar_pilote_teint,
      'psy0', p.psy0,
      'psy1', p.psy1,
      'psy2', p.psy2,
      'rang', p.rang
    ) order by p.rang nulls last, lower(p.pseudo)) from page p), '[]'::jsonb)
  ) into v_resultat;
  return v_resultat;
end $$;

revoke all on function public.profils_publics(text, integer, integer) from public, anon;
grant execute on function public.profils_publics(text, integer, integer) to authenticated;
