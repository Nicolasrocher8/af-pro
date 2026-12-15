# Activer le code familial

Le code est validé par une Server Action. Il n'est jamais inclus dans le JavaScript envoyé au navigateur. Après validation, une fonction Supabase réservée à `service_role` offre Premium au compte, sans créer d'abonnement Stripe.

## Mise en service

1. Dans Supabase → SQL Editor, exécuter `supabase/migrations/0012_code_promo_famille.sql`.
2. Générer un code aléatoire d'au moins 16 caractères, composé de lettres, chiffres et tirets (par exemple avec un gestionnaire de mots de passe).
3. Ajouter `CODE_PROMO_FAMILLE` avec cette valeur dans les variables d'environnement de Vercel, puis redéployer. Pour le développement local, mettre la même variable dans `.env.local`.
4. Transmettre le code uniquement aux membres de la famille. Ils créent leur compte, ouvrent Profil → Abonnement, saisissent le code et activent Premium.

Les personnes qui ont déjà un abonnement Stripe actif doivent le résilier et attendre la fin de la période payée avant d'utiliser le code, pour éviter tout prélèvement. Un accès familial ne démarre aucun paiement et reste offert jusqu'à suppression du compte.
