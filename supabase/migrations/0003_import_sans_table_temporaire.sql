-- AF Pro · import Pilotest réécrit sans table temporaire (phase 3a)
-- Supabase active « safeupdate » sur les requêtes de l'appli : tout UPDATE ou DELETE doit avoir un WHERE.
-- La version de 0001 mettait à jour une table temporaire sans WHERE et était donc refusée.
-- Même règle qu'avant : classement par occurrence, une tentative déjà en base n'est ni ajoutée ni supprimée.
-- Peut être exécuté plusieurs fois.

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

  insert into public.imports (user_id, fichier_nom, format, lignes_lues, nouvelles, deja_importees, rejetees, identiques_dans_fichier, rejets)
  values (v_user, left(p_fichier_nom, 200), p_format, v_lues, 0, 0,
          coalesce(jsonb_array_length(p_rejets), 0), coalesce(p_identiques, 0), coalesce(p_rejets, '[]'::jsonb))
  returning id into v_import;

  with brut as (
    select x.n,
           trim(x.e ->> 'epreuve') as epreuve,
           (x.e ->> 'scorePct')::smallint as score_pct,
           (x.e ->> 'stanine')::smallint as stanine,
           date_trunc('minute', (x.e ->> 'faiteLe')::timestamptz) as faite_le,
           coalesce(x.e ->> 'dateTexte', '') as date_texte,
           coalesce(x.e ->> 'brut', '') as ligne_origine
    from jsonb_array_elements(p_lues) with ordinality as x(e, n)
  ), cles as (
    select b.*,
           b.epreuve || '|' || to_char(b.faite_le at time zone 'UTC', 'YYYY-MM-DD"T"HH24:MI') || '|' || b.score_pct || '|' || b.stanine as cle
    from brut b
  ), rangs as (
    select c.*, row_number() over (partition by c.cle order by c.n) as rang
    from cles c
  )
  insert into public.tentatives (user_id, import_id, epreuve, score_pct, stanine, faite_le, date_texte, ligne_origine, cle)
  select v_user, v_import, r.epreuve, r.score_pct, r.stanine, r.faite_le, r.date_texte, r.ligne_origine, r.cle
  from rangs r
  where r.rang > (select count(*) from public.tentatives t where t.user_id = v_user and t.cle = r.cle);
  get diagnostics v_nouvelles = row_count;

  update public.imports set nouvelles = v_nouvelles, deja_importees = v_lues - v_nouvelles where id = v_import;
  perform public.journaliser('import_pilotest', jsonb_build_object('import', v_import, 'lues', v_lues, 'nouvelles', v_nouvelles));

  return jsonb_build_object('import', v_import, 'lues', v_lues, 'nouvelles', v_nouvelles, 'deja_importees', v_lues - v_nouvelles);
end $$;
revoke execute on function public.importer_pilotest(text, text, jsonb, jsonb, int) from public, anon;
grant execute on function public.importer_pilotest(text, text, jsonb, jsonb, int) to authenticated;
