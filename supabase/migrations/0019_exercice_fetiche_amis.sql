-- Partage uniquement le nom de l'exercice où chaque ami a le meilleur niveau récent.
-- Le classement suit la médiane des cinq dernières Stanines, comme l'indice de préparation.
create or replace function public.exercices_fetiches_amis() returns jsonb
language sql stable security definer set search_path = '' as $$
  with utilisateur as (
    select auth.uid() as user_id
  ), amis as (
    select d.id as relation_id,
      case when d.demandeur_id = u.user_id then d.destinataire_id else d.demandeur_id end as ami_id
    from public.demandes_amis d
    cross join utilisateur u
    where d.statut = 'accepted'
      and (d.demandeur_id = u.user_id or d.destinataire_id = u.user_id)
  ), tentatives_ordonnees as (
    select t.user_id, t.epreuve, t.stanine, t.faite_le,
      row_number() over (partition by t.user_id, t.epreuve order by t.faite_le desc, t.id desc) as n
    from public.tentatives t
    join amis a on a.ami_id = t.user_id
  ), medians as (
    select t.user_id, t.epreuve,
      percentile_disc(0.5) within group (order by t.stanine) as stanine,
      max(t.faite_le) as derniere
    from tentatives_ordonnees t
    where t.n <= 5
    group by t.user_id, t.epreuve
    having count(*) = 5
  ), favoris_classes as (
    select a.relation_id, m.epreuve,
      row_number() over (
        partition by a.relation_id
        order by m.stanine desc, m.derniere desc, lower(m.epreuve)
      ) as rang
    from amis a
    join medians m on m.user_id = a.ami_id
    join public.epreuves e on e.nom_pilotest = m.epreuve
    where e.phases && array['psy0', 'psy1']::text[]
  )
  select coalesce(
    jsonb_agg(jsonb_build_object('relation_id', f.relation_id, 'epreuve', f.epreuve) order by f.relation_id),
    '[]'::jsonb
  )
  from favoris_classes f
  where f.rang = 1
$$;

revoke all on function public.exercices_fetiches_amis() from public, anon, authenticated;
grant execute on function public.exercices_fetiches_amis() to authenticated;
