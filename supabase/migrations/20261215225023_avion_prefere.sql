-- Préférence personnelle du candidat, visible et modifiable uniquement dans son profil.
alter table public.profiles
  add column if not exists avion_prefere text
  check (avion_prefere is null or char_length(avion_prefere) <= 64);

grant update (avion_prefere) on public.profiles to authenticated;

comment on column public.profiles.avion_prefere is
  'Modèle d’avion de ligne préféré, choix personnel sans effet sur AF Pro.';
