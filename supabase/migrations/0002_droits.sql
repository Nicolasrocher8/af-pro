-- AF Pro · droits d'accès explicites (phase 2)
-- Les nouveaux projets Supabase n'accordent plus d'office les tables aux rôles « anon » et « authenticated ».
-- On accorde ici le strict nécessaire ; les règles RLS de 0001 filtrent ensuite ligne par ligne.
-- Le rôle « anon » (visiteur non connecté) ne reçoit rien. Peut être exécuté plusieurs fois.

-- Profil : lecture, et modification des seuls champs réglables par le candidat.
revoke all on public.profiles from anon, authenticated;
grant select on public.profiles to authenticated;
grant update (prenom, profil_candidat, theme) on public.profiles to authenticated;

-- Administrateurs : chacun peut seulement vérifier s'il en fait partie (RLS).
revoke all on public.administrateurs from anon, authenticated;
grant select on public.administrateurs to authenticated;

-- Journal : lecture réservée aux administrateurs (RLS) ; écriture uniquement par les fonctions.
revoke all on public.journal from anon, authenticated;
grant select on public.journal to authenticated;

-- Référentiel : lecture pour tous les connectés, écriture pour les administrateurs (RLS).
revoke all on public.aptitudes, public.epreuves from anon, authenticated;
grant select, insert, update, delete on public.aptitudes, public.epreuves to authenticated;

-- Imports et tentatives : lecture seule ; l'écriture passe par importer_pilotest().
revoke all on public.imports, public.tentatives from anon, authenticated;
grant select on public.imports, public.tentatives to authenticated;

-- Échéances : le candidat gère les siennes (RLS).
revoke all on public.echeances from anon, authenticated;
grant select, insert, update, delete on public.echeances to authenticated;

-- Fonctions appelables depuis l'appli.
revoke execute on function public.est_admin() from public, anon;
grant execute on function public.est_admin() to authenticated;
revoke execute on function public.importer_pilotest(text, text, jsonb, jsonb, int) from public, anon;
grant execute on function public.importer_pilotest(text, text, jsonb, jsonb, int) to authenticated;
revoke execute on function public.supprimer_mon_compte() from public, anon;
grant execute on function public.supprimer_mon_compte() to authenticated;
-- Fonctions internes : jamais appelables directement.
revoke execute on function public.journaliser(text, jsonb) from public, anon, authenticated;
revoke execute on function public.creer_profil() from public, anon, authenticated;
revoke execute on function public.maj_updated_at() from public, anon, authenticated;
revoke execute on function public.tentative_immuable() from public, anon, authenticated;
