# AF Pro - consignes pour chaque séance

@AGENTS.md

## Le projet
Plateforme web commerciale et indépendante (PWA) de préparation aux sélections Cadets Air France.
**AF Pro n'a aucun lien avec NOVA** (autre appli du même porteur, dans `~/Downloads/kit-nova`) : n'applique jamais les règles de NOVA ici.

## Avec qui tu travailles
Nicolas Rocher, porteur du projet, débutant en code. Parle-lui en français, tutoie-le, une action à la fois, dis-lui ce qu'il doit voir à l'écran.

## À lire au début de chaque séance
1. `AVANCEMENT.md` : où on en est.
2. Le dossier de la phase 1 (cahier des charges, validé le 11 décembre 2026) : https://claude.ai/artifact/YJwqmgC8gybkWsaz7ZowPq
3. La planche des directions artistiques : https://claude.ai/artifact/G5UaXZHLXez25jo5KyvvKB (retenue : B « Carnet » avec la jauge Stanine de A).

## Méthode
- 6 phases. Ne passe jamais à la phase suivante sans la validation explicite de Nicolas.
- Propose le plan d'une étape et attends son accord avant de construire.
- Teste ce que tu construis (`npm test`, `npm run build`, aperçu). Dis franchement ce qui n'est pas testé.
- Fin de séance : mets à jour `AVANCEMENT.md`, enregistre, envoie sur GitHub (dépôt privé).

## Règles non négociables (cahier des charges)
- Aucune information de sélection inventée ; un témoignage n'est jamais présenté comme officiel ; niveaux de fiabilité N1 à N4 avec source et date.
- Stanines jamais modifiées, tentatives jamais supprimées, doublons apparents jamais effacés automatiquement.
- Aucun exercice psychotechnique ou psychomoteur reproduit. Aucun accès automatisé à Pilotest, jamais son mot de passe.
- Aucun contenu de l'épreuve de groupe PSY2 (charte de confidentialité).
- L'indice de préparation n'est jamais présenté comme une probabilité de réussite.
- Aucun cours verrouillé de force, aucun calendrier rigide, aucune culpabilisation.
- Appli indépendante : aucun logo, élément graphique ou police d'Air France, aucune affiliation suggérée.
- Aucune donnée bancaire stockée dans AF Pro (Stripe s'en charge).
- Toute dépense (abonnement, compte Apple 99 $/an…) seulement avec l'accord explicite de Nicolas.

## Secrets et données personnelles
- Aucune clé ni mot de passe dans le code, le dépôt ou le chat. Nicolas les saisit lui-même (Supabase, hébergeur, `.env.local`).
- Les exports Pilotest réels vont dans `donnees-privees/` (ignoré par git) et ne sont jamais publiés.

## Technique
Next.js 16 (App Router, `src/proxy.ts`), React 19, TypeScript, Tailwind 4, Supabase (région UE, RLS partout),
Vitest + PGlite pour les tests de base de données (plus permissif que Supabase : Supabase n'accorde aucune table d'office et refuse tout UPDATE/DELETE sans WHERE ; donner à Nicolas les scripts SQL via `LANG=en_US.UTF-8 pbcopy`). Textes de l'interface dans `src/i18n/`. Mobile d'abord (iPhone), puis iPad et Mac.
