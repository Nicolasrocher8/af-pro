# AF Pro - avancement

## Phase 1 : cadrage et directions artistiques - validée le 11 décembre 2026
Dossier : https://claude.ai/artifact/YJwqmgC8gybkWsaz7ZowPq · Planche : https://claude.ai/artifact/G5UaXZHLXez25jo5KyvvKB
Décisions : nom AF Pro gardé ; direction B « Carnet » + jauge Stanine de A ; code dans `~/Downloads/af-pro`, dépôt GitHub privé.

## Phase 2 : fondations techniques - validée par Nicolas le 11 décembre 2026

### Fait et testé
- Projet Next.js 16 / React 19 / TypeScript / Tailwind 4, en-têtes de sécurité, manifeste et icônes (installable sur l'écran d'accueil).
- **Lecteur Pilotest CSV** (`src/lib/pilotest/lecteur.ts`) : dates françaises à l'heure de Paris converties en UTC (hiver et été), texte d'origine conservé, lignes illisibles rejetées avec numéro et raison, lignes identiques gardées et signalées, JSON refusé avec explication (aucun export JSON réel examiné).
  Sur les deux exports réels : 270 puis 289 tentatives, 0 rejet ; au second import, 19 nouvelles et 270 déjà importées.
- **Base de données** (`supabase/migrations/0001_socle.sql`) : profils, administrateurs, journal des opérations sensibles, aptitudes et épreuves (classement N4 modifiable par l'admin), imports, tentatives (ligne d'origine gardée, impossibles à modifier, aucune écriture directe), échéances avec nature de la date, suppression du compte.
  Tests sur PostgreSQL en mémoire : chaque compte ne voit que ses données, personne ne se déclare admin, import cumulatif sans doublon, Stanine intacte, suppression complète du compte.
