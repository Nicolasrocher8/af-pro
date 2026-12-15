alter table public.profiles
  add column if not exists motivation_preparation smallint
  check (motivation_preparation between 0 and 100);

comment on column public.profiles.motivation_preparation is
  'Autoévaluation privée de motivation pour la préparation (0–100), sans effet sur le programme.';
