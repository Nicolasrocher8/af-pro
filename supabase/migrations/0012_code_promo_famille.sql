-- AF Pro · code promo familial (accès Premium permanent, sans abonnement Stripe).
-- À exécuter dans Supabase après 0010_premium.sql. L'action serveur vérifie le code secret avant cet appel.

create or replace function public.offrir_premium_famille(p_user uuid) returns void
language plpgsql security definer set search_path = '' as $$
begin
  if p_user is null or not exists (select 1 from auth.users where id = p_user) then
    raise exception 'Compte introuvable.';
  end if;
  insert into public.abonnements as a (user_id, offert_jusqu_au)
  values (p_user, date '9999-12-31')
  on conflict (user_id) do update set
    offert_jusqu_au = date '9999-12-31',
    updated_at = now();
  perform public.journaliser('premium_famille', jsonb_build_object('user', p_user));
end $$;

revoke execute on function public.offrir_premium_famille(uuid) from public, anon, authenticated;
grant execute on function public.offrir_premium_famille(uuid) to service_role;
