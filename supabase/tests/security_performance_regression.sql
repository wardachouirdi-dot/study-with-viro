-- Read-only regression assertions for the Study with Viro security patch.
-- Run after applying supabase/patches/security-performance-2026-12-20.sql.

do $$
declare
  v_policy text;
begin
  if has_function_privilege('anon', 'public.handle_new_user()', 'EXECUTE')
     or has_function_privilege('authenticated', 'public.handle_new_user()', 'EXECUTE') then
    raise exception 'SECURITY REGRESSION: handle_new_user is directly executable by an API role';
  end if;

  if has_function_privilege('anon', 'public.viro_get_notifications(integer)', 'EXECUTE') then
    raise exception 'SECURITY REGRESSION: anon can execute viro_get_notifications';
  end if;
  if not has_function_privilege('authenticated', 'public.viro_get_notifications(integer)', 'EXECUTE') then
    raise exception 'FUNCTIONAL REGRESSION: authenticated cannot execute viro_get_notifications';
  end if;

  if has_function_privilege('anon', 'public.viro_mark_notifications_read(uuid[])', 'EXECUTE') then
    raise exception 'SECURITY REGRESSION: anon can execute viro_mark_notifications_read';
  end if;
  if not has_function_privilege('authenticated', 'public.viro_mark_notifications_read(uuid[])', 'EXECUTE') then
    raise exception 'FUNCTIONAL REGRESSION: authenticated cannot execute viro_mark_notifications_read';
  end if;

  if not exists (
    select 1 from pg_class
    where oid = 'public.viro_direct_messages'::regclass
      and relrowsecurity
  ) then
    raise exception 'SECURITY REGRESSION: RLS is not enabled on viro_direct_messages';
  end if;

  select qual into v_policy
  from pg_policies
  where schemaname = 'public'
    and tablename = 'viro_direct_messages'
    and policyname = 'Friends can read direct messages'
    and cmd = 'SELECT';

  if v_policy is null
     or position('fr.requester_id = viro_direct_messages.sender_id' in v_policy) = 0
     or position('fr.recipient_id = viro_direct_messages.recipient_id' in v_policy) = 0
     or position('fr.requester_id = viro_direct_messages.recipient_id' in v_policy) = 0
     or position('fr.recipient_id = viro_direct_messages.sender_id' in v_policy) = 0 then
    raise exception 'SECURITY REGRESSION: direct-message policy does not pair the actual sender and recipient';
  end if;
end
$$;
