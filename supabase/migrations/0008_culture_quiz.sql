-- AF Pro - 0008 : quiz de culture aéronautique et premières fiches de culture (étape 4c). Peut être exécuté plusieurs fois.
-- Chaque question est rattachée à une fiche : elle n'est posée que si la fiche est publiée.
-- La bonne réponse n'est jamais envoyée avant que le candidat ait répondu : seule la fonction repondre_quiz la lit.

-- ───────────────────────── Questions ─────────────────────────
create table if not exists public.quiz_questions (
  id uuid primary key default gen_random_uuid(),
  cle text not null unique check (cle ~ '^[a-z0-9-]{2,80}$'),
  contenu_id uuid not null references public.contenus (id) on delete cascade,
  enonce text not null check (char_length(enonce) between 5 and 400),
  choix jsonb not null check (
    jsonb_typeof(choix) = 'array' and jsonb_array_length(choix) between 2 and 4
  ),
  bonne smallint not null,
  explication text not null check (char_length(explication) between 5 and 600),
  constraint quiz_bonne_dans_choix check (bonne >= 0 and bonne < jsonb_array_length(choix))
);
alter table public.quiz_questions enable row level security;

drop policy if exists "quiz : lecture" on public.quiz_questions;
create policy "quiz : lecture" on public.quiz_questions for select to authenticated using (
  exists (select 1 from public.contenus c where c.id = contenu_id and (c.publie or public.est_admin()))
);
drop policy if exists "quiz : admin" on public.quiz_questions;
create policy "quiz : admin" on public.quiz_questions for all to authenticated using (public.est_admin()) with check (public.est_admin());

revoke all on public.quiz_questions from anon, authenticated;
-- Lecture sans la bonne réponse ni l'explication ; les administrateurs modifient depuis l'éditeur de tables de Supabase.
grant select (id, cle, contenu_id, enonce, choix) on public.quiz_questions to authenticated;

-- ───────────────────────── Réponses ─────────────────────────
create table if not exists public.quiz_reponses (
  id bigint generated always as identity primary key,
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  question_id uuid not null references public.quiz_questions (id) on delete cascade,
  choix smallint not null,
  correcte boolean not null,
  repondu_le timestamptz not null default now()
);
create index if not exists quiz_reponses_user on public.quiz_reponses (user_id, repondu_le);
alter table public.quiz_reponses enable row level security;
drop policy if exists "quiz_reponses : les siennes" on public.quiz_reponses;
create policy "quiz_reponses : les siennes" on public.quiz_reponses for select to authenticated using (user_id = auth.uid());
revoke all on public.quiz_reponses from anon, authenticated;
grant select on public.quiz_reponses to authenticated;

-- Enregistre une réponse et renvoie la correction. 300 réponses par jour au plus.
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
  where qq.id = p_question and c.publie;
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

-- ───────────────────────── Fiches de culture aéronautique (brouillons) ─────────────────────────
-- Sources lues le 11 décembre 2026. Une fiche déjà présente n'est jamais écrasée.
insert into public.contenus (slug, rubrique, ordre, titre, resume, niveau_fiabilite, sources, corps) values

