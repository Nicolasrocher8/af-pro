-- MyCadet · renommage : les fiches de cours écrites quand l'appli s'appelait « AF Pro ».
-- Ne change que le nom dans le titre, le résumé et le texte des fiches. Rien n'est supprimé,
-- aucune fiche n'est publiée ni dépubliée, les sources et les dates de vérification restent telles quelles.
-- Peut être exécuté plusieurs fois : la deuxième fois, il ne trouve plus rien à changer.
-- Chaque fiche modifiée est inscrite au journal (déclencheur existant).

create or replace function pg_temp.mycadet(t text) returns text language sql immutable as $$
  select replace(replace(replace(replace(replace(replace(t,
    'd''AF Pro', 'de MyCadet'),
    'd’AF Pro', 'de MyCadet'),
    'qu''AF Pro', 'que MyCadet'),
    'qu’AF Pro', 'que MyCadet'),
    'AF PRO', 'MYCADET'),
    'AF Pro', 'MyCadet')
$$;

update public.contenus
set titre = pg_temp.mycadet(titre),
    resume = pg_temp.mycadet(resume),
    corps = pg_temp.mycadet(corps)
where titre like '%AF Pro%' or resume like '%AF Pro%' or corps like '%AF Pro%'
   or titre like '%AF PRO%' or resume like '%AF PRO%' or corps like '%AF PRO%';

comment on column public.profiles.avion_prefere is
  'Modèle d’avion de ligne préféré, choix personnel sans effet sur MyCadet.';
