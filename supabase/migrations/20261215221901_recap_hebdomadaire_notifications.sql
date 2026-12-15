alter table public.notifications_push
  add column if not exists last_recap_semaine date;

comment on column public.notifications_push.last_recap_semaine is
  'Lundi de la dernière semaine pour laquelle le récap hebdomadaire a été envoyé.';
