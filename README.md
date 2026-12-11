# AF Pro

Préparation indépendante aux sélections Cadets Air France. Non affiliée à Air France ni à Pilotest.

## Lancer en local

```bash
npm install
cp .env.example .env.local   # puis remplir les valeurs Supabase
npm run dev -- --port 3100
```

## Vérifier

```bash
npm test          # lecteur Pilotest + base de données (PostgreSQL en mémoire)
npm run typecheck
npm run lint
npm run build
```

Les tests sur les exports Pilotest réels ne tournent que si les fichiers sont présents dans `donnees-privees/`
(dossier ignoré par git).

## Organisation

- `src/lib/pilotest/` : lecture des exports CSV Pilotest et règle « déjà importée ».
- `supabase/migrations/` : schéma de la base, règles d'accès (RLS) et fonctions.
- `supabase/tests/` : tests de séparation des comptes et d'import.
- `src/i18n/` : textes de l'interface.
- `src/app/(compte)/` : connexion, inscription, mot de passe ; `src/app/(espace)/` : espaces du candidat.
- `docs/mise-en-place-supabase.md` : brancher la base, pas à pas.
