-- AF Pro · temps actif passé sur les fiches PSY2, pour suivre l'engagement de préparation.
-- Le navigateur n'envoie que de petits intervalles ; l'application ne stocke pas le texte lu.

create table if not exists public.temps_cours_psy2 (
  user_id uuid not null references auth.users (id) on delete cascade,
  contenu_id uuid not null references public.contenus (id) on delete cascade,
  jour date not null,
  secondes int not null default 0 check (secondes between 0 and 7200),
  updated_at timestamptz not null default now(),
  primary key (user_id, contenu_id, jour)
);
alter table public.temps_cours_psy2 enable row level security;
drop policy if exists "temps cours PSY2 : lire les siens" on public.temps_cours_psy2;
create policy "temps cours PSY2 : lire les siens" on public.temps_cours_psy2 for select to authenticated using (user_id = auth.uid());
revoke all on public.temps_cours_psy2 from anon, authenticated;
grant select on public.temps_cours_psy2 to authenticated;

create or replace function public.enregistrer_temps_cours_psy2(p_contenu uuid, p_secondes int) returns void
language plpgsql security definer set search_path = '' as $$
declare
  v_user uuid := auth.uid();
begin
  if v_user is null then
    raise exception 'Connexion requise.';
  end if;
  if p_secondes is null or p_secondes < 15 or p_secondes > 45 then
    raise exception 'Durée invalide.';
  end if;
  if not exists (
    select 1 from public.contenus c
    where c.id = p_contenu and c.rubrique = 'psy2' and c.publie
      and (not c.premium or public.est_premium(v_user) or public.est_admin())
  ) then
    raise exception 'Fiche PSY2 introuvable.';
  end if;

  insert into public.temps_cours_psy2 as t (user_id, contenu_id, jour, secondes)
  values (v_user, p_contenu, (now() at time zone 'Europe/Paris')::date, p_secondes)
  on conflict (user_id, contenu_id, jour) do update set
    secondes = least(t.secondes + excluded.secondes, 7200),
    updated_at = now();
end $$;

revoke execute on function public.enregistrer_temps_cours_psy2(uuid, int) from public, anon;
grant execute on function public.enregistrer_temps_cours_psy2(uuid, int) to authenticated;