('culture-quatre-forces', 'culture', 1,
 'Les quatre forces du vol',
 'Poids, portance, traînée, poussée : qui s''oppose à qui.',
 'N1',
 '[{"nom":"NASA Glenn Research Center, Four Forces on an Airplane","url":"https://www1.grc.nasa.gov/beginners-guide-to-aeronautics/four-forces-on-an-airplane/","consulte_le":"2026-12-11"}]',
$c$Quatre forces agissent sur un avion en vol. Elles vont par paires opposées.

## Poids et portance
- Le **poids** est toujours dirigé vers le centre de la Terre. Il dépend de la masse de l'avion, du carburant et de la charge (passagers, bagages, fret). Il diminue pendant le vol, à mesure que le carburant est consommé.
- La **portance** s'oppose au poids. C'est une force aérodynamique, produite par le mouvement de l'avion dans l'air, perpendiculaire à la direction du vol. **L'essentiel de la portance vient des ailes.**

## Traînée et poussée
- La **traînée** est la résistance de l'air au mouvement : elle est dirigée dans l'axe du vol, vers l'arrière.
- La **poussée**, produite par le système de propulsion, s'oppose à la traînée. Pour un moteur à réaction, elle est une réaction à l'éjection des gaz vers l'arrière (troisième loi de Newton).

## Équilibre
Si les forces s'équilibrent, l'avion vole à vitesse constante. Sinon, il accélère dans la direction de la force la plus grande.

> À retenir : le rôle des moteurs est de vaincre la traînée, pas de soulever l'avion. Ce sont les ailes qui portent : un planeur vole sans moteur.

## Les trois axes
Les gouvernes permettent de contrôler l'avion autour de trois axes : le **roulis**, le **tangage** et le **lacet**.$c$),

('culture-atmosphere-standard', 'culture', 2,
 'L''atmosphère standard (ISA)',
 'La référence commune : 1013,2 hPa et 15 °C au niveau de la mer.',
 'N1',
 '[{"nom":"SKYbrary (EUROCONTROL), International Standard Atmosphere (ISA)","url":"https://skybrary.aero/articles/international-standard-atmosphere-isa","consulte_le":"2026-12-11"}]',
$c$L'atmosphère standard internationale (ISA), aussi appelée atmosphère type OACI, est une atmosphère de référence. Elle sert à comparer l'atmosphère réelle, à un endroit et à un moment donnés, à une norme commune.

## Les valeurs au niveau moyen de la mer
- **Pression : 1013,2 hPa** (1 hPa = 1 millibar). Près du sol, jusqu'à environ 5 000 pieds, elle diminue d'environ 1 hPa tous les 30 pieds.
- **Température : +15 °C.** Elle diminue d'environ **2 °C par 1 000 pieds** jusqu'à la tropopause.
- **Tropopause : environ 36 000 pieds.** Au-dessus, la température est supposée constante, à environ **-57 °C**. Les valeurs précises sont 1,98 °C par 1 000 pieds, -56,5 °C et 36 090 pieds.

## Pourquoi c'est utile
L'atmosphère réelle s'écarte souvent de l'ISA : la pression au niveau de la mer varie chaque jour, et les températures aussi. Ces écarts influencent les indications de l'altimètre, qui est étalonné sur l'ISA (voir la fiche sur le calage altimétrique).$c$),

('culture-calage-altimetre', 'culture', 3,
 'Calage altimétrique : QNH, QFE et niveaux de vol',
 'Ce que l''altimètre indique selon la pression affichée.',
 'N1',
 '[{"nom":"SKYbrary (EUROCONTROL), Altimeter Pressure Settings","url":"https://skybrary.aero/articles/altimeter-pressure-settings","consulte_le":"2026-12-11"}]',
$c$Un altimètre barométrique mesure une pression et l'affiche comme une hauteur au-dessus d'une référence. Cette référence dépend de la pression affichée par le pilote sur la petite échelle de l'altimètre (le calage).

## Les trois calages
- **QNH** : l'altimètre indique l'**altitude au-dessus du niveau de la mer**. Au sol, il affiche l'altitude de la piste.
- **QFE** : la pression au niveau de l'aérodrome (ou du seuil de piste). L'altimètre indique la **hauteur au-dessus de l'aérodrome** : au sol, il affiche zéro.
- **Calage standard (1013,2 hPa)** : l'altimètre indique l'altitude-pression, exprimée en **niveau de vol**. Au-dessus de l'altitude de transition, tous les avions l'utilisent : ils ont ainsi la même référence verticale.

## Unités
L'unité de l'OACI est l'hectopascal (hPa), égal au millibar. Certains pays utilisent les pouces de mercure (inHg), notamment en Amérique du Nord.

## Le piège du froid
L'altimètre est étalonné sur l'atmosphère standard. **Dans un air plus froid que l'ISA, il surestime l'altitude** : l'avion est plus bas que ce qu'indique l'instrument. Dans un air plus chaud, il la sous-estime. C'est surtout important près du relief.$c$),

('culture-alphabet-oaci', 'culture', 4,
 'L''alphabet phonétique OACI',
 'Alfa, Bravo, Charlie… et les chiffres prononcés à la radio.',
 'N1',
 '[{"nom":"SKYbrary (EUROCONTROL), ICAO Phonetic Alphabet","url":"https://skybrary.aero/articles/icao-phonetic-alphabet","consulte_le":"2026-12-11"}]',
$c$À la radio, chaque lettre est remplacée par un mot, pour éviter les confusions. Cet alphabet est commun à l'aviation civile du monde entier.

## Les 26 lettres
- A Alfa · B Bravo · C Charlie · D Delta · E Echo · F Foxtrot
- G Golf · H Hotel · I India · J Juliett · K Kilo · L Lima · M Mike
- N November · O Oscar · P Papa · Q Quebec · R Romeo · S Sierra
- T Tango · U Uniform · V Victor · W Whiskey · X X-ray · Y Yankee · Z Zulu

**Attention à l'orthographe :** « Alfa » s'écrit avec un f, et « Juliett » avec deux t.

## Les chiffres
Certains chiffres se prononcent de façon particulière en anglais :
- 3 se dit « TREE »
- 5 se dit « FIFE »
- 9 se dit « NINER »
- 8 se dit « AIT »

On prononce aussi « DAY-SEE-MAL » pour la virgule, « HUN-DRED » et « TOU-SAND ».$c$),

('culture-organismes', 'culture', 5,
 'Les grands organismes de l''aviation civile',
 'OACI, AESA, BEA : qui fait quoi.',
 'N1',
 '[{"nom":"OACI, About ICAO","url":"https://www.icao.int/about-icao","consulte_le":"2026-12-11"},{"nom":"AESA (EASA), The Agency","url":"https://www.easa.europa.eu/en/the-agency/the-agency","consulte_le":"2026-12-11"},{"nom":"BEA, Présentation","url":"https://bea.aero/le-bea/presentation/","consulte_le":"2026-12-11"}]',
$c$## OACI (Organisation de l'aviation civile internationale)
- Agence des **Nations unies**, créée en **1944**.
- Elle aide **193 pays** à coopérer et à partager leur espace aérien.
- C'est elle qui fixe les normes internationales, par exemple l'atmosphère standard ou l'alphabet phonétique.

## AESA (Agence de l'Union européenne pour la sécurité aérienne, EASA en anglais)
- Organisme **indépendant et neutre** chargé de la sécurité aérienne en Europe.
- Elle **certifie les avions, leurs pièces et leurs équipements**, et **agrée et surveille les organismes** de tous les domaines de l'aviation.
- Elle compte plus de 800 agents venus de 31 pays européens.

## BEA (Bureau d'enquêtes et d'analyses pour la sécurité de l'aviation civile)
- Créé en **1946**, siège au Bourget.
- Il mène **en toute indépendance** les enquêtes de sécurité sur les accidents et incidents graves d'aviation civile survenus en France, pour en établir les circonstances et les causes.
- Chaque enquête donne lieu à un rapport, avec si besoin des recommandations de sécurité.
- Son seul objectif est l'**amélioration de la sécurité**. Ses enquêtes ne cherchent pas à établir des fautes ou des responsabilités : c'est le rôle de la justice, à part.$c$),

('culture-pionniers', 'culture', 6,
 'Les débuts de l''aviation',
 'Le premier vol des frères Wright et l''arrivée de Lindbergh au Bourget.',
 'N1',
 '[{"nom":"Smithsonian National Air and Space Museum, 1903 Wright Flyer","url":"https://airandspace.si.edu/collection-objects/1903-wright-flyer/nasm_A19610048000","consulte_le":"2026-12-11"},{"nom":"Air France, Le décollage : 1933-1945","url":"https://corporate.airfrance.com/fr/le-decollage-1933-1945","consulte_le":"2026-12-11"}]',
$c$## Le premier vol motorisé des frères Wright
- Le **17 décembre 1903**, à **Kitty Hawk** (Caroline du Nord, États-Unis), le Wright Flyer réussit le premier vol d'un avion motorisé avec un pilote à bord.
- Aux commandes : **Orville Wright**. Le vol dure **12 secondes** pour **36 mètres** parcourus.
- Le meilleur vol de la journée, piloté par **Wilbur Wright**, couvre 255,6 mètres en 59 secondes.
- L'avion avait un moteur de 12 chevaux qui entraînait deux hélices propulsives. Il est exposé au musée national de l'Air et de l'Espace, à Washington.
- Les Wright ont utilisé la soufflerie et les essais en vol comme outils de conception : des bases de l'ingénierie aéronautique moderne.

## Lindbergh au Bourget
En **1927**, Charles Lindbergh atterrit au Bourget après sa traversée **New York-Paris**. Le Bourget devient ensuite le berceau d'Air France.$c$),

('culture-histoire-air-france', 'culture', 7,
 'Repères dans l''histoire d''Air France',
 'De la création en 1933 au groupe Air France-KLM.',
 'N1',
 '[{"nom":"Air France, Le décollage : 1933-1945","url":"https://corporate.airfrance.com/fr/le-decollage-1933-1945","consulte_le":"2026-12-11"},{"nom":"Air France, La maturité : 1970-1989","url":"https://corporate.airfrance.com/fr/la-maturite-1970-1989","consulte_le":"2026-12-11"},{"nom":"Air France, Un leader mondial : 2000+","url":"https://corporate.airfrance.com/fr/un-leader-mondial-2000","consulte_le":"2026-12-11"}]',
$c$Repères tirés des pages d'histoire publiées par Air France.

## 1933 : la naissance
- Air France réunit **Air Orient, Air Union, les Lignes Farman, la CIDNA**, puis l'**Aéropostale**. La compagnie est créée le **30 août 1933** et inaugurée le **7 octobre 1933 au Bourget**.
- Son emblème, repris d'Air Orient, est un **cheval ailé à queue de dragon**, que le personnel surnomme « la Crevette ».

## 1970-1989 : l'ère des gros porteurs
- Arrivée du **Boeing 747** et de l'**Airbus A300**, dont Air France est compagnie de lancement.
- **1974** : inauguration de l'aéroport Paris-Charles-de-Gaulle, à Roissy.
- **1976** : le **Concorde** rejoint la flotte. Il relie Paris à New York en 3 heures et demie.

## Depuis 2000
- **2000** : Air France fonde l'alliance **SkyTeam** avec Delta, Aeromexico et Korean Air.
- **31 mai 2003** : dernier vol commercial du Concorde.
- **2004** : fusion avec KLM et naissance du groupe **Air France-KLM**.
- **2007** : lancement de la filiale **Transavia**, basée à Orly.$c$)

on conflict (slug) do nothing;

-- ───────────────────────── Questions ─────────────────────────
insert into public.quiz_questions (cle, contenu_id, enonce, choix, bonne, explication)
select q.cle, c.id, q.enonce, q.choix::jsonb, q.bonne, q.explication
from (values
  ('forces-1', 'culture-quatre-forces', 'Quelle force s''oppose au poids ?', '["La poussée","La portance","La traînée"]', 1, 'La portance, produite surtout par les ailes, s''oppose au poids.'),
  ('forces-2', 'culture-quatre-forces', 'Quelle force s''oppose à la traînée ?', '["La poussée","La portance","Le poids"]', 0, 'La poussée, produite par la propulsion, s''oppose à la traînée.'),
  ('forces-3', 'culture-quatre-forces', 'Quelle partie de l''avion produit l''essentiel de la portance ?', '["Les moteurs","Les ailes","Le fuselage","La dérive"]', 1, 'Ce sont les ailes qui portent ; les moteurs servent à vaincre la traînée.'),
  ('forces-4', 'culture-quatre-forces', 'Dans quelle direction le poids est-il toujours dirigé ?', '["Vers l''arrière de l''avion","Perpendiculairement aux ailes","Vers le centre de la Terre"]', 2, 'Le poids est toujours dirigé vers le centre de la Terre.'),
  ('forces-5', 'culture-quatre-forces', 'Si les quatre forces s''équilibrent, l''avion…', '["accélère","vole à vitesse constante","descend forcément"]', 1, 'Forces équilibrées : vitesse constante. Sinon, l''avion accélère vers la force la plus grande.'),
  ('forces-6', 'culture-quatre-forces', 'Quels sont les trois axes de contrôle d''un avion ?', '["Roulis, tangage, lacet","Montée, virage, descente","Cap, altitude, vitesse"]', 0, 'Les gouvernes contrôlent l''avion en roulis, tangage et lacet.'),

  ('isa-1', 'culture-atmosphere-standard', 'Quelle est la pression au niveau de la mer en atmosphère standard ?', '["1000 hPa","1013,2 hPa","1030 hPa","980 hPa"]', 1, 'L''ISA retient 1013,2 hPa au niveau moyen de la mer.'),
  ('isa-2', 'culture-atmosphere-standard', 'Quelle est la température au niveau de la mer en atmosphère standard ?', '["0 °C","+10 °C","+15 °C","+20 °C"]', 2, 'L''ISA retient +15 °C au niveau moyen de la mer.'),
  ('isa-3', 'culture-atmosphere-standard', 'De combien la température baisse-t-elle environ par 1 000 pieds en ISA ?', '["1 °C","2 °C","5 °C"]', 1, 'Environ 2 °C par 1 000 pieds (1,98 °C précisément), jusqu''à la tropopause.'),
  ('isa-4', 'culture-atmosphere-standard', 'À quelle altitude se situe la tropopause en atmosphère standard ?', '["Environ 10 000 pieds","Environ 25 000 pieds","Environ 36 000 pieds","Environ 50 000 pieds"]', 2, 'Environ 36 000 pieds (36 090 pieds précisément).'),
  ('isa-5', 'culture-atmosphere-standard', 'Au-dessus de la tropopause, en ISA, la température est supposée…', '["continuer à baisser de 2 °C par 1 000 pieds","constante, vers -56,5 °C","remonter rapidement"]', 1, 'Au-dessus de la tropopause, l''ISA suppose une température constante d''environ -56,5 °C.'),

  ('calage-1', 'culture-calage-altimetre', 'Avec le QNH affiché, que lit-on sur l''altimètre au sol ?', '["Zéro","L''altitude de la piste","Le niveau de vol"]', 1, 'Le QNH donne l''altitude au-dessus du niveau de la mer : au sol, celle de la piste.'),
  ('calage-2', 'culture-calage-altimetre', 'Avec le QFE affiché, que lit-on sur l''altimètre au sol ?', '["Zéro","L''altitude de la piste","1013"]', 0, 'Le QFE donne la hauteur au-dessus de l''aérodrome : zéro au sol.'),
  ('calage-3', 'culture-calage-altimetre', 'Quel calage utilise-t-on pour voler en niveaux de vol ?', '["Le QFE","Le QNH","Le calage standard 1013,2 hPa"]', 2, 'Au-dessus de l''altitude de transition, tous les avions affichent 1013,2 hPa et volent en niveaux de vol.'),
  ('calage-4', 'culture-calage-altimetre', 'Dans un air plus froid que l''atmosphère standard, l''altimètre…', '["surestime l''altitude","sous-estime l''altitude","reste exact"]', 0, 'Dans l''air froid, l''avion est plus bas que ce qu''indique l''altimètre : prudence près du relief.'),
  ('calage-5', 'culture-calage-altimetre', 'Quelle est l''unité de pression retenue par l''OACI pour le calage altimétrique ?', '["Le pouce de mercure","L''hectopascal","Le bar"]', 1, 'L''hectopascal (hPa), égal au millibar.'),

  ('alpha-1', 'culture-alphabet-oaci', 'Comment épelle-t-on la lettre J à la radio ?', '["Juliet","Juliett","Julia"]', 1, 'Juliett, avec deux t.'),
  ('alpha-2', 'culture-alphabet-oaci', 'Quel mot correspond à la lettre Q ?', '["Queen","Quebec","Quartz"]', 1, 'Q se dit Quebec.'),
  ('alpha-3', 'culture-alphabet-oaci', 'Comment prononce-t-on le chiffre 9 à la radio ?', '["NINE","NINER","NEUF"]', 1, 'NINER, pour éviter la confusion avec d''autres mots.'),
  ('alpha-4', 'culture-alphabet-oaci', 'Comment épelle-t-on « AF » à la radio ?', '["Alpha Fox","Alfa Foxtrot","Able Fox"]', 1, 'Alfa (avec un f) et Foxtrot.'),
  ('alpha-5', 'culture-alphabet-oaci', 'Comment prononce-t-on le chiffre 5 à la radio ?', '["FIVE","FIFE","FAÏVE"]', 1, 'FIFE.'),
  ('alpha-6', 'culture-alphabet-oaci', 'Quel mot correspond à la lettre W ?', '["Whiskey","Wilson","William"]', 0, 'W se dit Whiskey.'),

  ('org-1', 'culture-organismes', 'L''OACI est…', '["une agence de l''Union européenne","une agence des Nations unies","une association de compagnies aériennes"]', 1, 'L''OACI est une agence des Nations unies.'),
  ('org-2', 'culture-organismes', 'En quelle année l''OACI a-t-elle été créée ?', '["1919","1944","1957","1970"]', 1, 'L''OACI a été créée en 1944.'),
  ('org-3', 'culture-organismes', 'Quel est le but des enquêtes du BEA ?', '["Désigner les responsables d''un accident","Améliorer la sécurité aérienne","Délivrer les licences de pilote"]', 1, 'Les enquêtes du BEA visent uniquement l''amélioration de la sécurité, pas à établir des fautes.'),
  ('org-4', 'culture-organismes', 'Quel organisme certifie les avions et leurs équipements dans l''Union européenne ?', '["Le BEA","L''AESA (EASA)","L''OACI"]', 1, 'L''AESA certifie les avions, les pièces et les équipements.'),
  ('org-5', 'culture-organismes', 'Combien de pays l''OACI aide-t-elle à coopérer ?', '["27","100","193"]', 2, '193 pays, selon l''OACI.'),
  ('org-6', 'culture-organismes', 'En quelle année le BEA a-t-il été créé ?', '["1933","1946","1974"]', 1, 'Le BEA a été créé en 1946.'),

  ('pionniers-1', 'culture-pionniers', 'À quelle date a eu lieu le premier vol motorisé des frères Wright ?', '["17 décembre 1903","25 juillet 1909","21 mai 1927"]', 0, 'Le 17 décembre 1903, à Kitty Hawk.'),
  ('pionniers-2', 'culture-pionniers', 'Qui pilotait lors du tout premier vol du Wright Flyer ?', '["Wilbur Wright","Orville Wright","Charles Lindbergh"]', 1, 'Orville Wright, pour un vol de 12 secondes.'),
  ('pionniers-3', 'culture-pionniers', 'Combien de temps a duré ce premier vol ?', '["12 secondes","59 secondes","5 minutes"]', 0, '12 secondes pour 36 mètres. Le meilleur vol du jour a duré 59 secondes.'),
  ('pionniers-4', 'culture-pionniers', 'Où Charles Lindbergh a-t-il atterri en 1927 après sa traversée depuis New York ?', '["Orly","Le Bourget","Roissy"]', 1, 'Au Bourget, en 1927.'),

  ('af-1', 'culture-histoire-air-france', 'En quelle année Air France a-t-elle été créée ?', '["1919","1933","1946","1958"]', 1, 'Créée le 30 août 1933, inaugurée le 7 octobre 1933 au Bourget.'),
  ('af-2', 'culture-histoire-air-france', 'Quel animal figure sur l''emblème historique d''Air France ?', '["Un aigle","Un cheval ailé à queue de dragon","Un coq"]', 1, 'Un cheval ailé à queue de dragon, repris d''Air Orient et surnommé « la Crevette ».'),
  ('af-3', 'culture-histoire-air-france', 'En quelle année le Concorde a-t-il rejoint la flotte d''Air France ?', '["1969","1976","1983"]', 1, 'En 1976.'),
  ('af-4', 'culture-histoire-air-france', 'Quand a eu lieu le dernier vol commercial du Concorde d''Air France ?', '["31 mai 2003","25 juillet 2000","1er janvier 2010"]', 0, 'Le 31 mai 2003.'),
  ('af-5', 'culture-histoire-air-france', 'Avec quelle compagnie Air France a-t-elle fusionné en 2004 ?', '["Lufthansa","KLM","British Airways"]', 1, 'KLM : naissance du groupe Air France-KLM.'),
  ('af-6', 'culture-histoire-air-france', 'Quelle alliance Air France a-t-elle fondée en 2000 ?', '["Star Alliance","Oneworld","SkyTeam"]', 2, 'SkyTeam, avec Delta, Aeromexico et Korean Air.'),
  ('af-7', 'culture-histoire-air-france', 'En quelle année l''aéroport Paris-Charles-de-Gaulle a-t-il été inauguré ?', '["1964","1974","1984"]', 1, 'En 1974, à Roissy-en-France.')
) as q (cle, slug, enonce, choix, bonne, explication)
join public.contenus c on c.slug = q.slug
on conflict (cle) do nothing;
