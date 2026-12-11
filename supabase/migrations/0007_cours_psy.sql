-- AF Pro - 0007 : premières fiches de cours PSY0, PSY1, PSY2 (étape 4b). Peut être exécuté plusieurs fois.
-- Les fiches arrivent en brouillon : Nicolas les relit dans l'appli avant toute publication.
-- Une fiche déjà présente (même adresse) n'est jamais écrasée : les corrections faites dans l'administration sont gardées.
-- Sources N1 : pages officielles d'Air France, lues le 11 décembre 2026. Les fiches N4 sont des conseils de méthode d'AF Pro.

insert into public.contenus (slug, rubrique, ordre, titre, resume, niveau_fiabilite, aptitude_id, sources, corps) values

('selection-cadets-conditions', 'psy0', 1,
 'Conditions et calendrier de la sélection Cadets',
 'Qui peut candidater, quand, et les règles d''ajournement publiées par Air France.',
 'N1', null,
 '[{"nom":"Air France, Pilote de ligne (filière Cadet)","url":"https://corporate.airfrance.com/fr/pilote-de-ligne","consulte_le":"2026-12-11"},{"nom":"Air France, campagne Cadets 2026 (15 juin 2026)","url":"https://corporate.airfrance.com/fr/actualites/devenez-pilote-la-campagne-de-recrutement-du-programme-cadets-air-france-est-ouverte","consulte_le":"2026-12-11"}]',
$c$Tout ce qui suit est repris des pages d'Air France citées en bas de fiche, pour l'offre Cadets 2026. Les règles peuvent changer à chaque campagne : vérifie toujours la page officielle.

## Conditions pour candidater
- Nationalité d'un pays de l'Espace économique européen ou suisse, et parler couramment français.
- Casier judiciaire vierge.
- Ne pas avoir été éliminé d'une formation pilote Air France ou Transavia, et respecter les règles d'ajournement.
- Une de ces voies : bac + ATPL théorique en cours de validité ; ou une première année de classe préparatoire validée (sauf Lettres A/L) ; ou un bac+2 scientifique ou au moins 120 crédits ECTS ; ou un Master 1 validé, ou être en Master 2.
- Certificat médical de classe 2 en cours de validité, déposé au plus tard le 31 août 2026. La classe 1 est exigée avant l'entrée en école.
- Ne pas être titulaire d'une licence CPL(A) à la clôture des inscriptions (sauf cas d'ajournement d'un an, voir plus bas).
- Frais d'inscription de 200 €, sauf pour les boursiers sur critères sociaux.

**Anglais :** depuis l'offre 2026, le TOEIC n'est plus exigé. Une épreuve d'anglais renforcé, intégrée à la PSY0, évalue la compréhension orale (listening), la compréhension écrite (reading) et l'expression orale (speaking).

**Âge :** il n'y a pas de limite. Air France indique toutefois que la réussite aux tests de PSY0 et PSY1 est moins probable pour les candidats les plus âgés, et que les difficultés en formation augmentent nettement après 35 ans.

## Calendrier de l'offre 2026
1. Candidatures du 15 juin au 31 juillet 2026, uniquement par l'espace candidat d'Air France.
2. PSY0 en ligne, le premier week-end de septembre.
3. PSY1 sur une journée, pendant les vacances de la Toussaint.
4. PSY2 à Roissy-CDG, en début d'année suivante.
5. Commission de recrutement : réussite ou ajournement.

## Règles d'ajournement et d'élimination (filière Cadet)
- 3 échecs en PSY0 : élimination définitive de la filière Cadet (la filière Pilote professionnel reste possible).
- 2 échecs en PSY1 : élimination définitive de la filière Cadet (même remarque).
- Après un ajournement en PSY2, la commission fixe un délai : 1 an (on ne repasse que la PSY2 à l'offre suivante) ou 2 ans (on repasse tout : PSY0, PSY1, PSY2).
- Un compte rendu écrit n'est transmis qu'au premier ajournement en PSY2.

## Après la réussite
La formation dure de 2 ans à 2 ans et demi dans une école partenaire choisie par Air France : 9 mois de théorie ATPL, puis 15 à 21 mois de vol et de simulateur, pour environ 150 heures de vol et 80 heures de simulateur. Air France prévoit un contrat de professionnalisation et indique un taux d'échec en formation de l'ordre de 5 %. L'affectation, Air France ou Transavia, se fait selon les besoins.

> Ce récapitulatif ne remplace pas la page officielle : en cas de doute, c'est elle qui fait foi.$c$),

('psy0-deroule', 'psy0', 2,
 'PSY0 : ce qu''Air France en dit',
 'Format en ligne, durée, contenu annoncé et matériel nécessaire.',
 'N1', null,
 '[{"nom":"Air France, Pilote de ligne (filière Cadet, FAQ)","url":"https://corporate.airfrance.com/fr/pilote-de-ligne","consulte_le":"2026-12-11"}]',
$c$## Ce qui est officiel
- La PSY0 est une **présélection en ligne**, à distance, le premier week-end de septembre.
- Tu la passes quand tu veux sur une période de **36 heures** fixée à l'avance (heure de Paris). Elle dure **environ 3 heures**.
- Elle comprend un test d'**anglais renforcé**, un test de **culture générale aéronautique** et plusieurs tests de **logique et psychotechniques**.
- Elle sert à **classer** les candidats retenus pour la PSY1.
- Quelques jours ou semaines avant, le prestataire d'Air France te contacte par e-mail pour installer un **logiciel sécurisé** (Mac ou Windows). Ton ordinateur doit avoir une **webcam**.
- En cas de coupure internet, tes résultats sont sauvegardés et tu reprends là où le test s'est arrêté.

## Ce qui n'est pas publié
Air France ne publie ni la liste exacte des épreuves, ni leur durée une à une, ni le barème. Les noms d'épreuves que tu vois sur Pilotest sont ceux de Pilotest : AF Pro les relie aux familles de tests d'Air France, mais ce classement est une interprétation (N4), pas une information officielle.

## Pour t'y préparer dans AF Pro
- Les fiches de méthode par aptitude, dans cette rubrique.
- [Anglais](/anglais) et [Culture aéronautique](/cours/culture) pour les deux tests annoncés.
- [Ton programme de la semaine](/programme), construit à partir de tes résultats Pilotest.$c$),

('psy0-s-organiser', 'psy0', 3,
 'PSY0 : s''organiser pour le jour J',
 'Matériel, choix du créneau, gestion des 3 heures.',
 'N4', null, '[]',
$c$Cette fiche rassemble des conseils de méthode d'AF Pro. Ce ne sont pas des consignes d'Air France : les consignes officielles sont celles que t'envoie le prestataire.

## Dès que tu reçois l'e-mail du prestataire
- Installe le logiciel sécurisé tout de suite, pas la veille. Si quelque chose bloque, tu as le temps de demander de l'aide.
- Fais le test technique proposé, s'il y en a un, sur l'ordinateur et la connexion que tu utiliseras vraiment.
- Vérifie la webcam, le micro et la lumière de la pièce.

## Choisir ton créneau dans les 36 heures
- Choisis un moment où tu es habituellement en forme : si tu t'entraînes sur Pilotest le matin, passe la PSY0 le matin.
- Garde une marge : ne commence pas à la dernière heure de la fenêtre.
- Prévois 3 heures sans interruption, plus une demi-heure avant pour t'installer.

## La veille et le jour même
1. Pas de nouvelle méthode la veille : une séance courte de ce que tu connais suffit.
2. Dors normalement, mange avant de commencer, garde de l'eau à portée de main.
3. Coupe les notifications, ferme les autres applis, préviens ton entourage.
4. Pendant le test, une épreuve ratée ne dit rien des suivantes : passe à la suite.

## Tenir 3 heures
L'endurance se travaille : dans les dernières semaines, fais de temps en temps une séance Pilotest plus longue que d'habitude, avec plusieurs épreuves à la suite. Le reste du temps, des séances courtes et régulières restent plus efficaces.

> Ton [programme de la semaine](/programme) propose des séances de 10 à 25 minutes. Aucune n'est obligatoire.$c$),

('methode-vision-spatiale', 'psy0', 10,
 'Méthode : vision spatiale',
 'Ce que l''aptitude recouvre et comment s''entraîner sur Pilotest.',
 'N4', 'vision-spatiale', '[]',
$c$Conseils de méthode d'AF Pro. Air France ne publie pas le détail de ses épreuves : cette fiche décrit l'aptitude en général, sans reproduire aucun exercice.

## Ce que l'aptitude recouvre
Se représenter un objet en trois dimensions, le faire tourner mentalement, reconnaître une même forme vue sous un autre angle ou dépliée.

## Comment s'entraîner
- Travaille les épreuves de vision spatiale de Pilotest par petites séances, plusieurs fois par semaine.
- Commence lentement en visant la justesse, puis accélère quand tes réponses deviennent sûres.
- Après chaque tentative, regarde les erreurs : est-ce une rotation mal suivie, un détail oublié, une réponse trop rapide ?
- Choisis un repère sur la forme (un coin, une face particulière) et suis-le pendant la rotation, plutôt que de regarder l'objet entier.

## Erreurs fréquentes
- Répondre à l'impression générale au lieu de vérifier un détail qui distingue les propositions.
- Confondre une rotation et un reflet en miroir.
- Rester bloqué sur une question : mieux vaut avancer et garder du temps pour les suivantes.$c$),

('methode-memoire-travail', 'psy0', 11,
 'Méthode : mémoire de travail',
 'Garder des informations en tête tout en les utilisant.',
 'N4', 'memoire-travail', '[]',
$c$Conseils de méthode d'AF Pro. Air France ne publie pas le détail de ses épreuves : cette fiche décrit l'aptitude en général, sans reproduire aucun exercice.

## Ce que l'aptitude recouvre
Retenir quelques informations pendant un court moment tout en les mettant à jour, par exemple comparer ce que tu vois maintenant avec ce que tu as vu un peu avant.

## Comment s'entraîner
- Les épreuves de mémoire de travail fatiguent vite : préfère des séances courtes et fréquentes à une longue séance.
- Trouve une façon de retenir qui te convient (répéter à voix intérieure, regrouper par deux) et garde-la d'une séance à l'autre.
- Après une erreur, reprends tout de suite le rythme : ruminer l'erreur fait souvent perdre la suite.
- Note ton état de forme : ces épreuves sont très sensibles au manque de sommeil.

## Erreurs fréquentes
- Accélérer quand ça va bien, puis décrocher d'un coup.
- Vouloir tout retenir au lieu de ne garder que ce qui sert à la réponse suivante.$c$),

('methode-attention-vitesse', 'psy0', 12,
 'Méthode : attention et vitesse',
 'Rester précis et rapide sur des tâches répétitives.',
 'N4', 'attention', '[]',
$c$Conseils de méthode d'AF Pro. Air France ne publie pas le détail de ses épreuves : cette fiche décrit l'aptitude en général, sans reproduire aucun exercice.

## Ce que l'aptitude recouvre
Traiter rapidement une suite d'informations simples, sans se laisser distraire, et en gardant peu d'erreurs du début à la fin.

## Comment s'entraîner
- Trouve ton rythme : le bon réglage est souvent un peu en dessous de ta vitesse maximale, là où les erreurs restent rares.
- Regarde l'évolution de tes Stanines sur plusieurs tentatives plutôt que la dernière note.
- Entraîne-toi aussi quand tu es un peu fatigué : le jour J, tu ne seras pas toujours au mieux.

## Erreurs fréquentes
- Corriger mentalement une erreur passée au lieu de regarder la question présente.
- Ralentir fortement en fin d'épreuve par peur de se tromper.$c$),

('methode-raisonnement-numerique', 'psy0', 13,
 'Méthode : raisonnement numérique',
 'Calcul mental et logique sur des nombres.',
 'N4', 'raisonnement-numerique', '[]',
$c$Conseils de méthode d'AF Pro. Air France ne publie pas le détail de ses épreuves : cette fiche décrit l'aptitude en général, sans reproduire aucun exercice.

## Ce que l'aptitude recouvre
Calculer de tête avec justesse et rapidité, et repérer des relations entre des nombres.

## Comment s'entraîner
- Revois les bases qui font gagner du temps : tables de multiplication, carrés usuels, pourcentages simples, fractions courantes.
- En dehors de Pilotest, fais du calcul mental dans la vie de tous les jours (courses, horaires, distances).
- Ordre de grandeur d'abord : une estimation rapide élimine souvent les réponses impossibles.

## Erreurs fréquentes
- Poser le calcul complet alors qu'une estimation suffisait.
- Erreurs de signe ou de retenue quand on va trop vite : vérifie la cohérence du résultat.$c$),

('methode-aptitude-verbale', 'psy0', 14,
 'Méthode : aptitude verbale',
 'Vocabulaire, logique des mots et lecture rapide.',
 'N4', 'verbal', '[]',
$c$Conseils de méthode d'AF Pro. Air France ne publie pas le détail de ses épreuves : cette fiche décrit l'aptitude en général, sans reproduire aucun exercice.

## Ce que l'aptitude recouvre
Comprendre vite un texte, saisir le sens précis des mots, repérer des liens logiques entre des mots ou des idées.

## Comment s'entraîner
- Lis régulièrement des textes variés, dont la presse aéronautique : cela travaille aussi la culture aéro.
- Quand un mot te fait hésiter, cherche sa définition exacte et ses synonymes.
- Sur les textes chronométrés, lis d'abord la question pour savoir quoi chercher.

## Erreurs fréquentes
- Répondre avec ce que tu sais du sujet au lieu de ce que dit le texte.
- Passer à côté d'une négation ou d'un mot comme « sauf », « toujours », « jamais ».$c$),

('methode-psychomotricite', 'psy0', 15,
 'Méthode : psychomotricité',
 'Coordination, suivi de trajectoire, gestion de plusieurs tâches.',
 'N4', 'psychomotricite', '[]',
$c$Conseils de méthode d'AF Pro. Air France annonce des tests psychomoteurs en PSY1 sans en publier le détail : cette fiche décrit l'aptitude en général, sans reproduire aucun exercice.

## Ce que l'aptitude recouvre
Coordonner ce que tu vois et ce que font tes mains, garder une trajectoire stable, et souvent mener plusieurs tâches à la fois.

## Comment s'entraîner
- La régularité compte plus que la durée : la coordination progresse avec des séances fréquentes.
- Corrige par petites touches : les gros mouvements font souvent dépasser la cible.
- Quand une tâche s'ajoute, garde un œil sur la première : c'est souvent là que les points se perdent.
- Entraîne-toi avec le matériel le plus proche possible de celui que tu utiliseras (souris, manette ou clavier, selon ce qu'indique Pilotest pour chaque épreuve).

## Erreurs fréquentes
- Se crisper sur la commande : des gestes souples donnent une trajectoire plus stable.
- Abandonner une tâche secondaire quand la tâche principale devient difficile.$c$),

('psy1-deroule', 'psy1', 1,
 'PSY1 : ce qu''Air France en dit',
 'Une journée de tests psychotechniques et psychomoteurs.',
 'N1', null,
 '[{"nom":"Air France, Pilote de ligne (filière Cadet)","url":"https://corporate.airfrance.com/fr/pilote-de-ligne","consulte_le":"2026-12-11"}]',
$c$## Ce qui est officiel
- Les candidats qui ont réussi la PSY0 sont convoqués à la **PSY1**.
- Elle comprend **différents tests psychotechniques et psychomoteurs**.
- Elle se tient **sur une journée, pendant les vacances de la Toussaint**.
- Ceux qui réussissent sont convoqués en PSY2 en début d'année suivante.
- **2 échecs en PSY1** entraînent l'élimination définitive de la filière Cadet (la filière Pilote professionnel reste possible).

## Ce qui n'est pas publié
Air France ne publie pas la liste des épreuves de la PSY1, ni leur ordre, ni leur durée. Ce que tu peux lire ailleurs vient de témoignages de candidats : ce n'est pas une information officielle, et le contenu peut changer d'une année à l'autre.

## Pour t'y préparer dans AF Pro
- Les fiches de méthode par aptitude, dans la rubrique [PSY0](/cours/psy0) : elles valent aussi pour la PSY1.
- La fiche [PSY1 : tenir une journée d'épreuves](/cours/fiche/psy1-journee).$c$),

('psy1-journee', 'psy1', 2,
 'PSY1 : tenir une journée d''épreuves',
 'Logistique, énergie et concentration sur une journée entière.',
 'N4', null, '[]',
$c$Conseils de méthode d'AF Pro, à compléter par la convocation officielle que tu recevras.

## Avant
- Lis ta convocation dès sa réception : lieu, horaire, pièces à apporter.
- Prévois le trajet avec une marge, et la nuit sur place si tu viens de loin.
- Dans les semaines qui précèdent, garde des séances régulières sur Pilotest, en insistant sur la psychomotricité et tes aptitudes les plus basses.

## Pendant
- Mange et bois aux pauses, même sans faim : la fin de journée compte autant que le début.
- Écoute les consignes jusqu'au bout avant chaque épreuve.
- Une épreuve difficile ne dit rien de la suivante : repars de zéro à chaque fois.

## Après
Note à froid ce qui t'a paru facile ou difficile, pour ta propre préparation. N'y note pas le contenu des épreuves : il n'est pas destiné à être diffusé.$c$),

('psy2-deroule', 'psy2', 1,
 'PSY2 : ce qu''Air France en dit',
 'Inventaires de personnalité, épreuve de groupe, entretien individuel.',
 'N1', null,
 '[{"nom":"Air France, Pilote de ligne (filière Cadet)","url":"https://corporate.airfrance.com/fr/pilote-de-ligne","consulte_le":"2026-12-11"}]',
$c$## Ce qui est officiel
- La PSY2 a lieu **à Roissy-CDG, au service sélection d'Air France**, en début d'année suivant la PSY1.
- Elle comprend **deux inventaires de personnalité**, **une épreuve de groupe** et **un entretien individuel**.
- Tu es invité à signer au préalable une **charte de confidentialité** sur le contenu et le déroulement des épreuves de groupe.
- Air France précise que les formations payantes d'épreuve de groupe « n'ont démontré aucune plus-value » lors de ses sélections.
- Une **commission de recrutement** étudie ensuite les dossiers et statue sur la réussite ou l'ajournement.
- Un **compte rendu écrit** n'est transmis qu'au premier ajournement en PSY2.

## Ce qu'AF Pro fait, et ne fait pas
AF Pro ne publie rien sur le contenu de l'épreuve de groupe, même rapporté par des candidats, et ne propose aucun entraînement à cette épreuve. Les fiches PSY2 portent sur ce qui dépend de toi : te connaître, préparer ton entretien, gérer ton stress.$c$),

('psy2-entretien', 'psy2', 2,
 'Préparer ton entretien individuel',
 'Parcours, motivation, connaissance du métier : préparer sans réciter.',
 'N4', null,
 '[{"nom":"Air France, Pilote de ligne (description du métier)","url":"https://corporate.airfrance.com/fr/pilote-de-ligne","consulte_le":"2026-12-11"}]',
$c$Conseils de méthode d'AF Pro. Air France ne publie pas les questions de l'entretien : les questions ci-dessous servent à réfléchir à ton parcours, ce ne sont pas des questions d'Air France.

## Ce que tu dois pouvoir raconter simplement
- Ton parcours : tes études, tes expériences, et pourquoi tu as fait chaque choix.
- Ta motivation pour le métier de pilote de ligne, avec des faits concrets (une rencontre, un vol, une expérience).
- Ce que tu sais du métier. La page d'Air France le décrit : pilotage, navigation, communications radio, surveillance technique de l'avion, travail en équipage avec un commandant de bord et au moins un officier pilote de ligne.
- Ce que tu sais de la formation Cadets et de ses contraintes : formation à temps complet, école et date imposées, affectation Air France ou Transavia selon les besoins.

## Questions pour réfléchir (pas des questions d'Air France)
1. Quelle expérience montre que tu sais travailler en équipe ? Qu'as-tu fait, toi, précisément ?
2. Raconte une erreur que tu as faite : comment l'as-tu repérée, qu'as-tu changé ensuite ?
3. Qu'est-ce qui te plaît le moins dans le métier, et comment le vis-tu ?
4. Que ferais-tu si tu n'étais pas retenu cette année ?

## Comment t'y prendre
- Pour chaque exemple : la situation, ce que tu as fait, le résultat, ce que tu en as retenu.
- Entraîne-toi à voix haute, avec un proche, sans apprendre de texte par cœur : un discours récité s'entend.
- Réponds à la question posée, puis arrête-toi. Dire « je ne sais pas » vaut mieux qu'inventer.

> Sois toi-même : l'objectif de l'entretien est de te connaître, pas d'entendre une réponse idéale.$c$),

('psy2-inventaires', 'psy2', 3,
 'Les inventaires de personnalité',
 'Ce que c''est, et pourquoi la sincérité est la meilleure stratégie.',
 'N4', null, '[]',
$c$Air France annonce deux inventaires de personnalité en PSY2, sans dire lesquels. Cette fiche explique ce qu'est un inventaire de personnalité en général : ce sont des conseils d'AF Pro, pas des informations d'Air France.

## Ce que c'est
Un inventaire de personnalité est un questionnaire : tu indiques à quel point des affirmations te décrivent. Il n'y a pas de bonne ou de mauvaise réponse, et ce n'est pas un test de connaissances.

## Pourquoi répondre sincèrement
- Ces questionnaires sont en général conçus pour repérer les réponses incohérentes ou trop flatteuses.
- Un profil « parfait » fabriqué de toutes pièces est souvent moins crédible qu'un profil sincère.
- Le questionnaire peut servir de base à l'entretien : il vaut mieux pouvoir parler de tes vraies réponses.

## Comment t'y préparer
- Il n'y a rien à apprendre. Mieux vaut réfléchir à tes points forts, à tes points à travailler et à des exemples concrets pour chacun.
- Le jour J, réponds sans trop réfléchir à chaque question : ta première réaction est souvent la plus juste.
- Arrive reposé : la fatigue rend les réponses moins nuancées.$c$),

('psy2-stress', 'psy2', 4,
 'Gérer ton stress avant et pendant la PSY2',
 'Préparer la logistique, dormir, se recentrer.',
 'N4', null, '[]',
$c$Conseils de méthode d'AF Pro. Si le stress devient difficile à vivre au quotidien, parles-en à un médecin ou à un service d'aide aux étudiants.

## Réduire l'incertitude
- Prépare tout ce qui peut l'être : trajet vers Roissy, horaires, tenue, pièces demandées dans la convocation.
- Arrive en avance, sans te presser.

## Avant d'entrer
- Respire lentement quelques fois, en expirant plus longtemps que tu n'inspires : cela aide beaucoup de gens à se calmer.
- Rappelle-toi ce que tu contrôles : tes réponses, ton attitude, ta préparation. Le reste ne dépend pas de toi.

## Pendant
- Si tu perds le fil, tu peux demander à reformuler la question ou prendre quelques secondes avant de répondre.
- Une réponse moyenne n'efface pas le reste de la journée.

> Air France reçoit de nombreux candidats et une partie d'entre eux est ajournée. Un ajournement n'est pas un jugement sur ta valeur, et les règles permettent souvent de se représenter.$c$)

on conflict (slug) do nothing;
