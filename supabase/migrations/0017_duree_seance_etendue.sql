alter table public.profiles
  drop constraint if exists profiles_minutes_par_seance_check;

alter table public.profiles
  add constraint profiles_minutes_par_seance_check
  check (minutes_par_seance in (10, 15, 20, 25, 30, 35, 40, 45, 50));
