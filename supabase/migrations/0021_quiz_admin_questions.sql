-- Keep quiz answer authorization consistent with the question visibility policy.
-- Administrators may see unpublished questions, so they must also be able to answer them.
create or replace function public.repondre_quiz(p_question uuid, p_choix int) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare
  v_user uuid := auth.uid();
  q record;
  v_correcte boolean;
begin
  if v_user is null then
    raise exception 'Connexion requise.';
  end if;
  select qq.bonne, qq.explication, jsonb_array_length(qq.choix) as n into q
  from public.quiz_questions qq join public.contenus c on c.id = qq.contenu_id
  where qq.id = p_question
    and ((c.publie and (not c.premium or public.acces_premium())) or public.est_admin());
  if not found then
    raise exception 'Question introuvable.';
  end if;
  if p_choix is null or p_choix < 0 or p_choix >= q.n then
    raise exception 'Réponse invalide.';
  end if;
  if (select count(*) from public.quiz_reponses where user_id = v_user and repondu_le > now() - interval '1 day') >= 300 then
    raise exception 'Limite de réponses atteinte pour aujourd''hui.';
  end if;
  v_correcte := p_choix = q.bonne;
  insert into public.quiz_reponses (user_id, question_id, choix, correcte) values (v_user, p_question, p_choix, v_correcte);
  return jsonb_build_object('correcte', v_correcte, 'bonne', q.bonne, 'explication', q.explication);
end $$;

revoke execute on function public.repondre_quiz(uuid, int) from public, anon;
grant execute on function public.repondre_quiz(uuid, int) to authenticated;