# Brancher Supabase (à faire une fois)

Tu fais toi-même chaque étape : aucune clé ne passe par le chat ni par le dépôt.

## 1. Créer le projet
1. Sur supabase.com, connecte-toi, puis **New project**.
2. Nom : `af-pro`. Région : **Europe (Paris ou Frankfurt)**. Choisis un mot de passe de base solide et garde-le dans ton gestionnaire de mots de passe.
3. Offre : **Free** pour développer. Le passage en Pro (25 $/mois) se décidera avant le lancement, avec ton accord.

## 2. Créer les tables
1. Menu **SQL Editor** › **New query**.
2. Copie tout le contenu de `supabase/migrations/0001_socle.sql`, colle, **Run**. Fais de même, dans une nouvelle requête, avec `0002_droits.sql`.
3. Tu dois voir « Success. No rows returned ». Dans **Table Editor**, tu vois `profiles`, `imports`, `tentatives`, `epreuves` (19 lignes), `aptitudes` (8 lignes), `echeances`, `journal`, `administrateurs`.

## 3. Régler la connexion
Menu **Authentication** › **URL Configuration** :
- **Site URL** : l'adresse du site en ligne (plus tard) ; pour l'instant `http://localhost:3100`.
- **Redirect URLs** : ajoute `http://localhost:3100/**` (et plus tard l'adresse en ligne suivie de `/**`).

Menu **Authentication** › **Sign In / Providers** › **Email** : laisse **Confirm email** activé.

E-mails : le service d'envoi gratuit de Supabase n'écrit qu'aux membres du projet, quelques fois par heure, avec ses
modèles en anglais (non modifiables sans service à soi). Ça suffit pour développer. Avant d'ouvrir MyCadet à d'autres
personnes, il faudra brancher un service d'e-mails (« custom SMTP », Resend par exemple) avec un nom de domaine :
dépense à décider ensemble. Les modèles en français sont prêts dans `supabase/emails/` (liens valables dans tous les
navigateurs).

Google (facultatif, gratuit) : se règle dans Google Cloud puis dans **Providers › Google**. Le bouton « Continuer avec Google » n'apparaît dans MyCadet que lorsque c'est activé.
Apple : nécessite le programme Apple Developer (99 $/an) ; seulement avec ton accord.

## 4. Brancher l'appli
1. Menu **Project Settings** › **API Keys** : copie l'**URL du projet** et la clé **publishable** (jamais la clé `secret`).
2. Dans le dossier `af-pro`, copie `.env.example` en `.env.local` et colle les deux valeurs.

## 5. Te déclarer administrateur
Après avoir créé ton compte dans l'appli : **SQL Editor**, puis

```sql
insert into public.administrateurs (user_id)
select id from auth.users where email = 'TON_ADRESSE';
```
