-- Guard stale offline Leave against a different membership. No existing data is changed.
create or replace function foxus_pods_private.safe_action(p_action text,p_args jsonb default '{}'::jsonb)
returns jsonb language plpgsql security definer set search_path='' as $$
declare u uuid:=auth.uid(); actual_pod uuid; requested_pod uuid;
begin
 if u is null or not exists(select 1 from foxus_pods_private.pilot_users a where a.user_id=u) then raise exception 'PODS_NOT_ENABLED' using errcode='42501'; end if;
 if p_action='leave' then
  perform pg_advisory_xact_lock(hashtextextended(u::text,82801));
  select m.pod_id into actual_pod from foxus_pods_private.members m where m.user_id=u;
  requested_pod:=nullif(p_args->>'pod_id','')::uuid;
  if actual_pod is distinct from requested_pod then return foxus_pods_private.snapshot(u,p_args); end if;
 end if;
 return foxus_pods_private.action(p_action,p_args);
end $$;
revoke all on function foxus_pods_private.safe_action(text,jsonb) from public,anon,authenticated;
grant execute on function foxus_pods_private.safe_action(text,jsonb) to authenticated;
create or replace function public.foxus_pods_action(p_action text,p_args jsonb default '{}'::jsonb)
returns jsonb language sql security invoker set search_path='' as $$select foxus_pods_private.safe_action(p_action,p_args)$$;
revoke all on function public.foxus_pods_action(text,jsonb) from public,anon,authenticated;
grant execute on function public.foxus_pods_action(text,jsonb) to authenticated;
revoke execute on function foxus_pods_private.action(text,jsonb) from authenticated;