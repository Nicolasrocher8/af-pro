-- AF Pro - 0011 : trois fiches de culture aéronautique et 23 questions de quiz. Peut être exécuté plusieurs fois.
-- Sources lues le 11 décembre 2026. Les fiches arrivent en brouillon ; une fiche ou une question déjà présente n'est jamais écrasée.

insert into public.contenus (slug, rubrique, ordre, titre, resume, niveau_fiabilite, sources, premium, corps) values
('culture-instruments-pression', 'culture', 8,
 'Les instruments de pression : anémomètre, altimètre, variomètre',
 'Ce que mesurent le tube de Pitot et les prises statiques.',
 'N1',
 '[{"nom": "SKYbrary (EUROCONTROL), Pitot-Static System", "url": "https://skybrary.aero/articles/pitot-static-system", "consulte_le": "2026-12-11"}]',
 false,
$c$Plusieurs instruments de bord fonctionnent à partir de la pression de l'air, mesurée par le **système pitot-statique**.

## Deux pressions
- La **pression statique** est la pression de l'air ambiant, non affectée par le mouvement de l'avion. Elle est mesurée par des **prises statiques** : de petits orifices placés sur les côtés du fuselage, à des endroits où l'écoulement de l'air la perturbe le moins.
- La **pression totale**, ou pression Pitot, est mesurée dans le **tube de Pitot** : un tube ouvert, tourné vers l'avant. Elle combine la pression statique et la pression due à la vitesse de l'avion.

La vitesse se déduit donc de l'écart entre ces deux pressions : plus l'avion va vite, plus la pression totale dépasse la pression statique.

## Les instruments qui les utilisent
- **L'altimètre** : l'altitude (voir la fiche sur le calage altimétrique).
- **L'anémomètre** : la vitesse air.
- **Le variomètre** : la vitesse verticale, en montée ou en descente.
- **Le machmètre** : le nombre de Mach.

Ces pressions servent aussi au pilote automatique et à l'altimètre de la cabine.

## Redondance et protection
- Les avions commerciaux ont au moins **deux systèmes Pitot et deux systèmes statiques complètement indépendants**, au cas où l'un tombe en panne.
- Les tubes de Pitot sont **chauffés électriquement**, pour éviter qu'ils soient bouchés par la glace ou l'humidité. Les prises statiques peuvent l'être aussi.
- Au parking, on pose souvent des **caches** sur les tubes de Pitot et les prises statiques, pour éviter qu'ils soient bouchés ou contaminés.

## La centrale aérodynamique
La plupart des avions modernes ont une **centrale aérodynamique** (Air Data Computer, ADC). À partir de ces pressions et de capteurs de température, elle calcule notamment la vitesse indiquée, la vitesse vraie, le nombre de Mach, l'altitude, la vitesse verticale et la température extérieure, puis les transmet aux écrans du cockpit.$c$),

('culture-metar-taf', 'culture', 9,
 'Lire un METAR et un TAF',
 'Décoder le message météo d''un aérodrome, groupe par groupe.',
 'N1',
 '[{"nom": "SKYbrary (EUROCONTROL), Meteorological Aerodrome Report (METAR)", "url": "https://skybrary.aero/articles/meteorological-aerodrome-report-metar", "consulte_le": "2026-12-11"}, {"nom": "SKYbrary (EUROCONTROL), Terminal Aerodrome Forecast (TAF)", "url": "https://skybrary.aero/articles/terminal-aerodrome-forecast-taf", "consulte_le": "2026-12-11"}]',
 true,
$c$Le **METAR** est le message d'observation météo d'un aérodrome. Le **TAF** en est la prévision. Les deux utilisent le même code, défini au niveau international.

## Un METAR, groupe par groupe
Exemple construit pour l'exercice :

`METAR LFPG 111030Z 24015G27KT 9999 -RA SCT018 BKN040 08/05 Q1008`

- `METAR` : le type de message. `SPECI` désigne un message spécial.
- `LFPG` : l'indicateur OACI de l'aérodrome, ici Paris-Charles-de-Gaulle.
- `111030Z` : le 11 du mois, à 10 h 30 UTC (la lettre Z).
- `24015G27KT` : vent du **240°** (la direction d'où il vient, en degrés vrais), **15 nœuds**, **rafales à 27 nœuds**. `VRB05KT` : vent variable de 5 nœuds. `00000` : vent calme.
- `9999` : visibilité de **10 km ou plus**. Sinon, elle est donnée en mètres : `0400` = 400 m, `8000` = 8 km.
- `-RA` : **pluie faible**. Le signe `+` veut dire fort. Autres codes : `SN` neige, `BR` brume, `FG` brouillard, `TS` orage, `SH` averse.
- `SCT018 BKN040` : nuages **épars à 1 800 pieds** et **fragmentés à 4 000 pieds**. La hauteur est en centaines de pieds au-dessus de l'aérodrome.
- `08/05` : température de **8 °C**, point de rosée de **5 °C**.
- `Q1008` : **QNH de 1008 hPa**.

## La couverture nuageuse, en octas (huitièmes de ciel)
- `FEW` : 1 à 2 octas
- `SCT` : 3 à 4 octas
- `BKN` : 5 à 7 octas
- `OVC` : 8 octas, ciel couvert

## CAVOK
`CAVOK` (« ciel et visibilité OK ») remplace la visibilité, les nuages et le temps présent quand ces trois conditions sont réunies :
- une visibilité de 10 km ou plus ;
- aucun cumulonimbus (CB) ni cumulus bourgeonnant (TCU), et aucun nuage sous 5 000 pieds ou sous l'altitude minimale de secteur, la plus grande des deux ;
- aucun phénomène significatif sur l'aérodrome ou à proximité.

## Le TAF
- C'est une prévision pour un aérodrome. La plupart couvrent **24 à 30 heures** ; certains petits aérodromes publient des prévisions de 9 ou 12 heures.
- Les TAF réguliers sont en général émis **quatre fois par jour**, toutes les 6 heures. Ils sont corrigés quand le temps réel s'écarte nettement de la prévision.
- `1312/1412` : prévision valable du 13 à 12 h UTC au 14 à 12 h UTC.
- Les indicateurs d'évolution précisent quand le temps doit changer : `FM` (à partir de), `TEMPO` (variations temporaires) et `PROB30` (probabilité de 30 %).

> À retenir : un TAF se lit toujours avec les derniers METAR, pour voir comment le temps évolue réellement.$c$),

('culture-espaces-aeriens', 'culture', 10,
 'Espaces aériens : VFR, IFR et classes A à G',
 'Qui peut voler où, et quel service rend le contrôle aérien.',
 'N1',
 '[{"nom": "SKYbrary (EUROCONTROL), Classification of Airspace (d''après l''Annexe 11 de l''OACI)", "url": "https://skybrary.aero/articles/classification-airspace", "consulte_le": "2026-12-11"}, {"nom": "SKYbrary (EUROCONTROL), Visual Flight Rules (VFR)", "url": "https://skybrary.aero/articles/visual-flight-rules-vfr", "consulte_le": "2026-12-11"}, {"nom": "SKYbrary (EUROCONTROL), Instrument Flight Rules (IFR)", "url": "https://skybrary.aero/articles/instrument-flight-rules-ifr", "consulte_le": "2026-12-11"}, {"nom": "SKYbrary (EUROCONTROL), Uncontrolled Airspace", "url": "https://skybrary.aero/articles/uncontrolled-airspace", "consulte_le": "2026-12-11"}, {"nom": "SKYbrary (EUROCONTROL), Control Zone (CTR)", "url": "https://skybrary.aero/articles/control-zone-ctr", "consulte_le": "2026-12-11"}, {"nom": "SKYbrary (EUROCONTROL), Terminal Control Area (TMA)", "url": "https://skybrary.aero/articles/terminal-control-area-tma", "consulte_le": "2026-12-11"}]',
 true,
$c$## Deux façons de voler : VFR et IFR
- **VFR**, les règles de vol à vue, s'appliquent dans les conditions météo de vol à vue (VMC) : on peut piloter en se repérant uniquement à l'extérieur.
- **IFR**, les règles de vol aux instruments, permettent à un avion équipé pour cela de voler dans les conditions météo de vol aux instruments (IMC).

## Espace contrôlé, espace non contrôlé
- Les classes **A, B, C, D et E** forment l'**espace contrôlé** : le contrôle de la circulation aérienne y rend un service qui dépend de la classe. On y trouve les zones de contrôle (CTR), les régions de contrôle terminales (TMA) et les voies aériennes.
- Les classes **F et G** sont **non contrôlées** : il n'y a ni clairance ni séparation, et les équipages restent responsables de leur propre séparation. Pour entrer ensuite dans un espace contrôlé, il faut obtenir une clairance.

## Les sept classes (Annexe 11 de l'OACI)
- **A** : vols **IFR uniquement**. Tous les vols sont séparés les uns des autres.
- **B** : IFR et VFR. **Tous les vols sont séparés** les uns des autres.
- **C** : IFR et VFR. Les IFR sont séparés des IFR et des VFR. Les VFR sont séparés des IFR et reçoivent des informations de trafic sur les autres VFR.
- **D** : IFR et VFR, tous soumis à clairance. Les IFR sont séparés des autres IFR seulement ; les autres vols reçoivent des informations de trafic.
- **E** : IFR et VFR. Seuls les IFR sont contrôlés et séparés des autres IFR. Les VFR n'ont besoin **ni de clairance ni de contact radio**. La classe E n'est jamais utilisée pour une zone de contrôle.
- **F** : IFR et VFR. Les IFR qui y participent reçoivent un service consultatif ; tous peuvent demander le service d'information de vol.
- **G** : IFR et VFR. Seul le **service d'information de vol** est rendu, sur demande.

Sauf en classes A et B, et pour les IFR en classe C, la vitesse est limitée à **250 nœuds** (vitesse indiquée) sous 10 000 pieds.

## CTR et TMA
- Une **CTR** (zone de contrôle) est un espace contrôlé qui **part de la surface** jusqu'à une limite supérieure. Elle est en général établie autour d'un aérodrome, le plus souvent en classe C ou D, et s'étend à au moins 5 milles nautiques du centre dans les directions d'approche.
- Une **TMA** (région de contrôle terminale) est en général établie là où convergent les routes aériennes, près d'un ou de plusieurs grands aérodromes. Sa limite inférieure se situe **au-dessus de la surface**, souvent au-dessus d'une CTR.$c$)
on conflict (slug) do nothing;

insert into public.quiz_questions (cle, contenu_id, enonce, choix, bonne, explication)
select q.cle, c.id, q.enonce, q.choix::jsonb, q.bonne, q.explication
from (values
  ('instru-1', 'culture-instruments-pression', 'Où mesure-t-on la pression totale ?', '["Dans le tube de Pitot", "Dans les prises statiques", "Dans la cabine"]', 0, 'Le tube de Pitot, ouvert vers l''avant, mesure la pression totale.'),
  ('instru-2', 'culture-instruments-pression', 'Où sont placées les prises statiques ?', '["Sur les côtés du fuselage", "Au bout des ailes", "Dans les moteurs"]', 0, 'Sur les côtés du fuselage, là où l''écoulement de l''air perturbe le moins la mesure.'),
  ('instru-3', 'culture-instruments-pression', 'Quel instrument indique la vitesse verticale ?', '["L''anémomètre", "Le variomètre", "Le machmètre"]', 1, 'Le variomètre indique la vitesse de montée ou de descente.'),
  ('instru-4', 'culture-instruments-pression', 'La vitesse air se déduit…', '["de la pression statique seule", "de l''écart entre la pression totale et la pression statique", "de la température extérieure seule"]', 1, 'Plus l''avion va vite, plus la pression totale dépasse la pression statique.'),
  ('instru-5', 'culture-instruments-pression', 'Pourquoi les tubes de Pitot sont-ils chauffés ?', '["Pour éviter qu''ils soient bouchés par la glace", "Pour mesurer la température", "Pour réchauffer la cabine"]', 0, 'Le chauffage évite que la glace ou l''humidité bouchent le tube.'),
  ('instru-6', 'culture-instruments-pression', 'Combien de systèmes Pitot indépendants un avion commercial a-t-il au minimum ?', '["Un", "Deux", "Cinq"]', 1, 'Au moins deux systèmes Pitot et deux systèmes statiques complètement indépendants.'),
  ('instru-7', 'culture-instruments-pression', 'Que calcule la centrale aérodynamique (ADC) ?', '["Le carburant restant", "Les vitesses, le Mach, l''altitude et la vitesse verticale", "La route à suivre"]', 1, 'À partir des pressions et de la température, elle calcule les données de vol et les envoie aux écrans.'),
  ('meteo-1', 'culture-metar-taf', 'Dans « 24015G27KT », d''où vient le vent ?', '["Du 240°", "Du 150°", "Du 270°"]', 0, '240° est la direction d''où vient le vent ; 15 nœuds, rafales à 27.'),
  ('meteo-2', 'culture-metar-taf', 'Que signifie « G27 » dans « 24015G27KT » ?', '["Des rafales à 27 nœuds", "Une visibilité de 2,7 km", "Des nuages à 2 700 pieds"]', 0, 'G annonce les rafales, ici 27 nœuds.'),
  ('meteo-3', 'culture-metar-taf', 'Dans un METAR, que signifie « 9999 » ?', '["Une visibilité de 10 km ou plus", "Une visibilité nulle", "Un vent de 99 nœuds"]', 0, '9999 veut dire 10 km de visibilité ou plus.'),
  ('meteo-4', 'culture-metar-taf', '« BKN » signifie un ciel…', '["peu nuageux (1 à 2 octas)", "épars (3 à 4 octas)", "fragmenté (5 à 7 octas)", "couvert (8 octas)"]', 2, 'BKN (broken) : 5 à 7 octas.'),
  ('meteo-5', 'culture-metar-taf', '« SCT018 » indique des nuages épars à…', '["180 pieds", "1 800 pieds", "18 000 pieds"]', 1, 'La hauteur est en centaines de pieds : 018 = 1 800 pieds.'),
  ('meteo-6', 'culture-metar-taf', 'Que signifie « Q1008 » ?', '["Un QNH de 1008 hPa", "Une visibilité de 1 008 m", "Une observation à 10 h 08"]', 0, 'Q annonce le QNH, en hectopascals.'),
  ('meteo-7', 'culture-metar-taf', 'Laquelle n''est PAS une condition de CAVOK ?', '["Une visibilité de 10 km ou plus", "Aucun nuage sous 5 000 pieds (ou l''altitude minimale de secteur)", "Un vent de moins de 10 nœuds"]', 2, 'CAVOK porte sur la visibilité, les nuages et le temps présent, pas sur le vent.'),
  ('meteo-8', 'culture-metar-taf', 'Dans un TAF, « 1312/1412 » signifie…', '["valable du 13 à 12 h UTC au 14 à 12 h UTC", "émis le 13 à 12 h 14", "une visibilité de 1 312 m"]', 0, 'C''est la période de validité : jour et heure de début, puis de fin.'),
  ('meteo-9', 'culture-metar-taf', '« -RA » signifie…', '["pluie faible", "pluie forte", "fin de la pluie"]', 0, 'Le signe - veut dire faible, + veut dire fort ; RA est la pluie.'),
  ('espace-1', 'culture-espaces-aeriens', 'Quelle classe d''espace n''accepte que les vols IFR ?', '["A", "D", "G"]', 0, 'La classe A est réservée aux vols IFR.'),
  ('espace-2', 'culture-espaces-aeriens', 'Quelles classes forment l''espace contrôlé ?', '["A à E", "A à C", "F et G"]', 0, 'Les classes A, B, C, D et E sont contrôlées ; F et G ne le sont pas.'),
  ('espace-3', 'culture-espaces-aeriens', 'En classe G, quel service reçoivent les vols ?', '["Une séparation complète", "Le service d''information de vol, sur demande", "Une clairance obligatoire"]', 1, 'En classe G, seul le service d''information de vol est rendu, sur demande.'),
  ('espace-4', 'culture-espaces-aeriens', 'Que veut dire VFR ?', '["Règles de vol à vue", "Vol rapide de fret", "Vitesse finale de référence"]', 0, 'VFR : Visual Flight Rules, les règles de vol à vue.'),
  ('espace-5', 'culture-espaces-aeriens', 'Où commence une CTR (zone de contrôle) ?', '["À la surface", "À 5 000 pieds", "Au niveau de vol 100"]', 0, 'Une CTR part de la surface, contrairement à une TMA.'),
  ('espace-6', 'culture-espaces-aeriens', 'En classe E, un vol VFR…', '["doit obtenir une clairance", "n''a pas besoin de clairance", "est interdit"]', 1, 'En classe E, seuls les IFR sont contrôlés ; les VFR n''ont pas besoin de clairance.'),
  ('espace-7', 'culture-espaces-aeriens', 'Dans quelle classe tous les vols, IFR et VFR, sont-ils séparés les uns des autres ?', '["B", "D", "E"]', 0, 'En classe B, tous les vols sont séparés. C''est aussi le cas en A, où seuls les IFR sont admis.')
) as q (cle, slug, enonce, choix, bonne, explication)
join public.contenus c on c.slug = q.slug
on conflict (cle) do nothing;
