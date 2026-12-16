# Rappels d'entraînement par notification

MyCadet envoie au plus un rappel tous les trois jours, uniquement si le compte n'a eu ni séance cochée ni import Pilotest pendant trois jours. Dès qu'une activité reprend, le délai repart. Les messages tournent parmi douze formulations et l'utilisateur peut couper les rappels sur chaque appareil depuis son profil.

## Mise en service

1. Appliquer `supabase/migrations/0018_notifications_push.sql` au projet Supabase de production.
2. Générer une paire de clés VAPID avec `npx web-push generate-vapid-keys`. Garder la clé privée secrète et ne jamais la committer.
3. Dans les variables d'environnement Production de Vercel, renseigner :
   - `NEXT_PUBLIC_VAPID_PUBLIC_KEY` : la clé publique générée.
   - `VAPID_PRIVATE_KEY` : la clé privée générée.
   - `VAPID_SUBJECT` : une adresse de contact `mailto:` ou l'URL publique du site.
   - `CRON_SECRET` : un secret aléatoire que Vercel transmettra à la route planifiée.
   - `SUPABASE_SECRET_KEY` doit déjà être configurée pour les accès serveur privilégiés.
4. Redéployer pour enregistrer la tâche Vercel Cron quotidienne. Elle vérifie les comptes dus et envoie les rappels vers 18 h en hiver ou 19 h en été (heure de Paris).

Sur iPhone ou iPad, il faut ouvrir MyCadet dans Safari, choisir **Partager → Ajouter à l'écran d'accueil**, puis ouvrir l'icône créée avant d'activer les notifications dans Profil. Web Push sur iPhone/iPad est disponible pour les apps web ajoutées à l'écran d'accueil à partir d'iOS/iPadOS 16.4.

Les notifications ne contiennent ni score ni donnée personnelle sur l'écran verrouillé. Un clic ouvre les résultats Pilotest.