- **Comptes** : inscription avec e-mail de confirmation, connexion, mot de passe oublié et nouveau mot de passe, déconnexion, Google affiché seulement s'il est activé dans Supabase, pages protégées par `src/proxy.ts`.
- **Charte Carnet** clair et sombre (suit l'appareil ou le choix du profil), Newsreader + Inter + IBM Plex Mono, logo balise, jauge Stanine, notes de fiabilité.
- **Espaces** : Carnet, Résultats, Programme, Cours (PSY0, PSY1, PSY2, Culture aéro), Anglais : pages « À venir » qui disent la phase, sans fausse donnée.
  **Profil** fonctionnel : prénom, situation, apparence, téléchargement de toutes les données (JSON), suppression du compte.
  **Administration** réservée aux admins : référentiel des épreuves et journal.
- 33 tests automatiques, vérification des types, lint et construction : tout passe.

### Branchement Supabase (11 décembre 2026)
- Projet `af-pro` créé par Nicolas dans une organisation Supabase à part (« AF Pro », offre Free, quotas séparés de NOVA), région UE ; scripts `0001_socle.sql` et `0002_droits.sql` exécutés ; adresses de connexion réglées sur `http://localhost:3100`.
- **Vérifié sur l'aperçu** : inscription, e-mail de confirmation reçu, connexion de Nicolas, accès au carnet, page protégée renvoyée vers la connexion, affichage iPhone clair et sombre.
- Profil enregistré (prénom, situation, apparence) : « Bonjour Nicolas » s'affiche sur le carnet.
- Correction : les projets Supabase récents n'accordent plus les tables d'office ; `0002_droits.sql` accorde le strict nécessaire (visiteur non connecté : rien ; profil : seulement prénom, situation, apparence). Le banc de test imite désormais ce comportement strict.
- Administration : compte de Nicolas déclaré administrateur ; tableau des 19 épreuves affiché, noms identiques à ceux des exports réels (vérifié). Les accents avaient été abîmés par un copier-coller (presse-papiers non UTF-8) : référentiel effacé et recréé, propre.
- Export des données (JSON) : téléchargé par Nicolas.
- Mot de passe oublié : parcours complet réussi dans Safari (demande, lien, nouveau mot de passe, retour au carnet) ; lien périmé → message « lien invalide » ; lien ouvert dans un autre navigateur → message d'explication.
- Suppression du compte : compte d'essai (créé dans Supabase, confirmé sans e-mail) connecté, profil rempli puis supprimé avec « SUPPRIMER » ; il disparaît de Supabase et le journal de l'administration affiche « suppression_compte », sans l'adresse.
- Ajout : bouton « Se déconnecter » dans le profil (il manquait sur iPhone, la colonne de gauche n'existant qu'en format ordinateur).
- Lien d'e-mail ouvert dans un autre navigateur (Mail › Safari) : l'adresse est quand même confirmée et l'appli le dit ; pour un nouveau mot de passe, elle explique de refaire la demande dans le bon navigateur.

### Mise en ligne (11 décembre 2026)
- Vercel, offre Hobby gratuite (équipe « AF Pro », accès GitHub limité au dépôt af-pro), serveur à Paris (`vercel.json`, cdg1). Adresse : https://af-pro-three.vercel.app
- Clés Supabase saisies par Nicolas dans Vercel ; l'adresse du site pour les e-mails est déduite de Vercel. Supabase : Site URL = l'adresse Vercel, Redirect URLs = Vercel + localhost:3100.
- Vérifié : renvoi vers la connexion, API refusée sans session (401), en-têtes de sécurité, manifeste et icônes ; Nicolas connecté depuis son iPhone et appli ajoutée à l'écran d'accueil.
- ⚠️ L'offre Hobby de Vercel est réservée aux projets non commerciaux : passer en Pro (20 $/mois) avant d'encaisser quoi que ce soit (phase 5), avec l'accord de Nicolas.

### Limite connue
- Appli installée sur l'écran d'accueil de l'iPhone : un lien d'e-mail s'ouvre dans Safari, qui ne partage pas la session de l'appli. La confirmation d'adresse marche quand même ; le mot de passe oublié demande de refaire la demande dans Safari. Correction définitive : les modèles d'e-mails de `supabase/emails/` (liens « token_hash »), qui exigent un service d'e-mails à soi.

### Reste avant validation de la phase 2
Rien : phase validée.

### À décider avant d'ouvrir à d'autres personnes
- Service d'e-mails (« custom SMTP ») + nom de domaine : sans lui, Supabase n'envoie qu'aux membres du projet et ses modèles restent en anglais. Modèles français prêts dans `supabase/emails/`.

## Phase 3 : fonctionnalités principales - en cours (plan validé le 11 décembre 2026)
Étapes : 3a import · 3b statistiques à trois niveaux · 3c indice de préparation · 3d analyse après import (IA : accord de dépense requis) · 3e programme et compte à rebours.

### 3a Import dans l'appli - fait et vérifié le 11 décembre 2026
- Page Résultats : choix du fichier, compte rendu avant d'enregistrer (lues, nouvelles, déjà importées, rejetées avec raison, lignes identiques signalées, épreuves non classées), confirmation, historique des imports.
- Le fichier est relu sur le serveur à chaque étape ; la base refait le classement par occurrence.
- Correction : Supabase refuse tout UPDATE/DELETE sans WHERE (« safeupdate ») ; fonction d'import réécrite sans table temporaire (`0003_import_sans_table_temporaire.sql`, exécuté par Nicolas) et test qui relit les scripts pour l'empêcher.
- Vérifié avec le vrai export : 289 lues, 289 nouvelles ; second passage du même fichier : 0 nouvelle, 289 déjà importées.

### 3b Statistiques à trois niveaux - fait le 11 décembre 2026
- Calculs séparés de l'affichage (`src/lib/stats/calculs.ts`), testés sur l'export réel et recoupés avec un calcul indépendant (ex. Objets 3D : 76 tentatives, meilleure 9, médiane des 5 dernières 7, en hausse de 1).
- Règles : Stanines lues telles quelles ; une épreuve n'est « mesurée » qu'à partir de 5 tentatives ; tendance = médiane des 5 dernières contre les 5 précédentes, signalée à partir de 1 point d'écart.
- Résultats : tuiles globales (tentatives, épreuves mesurées, semaines actives sur 8, dernière tentative), niveau par aptitude (moyenne des médianes, mention N4), liste des épreuves ; page par épreuve avec courbe (survol, clavier) et tableau de toutes les tentatives.
- Vérifié dans l'aperçu au format iPhone sur les 289 tentatives réelles.

### 3c Indice de préparation - fait le 11 décembre 2026
- `src/lib/stats/indice.ts` : Niveau Pilotest 50 % (médiane des 5 dernières Stanines des épreuves mesurées, 1 → 0, 9 → 100, moyenne), Couverture 15 % (aptitudes travaillées au moins 3 fois sur 60 jours), Régularité 15 % (semaines actives sur 8), Anglais 10 % et Culture aéro 10 % non mesurés jusqu'à la phase 4 ; composantes non mesurées exclues, poids ramenés sur la part mesurée.
- Carnet : indice, part de la méthode mesurée, détail de chaque composante avec ses chiffres, mention « pas une probabilité de réussite ».
- Sur les données de Nicolas au 11 décembre : 59/100 sur 80 % de la méthode (Pilotest 41, couverture 88, régularité 88), vérifié à la main.

### 3d Analyse des résultats - fait le 11 décembre 2026, sans IA
- Décision de Nicolas le 11 décembre 2026 : rester gratuit. Aucune IA payante (l'API Claude, comme l'API Grok, se paie d'avance ; pas de compte Console alimenté, rien n'a été payé).
- `src/lib/analyse/redaction.ts` : l'appli rédige elle-même un bilan et 3 priorités au plus à partir du résumé chiffré (`resume.ts`) ; testé sur l'export réel, chaque nombre cité passe le contrôle (`controle.ts`). Rien n'est envoyé à l'extérieur ; page Confidentialité à jour.
- L'analyse par Claude Haiku 5.5 reste construite et testée (client simulé) mais éteinte : elle ne s'active que si `ANTHROPIC_API_KEY` est renseignée (Vercel et `.env.local`). Avant de l'allumer : accord de Nicolas sur la dépense, plafond réglé dans la Console, et rétablir dans Confidentialité la mention de l'envoi du résumé à Anthropic.
- Table `analyses` (0004, exécutée dans Supabase le 11 décembre 2026) : prête pour l'analyse IA, vide pour l'instant ; incluse dans l'export RGPD.

### 3e Échéances, compte à rebours, programme - fait le 11 décembre 2026
- Échéances saisies par le candidat (aucune date de sélection pré-remplie), nature toujours affichée ; une date « officielle » exige une source en https (contrôle dans l'appli et dans la base, 0005).
- Carnet : prochaine échéance avec compte à rebours (j, h, min, s) et sa nature, séance du jour, indice. Jamais de compte à rebours sur la page de connexion.
- Programme : 1 à 7 séances de 10 à 25 min par semaine (réglables), construites à partir des résultats (épreuves les plus basses ou en baisse en tête, aptitudes jamais travaillées proposées, deux séances jamais identiques) ; case « Faite » ; une séance sautée est reproposée à partir d'aujourd'hui, et devient « facultative » s'il ne reste plus de jour : rien n'est reporté, rien n'est verrouillé. Chaque séance renvoie à Pilotest.
- Table `seances_faites` et disponibilités dans `profiles` (0005, exécutée par Nicolas le 11 décembre 2026) ; dans l'export RGPD.
- Vérifié dans l'aperçu au format iPhone : cocher/décocher, redistribution, ajout et suppression d'une échéance, compte à rebours qui défile.

**Phase 3 validée par Nicolas le 11 décembre 2026.** Prochaine étape : proposer le plan de la phase 4 (cours PSY0/PSY1/PSY2 sans contenu de l'épreuve de groupe, anglais, culture aéronautique) et attendre son accord.

## Phase 4 : modules pédagogiques - validée par Nicolas le 11 décembre 2026
Plan : 4a socle des contenus · 4b cours PSY0, PSY1, PSY2 · 4c culture aéronautique et quiz · 4d anglais gratuit (conversation IA éteinte : dépense à valider). Coût : 0 €.

### 4a Socle des contenus - fait le 11 décembre 2026
- Table `contenus` (0006) : rubrique, niveau N1 à N4, sources (nom, https, date de consultation), dates de publication et de vérification, brouillon/publiée. N1 à N3 sans source refusé par la base. Toute modification inscrite au journal.
- Texte des fiches en syntaxe légère (titres, puces, encadrés, gras, liens https ou internes), affiché sans aucun HTML.
- Administration → Contenus : créer, modifier, publier ; signalements à traiter. Bouton « Signaler une erreur » sur chaque fiche (20 par jour au plus), inclus dans l'export RGPD.

### 4b Cours PSY0, PSY1, PSY2 - rédigés le 11 décembre 2026, en brouillon (0007)
- 15 fiches : 5 N1 tirées des pages Air France (Pilote de ligne, campagne 2026 du 15 juin 2026, relues le 11 décembre 2026), 10 N4 de méthode (organisation PSY0, 6 aptitudes, journée PSY1, entretien, inventaires, stress).
- Rien sur le contenu de l'épreuve de groupe ; questions d'entretien présentées comme questions de réflexion, pas d'Air France.
- Relues et publiées par Nicolas le 11 décembre 2026.
- Les forums (Aeronet) n'ont pas été utilisés.

### 4c Culture aéronautique et quiz - fait le 11 décembre 2026 (0008)
- 7 fiches N1 en brouillon : quatre forces (NASA), atmosphère standard, calage altimétrique, alphabet OACI (SKYbrary), OACI/AESA/BEA (sites officiels), débuts de l'aviation (Smithsonian, Air France), histoire d'Air France (pages d'histoire Air France). Sources lues le 11 décembre 2026 (plusieurs via le navigateur intégré, cookies refusés).
- 39 questions rattachées aux fiches ; posées seulement si la fiche est publiée. La bonne réponse reste en base : la fonction `repondre_quiz` corrige (300 réponses par jour au plus).
- Indice : composante « Culture aéronautique » = taux de réussite des 60 derniers jours, à partir de 10 réponses.
- Moins que prévu (environ 10 fiches et 60 questions annoncées) : seulement ce qui a pu être vérifié.
- Relues et publiées par Nicolas le 11 décembre 2026 ; quiz essayé sur iPhone : ça marche.

### 4d Anglais gratuit - fait le 11 décembre 2026 (0009)
- Test de niveau : 24 questions (grammaire, vocabulaire), 6 par niveau de A2 à C1, corrigées côté serveur ; niveau estimé par paliers (4 sur 6). Estimation N4, pas une certification ; ne mesure ni l'écoute ni l'oral.
- Objectif choisi par le candidat (B1, B2 ou C1 ; B2 par défaut) : Air France ne publie pas de niveau attendu.
- Vocabulaire : 48 mots aéronautiques, révisions espacées (6 boîtes : 1, 2, 4, 8, 16, 32 jours), 10 nouveaux mots par jour au plus.
- Écoute : 4 textes fictifs lus par la voix anglaise de l'appareil (gratuite), 3 questions chacun.
- Oral : 6 mises en situation d'entretien, réponse modèle, auto-évaluation ; dictée du clavier possible ; rien n'est enregistré.
- Indice : composante « Anglais » = dernier niveau estimé rapporté à l'objectif (plafonnée à 100).
- Conversation avec une IA : éteinte (payante, accord de Nicolas nécessaire).
- Export RGPD et page Confidentialité à jour.
- Essayé sur iPhone par Nicolas : ça marche.

**Phase 4 validée par Nicolas le 11 décembre 2026.** Prochaine étape : proposer le plan de la phase 5 (commercialisation) et attendre son accord.

## Phase 5 : commercialisation - validée par Nicolas le 11 décembre 2026
Principe : tout en mode test Stripe (0 €). Les vrais paiements ne s'allument qu'en phase 6, avec l'accord de Nicolas pour chaque dépense.

### 5a Gratuit et Premium - fait le 11 décembre 2026 (0010)
- Gratuit : import, résultats, indice, analyse, programme, échéances, fiches N1 des épreuves, test d'anglais, 2 fiches de culture (quatre forces, alphabet OACI) et leur quiz.
- Premium : fiches N4 (méthode, entretien, stress), toute la culture et le quiz complet, vocabulaire, écoute et oral d'anglais.
- Contrôlé par la base : le texte d'une fiche (`corps`) n'est plus lisible directement ; `texte_fiche()` le sert aux ayants droit. Quiz et révisions d'anglais filtrés par RLS. Les administrateurs voient tout (relecture).
- Table `abonnements` écrite seulement par le serveur (fonction `enregistrer_abonnement_stripe`, clé secrète Supabase) ; `est_premium()` : essai, actif ou paiement en relance, ou Premium offert.
- Administration › Premium : offrir Premium à un testeur jusqu'à une date (un an au plus), journalisé.

### 5b Paiement Stripe (mode test) - fait et essayé le 11 décembre 2026
- Bibliothèque `stripe` 23.3. Prix lus chez Stripe par clé de recherche (`af-pro-mensuel`, `af-pro-annuel`) ; `npm run stripe:prix` les crée (refuse une clé live). Proposé : 9,99 €/mois, 79 €/an.
- Page de paiement Stripe (Checkout), 7 jours d'essai pour un premier abonnement, case de consentement obligatoire.
- Webhook `/api/stripe/webhook` (signature vérifiée, abonnement relu chez Stripe) et page `/abonnement/merci` qui enregistre aussitôt.
- Profil : état de l'abonnement en clair, bouton « Gérer mon abonnement » (portail Stripe : résilier, carte, factures). Suppression du compte : résilie d'abord chez Stripe.
- Fait par Nicolas : compte Stripe (environnement de test, gestion « produits individuels », pas Managed Payments à +3,5 %), clés dans `.env.local` et Vercel (`STRIPE_SECRET_KEY`, `STRIPE_WEBHOOK_SECRET`, `SUPABASE_SECRET_KEY`), webhook « AF Pro abonnements » (6 événements, charge utile instantanée, API 2026-11-18.endive), portail client enregistré. Prix créés par `npm run stripe:prix`.
- Essayé sur iPhone avec la carte de test 4242 : paiement, page Merci, état dans le profil, résiliation par le portail : ça marche.
- À savoir : la clé secrète Supabase n'a aucun droit sur les tables (Supabase n'en donne aucun d'office) ; elle n'appelle que les deux fonctions prévues pour Stripe.
- Phase 6 : Managed Payments (Stripe vendeur officiel, gère la TVA, +3,5 %) à comparer au coût d'un comptable.

### 5c Pages juridiques - brouillons
- Mentions légales et conditions de vente avec bandeau « en attente de relecture juridique » ; éléments entre crochets à compléter (éditeur, SIRET, adresse, TVA, rétractation, médiateur). Confidentialité et conditions d'utilisation mises à jour.

### 5d Pages publiques
- `/decouvrir` (présentation, FAQ ; un visiteur non connecté y arrive), `/tarifs` (prix lus chez Stripe).

**Phase 5 validée par Nicolas le 11 décembre 2026.** Prochaine étape : proposer le plan de la phase 6 (tests et lancement) et attendre son accord.

## Phase 6 : tests et lancement (plan validé par Nicolas le 11 décembre 2026)
Ordre : 6a vérifications (0 €) · 6b nom de domaine et e-mails · 6c bêta fermée (Premium offert) · 6d démarches de Nicolas (statut, comptable, juriste, contact Pilotest) · 6e passage au payant (Vercel Pro 20 $/mois, Supabase Pro 25 $/mois conseillé, Stripe réel), chaque dépense avec son accord.

### 6a Vérifications - faites le 11 décembre 2026
- Sécurité : aucune clé dans le dépôt ; `.env.local` et `donnees-privees/` ignorés ; `npm audit` : 0 faille. Nouveaux tests de base : toutes les tables sous RLS, aucun droit pour les visiteurs, fonctions à privilèges avec `search_path` fixé et fermées aux visiteurs. En-tête HSTS ajouté.
- Pages « Page introuvable » et « Un problème est survenu » aux couleurs d'AF Pro (au lieu des pages anglaises par défaut).
- Ménage : composant « À venir » supprimé. Administration : le classement épreuve → aptitude se modifie désormais depuis la page (exigence du cahier des charges).
- Accessibilité : 8 pages principales sans bouton ni champ sans nom, sans image sans texte, un seul titre principal chacune.
- Parcours complet d'un candidat gratuit essayé par Nicolas sur iPhone (compte de test) : inscription, e-mail reçu, confirmation, fiches et anglais Premium fermés, tarifs : tout marche.
- Non fait : politique de sécurité du contenu (CSP), délicate avec Next.js ; à envisager après le lancement.

### 6b E-mails (option gratuite pour la bêta) - faite le 11 décembre 2026
- Choix de Nicolas : Gmail dédié plutôt qu'un domaine + Resend (environ 10 €/an), pour la bêta. Adresse `contact.afpro.com@gmail.com`, nom d'expéditeur « AF Pro » (nom du compte Google à garder « AF Pro », pas « AF Service Client », pour ne pas évoquer Air France).
- Supabase › Authentication › SMTP : smtp.gmail.com, port 465, mot de passe d'application Google (saisi par Nicolas, jamais dans le dépôt).
- Modèles français collés dans Supabase : `supabase/emails/confirmation.html` (« Confirme ton adresse AF Pro ») et `mot-de-passe.html` (« Ton nouveau mot de passe AF Pro »).
- Limites : environ 500 e-mails par jour, risque d'arriver en indésirables. Au lancement : nom de domaine + Resend, sans changer le code.

### 6c Bêta fermée - en cours (Nicolas)
- Message d'invitation rédigé le 11 décembre 2026 (version longue et courte). Nicolas invite 3 à 10 candidats, leur offre Premium depuis Administration › Premium, recueille les retours (« Signaler une erreur » et messages directs).
- Premiers retours de Nicolas (11 décembre 2026), traités :
  - Lenteur au toucher : écran de chargement immédiat (`(espace)/loading.tsx`), session vérifiée par signature (`getClaims`) une fois par requête au lieu d'un appel à Supabase Auth par composant (`getUtilisateurVerifie` garde l'appel complet pour l'export et le paiement), pages déjà vues gardées 30 s (`staleTimes`), `touch-action: manipulation`. Mesuré en production locale : réaction au toucher ~15 ms, page complète ~300 ms.
  - Messages d'avertissement retirés (indice, résultats, programme, anglais, test d'anglais, administration). Décision : l'indice n'est toujours présenté nulle part comme une probabilité ; la mention reste seulement dans les pages publiques (Découvrir, Tarifs, Conditions). Fiches : le niveau de fiabilité devient une pastille discrète (règle N1 à N4 du cahier des charges), sources datées en bas de fiche.
  - « Bonjour Prénom » écrit lettre par lettre à l'ouverture (une fois par ouverture, désactivé si « réduire les animations ») ; formule selon l'heure de Paris : Hey / Bonjour / Salut le matin, Bonjour / Salut la journée, Bonsoir / Salut le soir.
  - Jauge Stanine en couleurs par classe (1-3, 4-6, 7-9), palette vérifiée daltonisme en clair et sombre. Couleurs exactes de Pilotest pas reprises : Nicolas doit envoyer une capture pour les caler.
  - Logos de Nicolas (clair et sombre) en place : `public/logos/` dans l'appli, `public/icones/` (64, 180, 512) pour l'onglet et l'écran d'accueil. Profil › Logo : « Selon l'apparence », « Clair » ou « Sombre », gardé dans un cookie d'affichage (`afpro-logo`, sans donnée personnelle). L'icône de l'écran d'accueil suit ce choix au moment de l'ajout (sombre par défaut) ; Android (manifeste) garde le sombre. Images découpées dans la planche envoyée en chat (~580 px par logo) : demander des fichiers 1024 px pour plus de netteté.
  - À faire valider par le juriste (6d) : avion bleu marine à traînée bleu-blanc-rouge + nom « AF Pro » peut évoquer Air France (règle « aucune affiliation suggérée »).
- Culture aéronautique enrichie (11 décembre 2026, plan validé par Nicolas) : migration `0011_culture_suite.sql`, 3 fiches N1 en brouillon (instruments de pression, gratuite ; METAR/TAF et espaces aériens, Premium) et 23 questions : 10 fiches et 62 questions en tout. Sources SKYbrary (EUROCONTROL) lues le 11/12/2026. Instruments gyroscopiques non traités : le chapitre 8 du manuel FAA (PDF de 13 Mo) n'a pas été lu. Les fiches acceptent désormais les `codes` (affichés en police à chasse fixe).
  - 0011 exécutée dans Supabase par Nicolas, les 3 fiches publiées et le quiz essayé : ça marche.
- Vitrine (12 décembre 2026, plan validé par Nicolas) : `/decouvrir` refaite en vraie page de présentation (téléphone dessiné avec données d'exemple, 6 fonctions, 3 étapes, niveaux N1-N4, Gratuit/Premium, questions fréquentes) ; nouvelle page publique `/installer`, tutoriel pas à pas iPhone (Safari), Android (Chrome) et ordinateur (Chrome, Edge, Safari Mac), onglet choisi selon l'appareil, détection de l'appli déjà installée et des aperçus d'Instagram/TikTok. Lien depuis le Profil. Aucun faux avis ni chiffre. Pages encore cachées de Google (bêta) : à ouvrir au lancement pour `/decouvrir`, `/tarifs` et `/installer`.
- Vitrine refaite (16 décembre 2026, à la demande de Nicolas, inspirations : vidéo TikTok de lui et fady-app.com, rien de copié) :
  cinématique d'ouverture en 3D (Three.js, tout dessiné par le code) : cockpit de ligne modélisé avec écrans animés, traversée du pare-brise, nuages en volume puis mer de nuages à l'aube, une fois par visite, bouton « Passer l'intro », cockpit SVG de secours sans WebGL ;
  barre de navigation flottante ; démo « vidéo » dans le téléphone (5 chapitres, doigt qui touche, pause/lecture) ; tutoriel d'installation sur l'écran du téléphone ;
  « Comment ça marche » piloté par le défilement ; « Ce que tu peux faire » en 6 cartes animées ; niveaux N1-N4 cliquables ; prix mensuel/annuel ; garanties déplacées en bas (« Bon à savoir »).
  Vérifié : lint, types, construction, rendus PC et iPhone filmés. Tests automatiques non lancés (demande de Nicolas). Mis en ligne le 16 décembre 2026 (première version) ; la seconde version attend son feu vert.
- Troisième version (16 décembre 2026, demande de Nicolas) : ciel de matinée clair, cockpit éclairé avec instruments détaillés (écran de vol, navigation, moteurs, cadrans de secours à aiguilles, levier de train) ;
  nouvelle intro au lancement de l'espace connecté (ciel bleu, avion stylisé qui se décompose en « MyCadet », une fois par ouverture) ; page d'accueil allégée : « Comment ça marche » retiré (doublon de la démo), consignes de la démo et du tutoriel d'installation affichées en sous-titres dans le téléphone, textes raccourcis.
  Renommage en « MyCadet » (16 déc., validé par Nicolas) : tous les textes de l'interface, le nom de l'appli (manifest, titre des pages), les notifications, les modèles d'e-mail, le README et la doc.
  ⚠️ Restent à faire par Nicolas ou plus tard : recoller les modèles d'e-mail dans Supabase ; renommer le produit dans Stripe ; l'adresse af-pro-three.vercel.app et les noms de fichiers internes (icônes, clés) restent inchangés ; les icônes ne contiennent pas de nom.
  Base Supabase : migration `20261216145818_renommage_mycadet` appliquée le 16 déc. avec l'accord de Nicolas (14 fiches sur 25 renommées, rien supprimé, chaque modification au journal ; plus aucun « AF Pro » en base).
  Fluidité et finitions (16 déc., soir) : cinématique sans gel (nuages calculés dans un fil à part via `public/bruit-nuages.js`, page publique dans `src/proxy.ts` ; shaders compilés avant de lever le rideau ; écrans du cockpit redessinés à tour de rôle ; qualité des nuages ajustée par petits pas) ; éblouissement du soleil ; cockpit plus réaliste (panneaux grainés avec joints et vis, auvent en revêtement, FCU avec boutons, essuie-glaces, compas, poussière sur le pare-brise) ; sortie de l'intro en fondu avec entrée du titre mot par mot ; intro « MyCadet » de l'appli refaite (avion détaillé, nuages sans flou coûteux, reflet sur le nom) ; pages de connexion et d'inscription en carte sous un bandeau de ciel ; transition douce entre les onglets de l'espace connecté ; boutons qui s'enfoncent au toucher.
  Non vérifié : la fluidité réelle sur iPhone (testé seulement dans un navigateur sans carte graphique) et l'intro dans une vraie session connectée.
- Personnage et copilote (16 déc., demande de Nicolas) : en-tête du Carnet avec un personnage pilote dessiné (style avatar de dessin animé, uniforme générique sans logo ni couleurs de compagnie) qui suit l'avatar du profil (femme/homme, teint), cligne des yeux, fait coucou et dit la séance du jour dans une bulle (`src/components/personnage-pilote.tsx`, `carnet-hero.tsx`).
  Personnage redessiné le même soir à la demande de Nicolas (« trop IA ») : volumes et ombres en dégradés, yeux en amande avec iris et reflets, paupières, sourcils effilés, nez et sourire modelés, cheveux longs ondulés (femme) ou coupe courte (homme), cheveux plus sombres pour les teints foncés, casquette avec visière brillante et galon tressé, veste avec revers, cravate, insigne et galons de manche, vraie main qui fait coucou.
  Puis bug « Un problème est survenu » corrigé (fonction client appelée depuis le serveur, `src/lib/avatar/teint.ts`) et personnage passé en vraie 3D (Three.js, `src/components/pilote-3d/`) : modelé, éclairé, suit le doigt ou la souris, respire, cligne et fait coucou ; le dessin 2D reste affiché si la 3D n'est pas disponible. Vérifié sur la démo (6 variantes, iPhone et PC) ; Carnet connecté non vérifié faute de compte de test.
  Le soir même, à la demande de Nicolas (image de référence « personnages de ce design »), la 3D est retirée et le personnage est redessiné en avatar de dessin animé : contour fin, grosse tête, grands yeux maquillés, sourire avec les dents, ombres douces, corps entier en uniforme générique (`personnage-pilote.tsx`). Même dessin pour la pastille du copilote.
  Poses ajoutées (demande de Nicolas) : le pilote montre la bulle du doigt quand une séance attend aujourd'hui, lève le pouce avec un clin d'œil quand toutes les séances de la semaine sont faites, et fait coucou les autres jours (`pose` dans `personnage-pilote.tsx`, choisie dans `(espace)/page.tsx` et la démo).
  Tenues ajoutées (demande de Nicolas) : uniforme, tenue d'été (chemise à manches courtes, épaulettes), combinaison de vol, tenue décontractée (blouson en cuir, t-shirt, jean, baskets, sans casquette). On touche le pilote du Carnet pour changer de tenue ; le choix est gardé sur l'appareil (localStorage `mycadet-tenue`, `personnage-carnet.tsx`). Avec l'accord de Nicolas, la tenue est ensuite enregistrée dans le compte : colonne `profiles.avatar_pilote_tenue` (migration `20261216190954_tenue_avatar_pilote.sql`, appliquée sur Supabase le 16 déc., uniforme par défaut, valeurs contrôlées, droit de mise à jour limité à cette colonne, RLS inchangée) et action `(espace)/actions-tenue.ts`. La démo garde le choix sur l'appareil. Enregistrement réel non testé faute de compte de test.
  Puis, à la demande de Nicolas (« je veux juste les tenues de pilote, les uniformes »), combinaison de vol et tenue décontractée retirées : il reste l'uniforme et la tenue d'été. La contrainte en base accepte encore ces deux anciennes valeurs, sans effet : le site les affiche comme l'uniforme.
  Copilote toujours présent en bas à droite (espace connecté et démo) + section `/copilote` (entrée « Copilote » dans le menu ordinateur) : conversation gardée sur l'appareil seulement. Mode guide gratuit par défaut (`src/lib/copilote/guide.ts` : réponses écrites à la main sur l'appli, renvois vers les pages, rien sur les sélections hors fiches Cours).
  Mode IA prêt mais éteint (`src/app/api/copilote/route.ts`, Claude Haiku, consignes strictes, aucune donnée du profil envoyée) : il s'allume seulement si Nicolas pose ANTHROPIC_API_KEY sur Vercel puis redéploie. ⚠️ Avant de l'allumer : limite par utilisateur en base (aujourd'hui simple compteur en mémoire, 40 messages/jour par instance ; migration à valider), plafond de dépense, mention dans Confidentialité de l'envoi des questions à Anthropic.
  Vérifié : types, lint des fichiers touchés, construction, rendus PC et iPhone de la démo. Non vérifié : Carnet et page /copilote dans une vraie session connectée, mode IA (pas de clé).
- Améliorations de fonctions (2 janvier 2027, demande de Nicolas) :
  Accueil : la séance du jour se coche directement (« J'ai fait cette séance », « Annuler »), la prochaine séance proposée s'affiche avec son jour (`seance-accueil.tsx`, `bouton-seance.tsx`). Corrigé : l'accueil ignorait les séances déplacées dans le Programme ; une séance faite en faisait réapparaître une autre le jour même ; une séance déplacée puis manquée n'était plus reproposée.
  Cours : recherche dans tous les cours (sans accents ni majuscules), raccourci « À suivre » vers le prochain cours non terminé, pastille « Terminé » sur les cartes (suivi gardé sur l'appareil, comme avant).
  Guide d'import : vidéo passée de .mov (9 Mo, refusée par certains navigateurs) à .mp4 (environ 1 Mo), avec les scores, les dates et le nom du fichier floutés. ⚠️ L'ancien fichier `public/videos/tutoriel-import-pilotest.mov`, non flouté, n'est plus utilisé mais reste accessible aux comptes connectés : à retirer avec l'accord de Nicolas.
  Vérifié : types, construction, aperçu PC et iPhone avec des données d'exemple. Non vérifié : enregistrement réel dans un compte connecté ; `npm test` non lancé.
- Prochaine séance : traiter les retours de la bêta ; puis 6d (démarches de Nicolas) et 6e (passage au payant, chaque dépense avec son accord).

## Phases suivantes
6. Tests et lancement (statut pour vendre, relecture juridique, contact Pilotest, Vercel Pro, domaine, e-mails, Stripe en mode réel).
