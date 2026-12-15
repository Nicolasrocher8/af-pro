-- Préférences visuelles synchronisées sur le compte.
alter table public.profiles
  add column if not exists apparence jsonb not null default '{"preset":"papier","palette":"defaut","densite":"aeree","contraste":"normal","verre":"apple","mouvement":"normal","fond":"halo","police":"editoriale","coins":"doux"}'::jsonb;

grant update (apparence) on public.profiles to authenticated;
