-- Abonnements Web Push privés et déclenchement des rappels d'inactivité.
create table if not exists public.notifications_push (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  endpoint text not null unique check (endpoint ~ '^https://'),
  p256dh text not null,
  auth text not null,
  created_at timestamptz not null default now(),
  last_sent_at timestamptz,
  message_index integer not null default 0 check (message_index >= 0)
);

create index if not exists notifications_push_user on public.notifications_push (user_id);
alter table public.notifications_push enable row level security;
revoke all on public.notifications_push from public, anon, authenticated;
grant select, update, delete on public.notifications_push to service_role;

-- L'abonnement push est inscrit au nom du compte connecté et n'est jamais lisible depuis le navigateur.
create or replace function public.enregistrer_abonnement_push(p_endpoint text, p_p256dh text, p_auth text)
returns void language plpgsql security definer set search_path = '' as $$
declare
  v_user uuid := auth.uid();
begin
  if v_user is null then raise exception 'Connexion requise.'; end if;
  if p_endpoint is null or p_endpoint !~ '^https://[^[:space:]]+$'
    or char_length(p_endpoint) > 2048
    or p_p256dh is null or char_length(p_p256dh) not between 40 and 200
    or p_auth is null or char_length(p_auth) not between 16 and 100 then
    raise exception 'Abonnement push invalide.';
  end if;

  insert into public.notifications_push (user_id, endpoint, p256dh, auth)
  values (v_user, p_endpoint, p_p256dh, p_auth)
  on conflict (endpoint) do update set
    user_id = excluded.user_id,
    p256dh = excluded.p256dh,
    auth = excluded.auth,
    created_at = now(),
    last_sent_at = null,
    message_index = 0;
end $$;

create or replace function public.supprimer_abonnement_push(p_endpoint text)
returns boolean language plpgsql security definer set search_path = '' as $$
declare
  v_user uuid := auth.uid();
  v_nb integer;
begin
  if v_user is null then raise exception 'Connexion requise.'; end if;
  delete from public.notifications_push where user_id = v_user and endpoint = p_endpoint;
  get diagnostics v_nb = row_count;
  return v_nb > 0;
end $$;

create or replace function public.notifications_push_actives()
returns boolean language sql stable security definer set search_path = '' as $$
  select exists (select 1 from public.notifications_push where user_id = auth.uid())
$$;

-- Seul le cron peut lire les endpoints et clés; l'activité inclut séances cochées et imports récents.
create or replace function public.rappels_push_a_envoyer()
returns table (id uuid, endpoint text, p256dh text, auth text, message_index integer)
language sql stable security definer set search_path = '' as $$
  with activites as (
    select i.user_id, i.created_at as faite_le from public.imports i
    union all
    select s.user_id, s.faite_le from public.seances_faites s
  ), dernieres_activites as (
    select a.user_id, max(a.faite_le) as faite_le
    from activites a group by a.user_id
  )
  select n.id, n.endpoint, n.p256dh, n.auth, n.message_index
  from public.notifications_push n
  left join dernieres_activites a on a.user_id = n.user_id
  where coalesce(a.faite_le, n.created_at) <= now() - interval '3 days'
    and coalesce(n.last_sent_at, n.created_at) <= now() - interval '3 days'
$$;

revoke all on function public.enregistrer_abonnement_push(text, text, text) from public, anon;
revoke all on function public.supprimer_abonnement_push(text) from public, anon;
revoke all on function public.notifications_push_actives() from public, anon;
revoke all on function public.rappels_push_a_envoyer() from public, anon, authenticated;
grant execute on function public.enregistrer_abonnement_push(text, text, text) to authenticated;
grant execute on function public.supprimer_abonnement_push(text) to authenticated;
grant execute on function public.notifications_push_actives() to authenticated;
grant execute on function public.rappels_push_a_envoyer() to service_role;
