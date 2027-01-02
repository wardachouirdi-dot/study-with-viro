
-- Focus Pods v1-v3. Separate from legacy viro_room_* tables. Pilot only.
create schema if not exists foxus_pods_private;
revoke all on schema foxus_pods_private from public, anon, authenticated;
grant usage on schema foxus_pods_private to authenticated;
create table if not exists foxus_pods_private.pilot_users (
 user_id uuid primary key references auth.users(id) on delete cascade
);
insert into foxus_pods_private.pilot_users(user_id) select user_id from public.viro_profiles where user_id='144a1669-c757-45b1-b1fe-c41c70de2eec'::uuid and username='viro' on conflict do nothing;
create table if not exists foxus_pods_private.pods (
 id uuid primary key default gen_random_uuid(), owner_id uuid not null references auth.users(id), name text not null check(char_length(name) between 3 and 48), subject text not null default '' check(char_length(subject)<=32), visibility text not null check(visibility in ('public','private')), code text unique, created_at timestamptz not null default now(), archived_at timestamptz, check((visibility='private' and code is not null) or (visibility='public' and code is null))
);
create index if not exists foxus_pods_browse_idx on foxus_pods_private.pods(created_at desc,id) where archived_at is null and visibility='public';
create table if not exists foxus_pods_private.members (
 user_id uuid primary key references auth.users(id) on delete cascade, pod_id uuid not null references foxus_pods_private.pods(id), joined_at timestamptz not null default now()
);
create index if not exists foxus_pod_members_idx on foxus_pods_private.members(pod_id,joined_at,user_id);
create table if not exists foxus_pods_private.claims (
 user_id uuid primary key references auth.users(id) on delete cascade, session_id uuid not null unique, pod_id uuid references foxus_pods_private.pods(id), cutoff_at timestamptz not null, created_at timestamptz not null default now()
);
create table if not exists foxus_pods_private.focus_contexts (
 session_id uuid primary key, user_id uuid not null references auth.users(id) on delete cascade, pod_id uuid not null references foxus_pods_private.pods(id), created_at timestamptz not null default now()
);
create index if not exists foxus_pod_context_user_idx on foxus_pods_private.focus_contexts(user_id);
create table if not exists foxus_pods_private.messages (
 id bigint generated always as identity primary key, pod_id uuid not null references foxus_pods_private.pods(id), user_id uuid not null references auth.users(id), body text not null check(char_length(body) between 1 and 500), nonce uuid not null, created_at timestamptz not null default now(), unique(user_id,nonce)
);
create index if not exists foxus_pod_messages_cursor_idx on foxus_pods_private.messages(pod_id,id desc);
create index if not exists foxus_pod_messages_rate_idx on foxus_pods_private.messages(user_id,created_at desc);
create table if not exists foxus_pods_private.invites (
 id uuid primary key default gen_random_uuid(), pod_id uuid not null references foxus_pods_private.pods(id), inviter_id uuid not null references auth.users(id), recipient_id uuid not null references auth.users(id), created_at timestamptz not null default now(), unique(pod_id,recipient_id), check(inviter_id<>recipient_id)
);
create index if not exists foxus_pod_invites_recipient_idx on foxus_pods_private.invites(recipient_id,created_at desc);
-- Only compact shared clock state is exposed to Realtime, not profiles, messages or codes.
create table if not exists public.foxus_pod_rounds_v1 (
 pod_id uuid primary key references foxus_pods_private.pods(id), status text not null default 'idle' check(status in ('idle','running','paused','ended')), duration_ms bigint not null default 0 check(duration_ms between 0 and 43200000), remaining_ms bigint not null default 0 check(remaining_ms between 0 and 43200000), changed_at timestamptz not null default now(), version bigint not null default 0, check(remaining_ms<=duration_ms)
);
alter table foxus_pods_private.pilot_users enable row level security;
alter table foxus_pods_private.pods enable row level security;
alter table foxus_pods_private.members enable row level security;
alter table foxus_pods_private.claims enable row level security;
alter table foxus_pods_private.focus_contexts enable row level security;
alter table foxus_pods_private.messages enable row level security;
alter table foxus_pods_private.invites enable row level security;
alter table public.foxus_pod_rounds_v1 enable row level security;
revoke all on all tables in schema foxus_pods_private from public,anon,authenticated;
revoke all on public.foxus_pod_rounds_v1 from public,anon,authenticated;
grant select on public.foxus_pod_rounds_v1 to authenticated;
create or replace function foxus_pods_private.can_view_round(p_id uuid) returns boolean language sql stable security definer set search_path='' as $$
 select exists(select 1 from foxus_pods_private.members m join foxus_pods_private.pilot_users a on a.user_id=m.user_id where m.user_id=auth.uid() and m.pod_id=p_id)
$$;
revoke all on function foxus_pods_private.can_view_round(uuid) from public,anon,authenticated;
grant execute on function foxus_pods_private.can_view_round(uuid) to authenticated;
create policy foxus_pods_round_member_read on public.foxus_pod_rounds_v1 for select to authenticated using(foxus_pods_private.can_view_round(pod_id));
alter publication supabase_realtime add table public.foxus_pod_rounds_v1;
-- Private helpers are callable only through the authenticated action endpoint.
create or replace function foxus_pods_private.snapshot(p_uid uuid,p_args jsonb default '{}'::jsonb) returns jsonb language plpgsql security invoker set search_path='' as $$
declare pid uuid; pod jsonb; members jsonb; messages jsonb; rounds jsonb; items jsonb; invitations jsonb; after_id bigint:=greatest(0,coalesce((p_args->>'after')::bigint,0)); before_id bigint:=greatest(0,coalesce((p_args->>'before')::bigint,0)); skip_n int:=least(2400,greatest(0,coalesce((p_args->>'offset')::int,0)));
begin
 select m.pod_id into pid from foxus_pods_private.members m where m.user_id=p_uid;
 if pid is null then
  select coalesce(jsonb_agg(to_jsonb(q) order by q.created_at desc,q.id),'[]'::jsonb) into items from (
    select p.id,p.name,p.subject,p.created_at,p.visibility,(select count(*)::int from foxus_pods_private.members m where m.pod_id=p.id) member_count
    from foxus_pods_private.pods p where p.archived_at is null and p.visibility='public' order by p.created_at desc,p.id limit 25 offset skip_n
  ) q;
  select coalesce(jsonb_agg(to_jsonb(q) order by q.created_at desc),'[]'::jsonb) into invitations from (
   select i.id,i.pod_id,p.name,pr.username inviter,i.created_at from foxus_pods_private.invites i join foxus_pods_private.pods p on p.id=i.pod_id join public.viro_profiles pr on pr.user_id=i.inviter_id
   where i.recipient_id=p_uid and i.created_at>now()-interval '3 days' and p.archived_at is null order by i.created_at desc limit 20
  ) q;
  return jsonb_build_object('pod',null,'rooms',items,'invites',invitations,'server_now',clock_timestamp());
 end if;
 select jsonb_build_object('id',p.id,'name',p.name,'subject',p.subject,'visibility',p.visibility,'owner_id',p.owner_id,'code',case when p.owner_id=p_uid then p.code else null end) into pod from foxus_pods_private.pods p where p.id=pid and p.archived_at is null;
 select coalesce(jsonb_agg(to_jsonb(q) order by q.joined_at,q.user_id),'[]'::jsonb) into members from (
   select m.user_id,coalesce(pr.username,'Student') username,m.joined_at from foxus_pods_private.members m left join public.viro_profiles pr on pr.user_id=m.user_id where m.pod_id=pid order by m.joined_at,m.user_id
 ) q;
 if before_id>0 then
  select coalesce(jsonb_agg(to_jsonb(q) order by q.id),'[]'::jsonb) into messages from (
   select m.id,m.user_id,coalesce(pr.username,'Student') username,m.body,m.created_at from foxus_pods_private.messages m left join public.viro_profiles pr on pr.user_id=m.user_id where m.pod_id=pid and m.id<before_id order by m.id desc limit 20
  ) q;
 elsif after_id>0 then
  select coalesce(jsonb_agg(to_jsonb(q) order by q.id),'[]'::jsonb) into messages from (
   select m.id,m.user_id,coalesce(pr.username,'Student') username,m.body,m.created_at from foxus_pods_private.messages m left join public.viro_profiles pr on pr.user_id=m.user_id where m.pod_id=pid and m.id>after_id order by m.id limit 20
  ) q;
 else
  select coalesce(jsonb_agg(to_jsonb(q) order by q.id),'[]'::jsonb) into messages from (
   select m.id,m.user_id,coalesce(pr.username,'Student') username,m.body,m.created_at from foxus_pods_private.messages m left join public.viro_profiles pr on pr.user_id=m.user_id where m.pod_id=pid order by m.id desc limit 20
  ) q;
 end if;
 select to_jsonb(r) into rounds from public.foxus_pod_rounds_v1 r where r.pod_id=pid;
 return jsonb_build_object('pod',pod,'members',members,'messages',messages,'round',rounds,'server_now',clock_timestamp());
end $$;
revoke all on function foxus_pods_private.snapshot(uuid,jsonb) from public,anon,authenticated;
create or replace function foxus_pods_private.action(p_action text,p_args jsonb default '{}'::jsonb) returns jsonb language plpgsql security definer set search_path='' as $$
declare uid uuid:=auth.uid(); pid uuid; target uuid; sid uuid; invited uuid; inv_id uuid; nm text; sub text; vis text; code_value text; room foxus_pods_private.pods%rowtype; claim foxus_pods_private.claims%rowtype; rr public.foxus_pod_rounds_v1%rowtype; remain bigint; minutes int; now_at timestamptz:=clock_timestamp(); dt timestamptz; mid bigint; candidate uuid; msg text; nonce_id uuid;
begin
 if uid is null or not exists(select 1 from foxus_pods_private.pilot_users a where a.user_id=uid) then raise exception 'PODS_NOT_ENABLED' using errcode='42501'; end if;
 if p_action='state' then return foxus_pods_private.snapshot(uid,p_args); end if;
 if p_action not in ('create','join','leave','reserve','round','send','invite','decline') then raise exception 'PODS_BAD_ACTION'; end if;
 -- Serialize focus/membership mutations for the account; room row lock serializes the six seats.
 perform pg_advisory_xact_lock(hashtextextended(uid::text,82801));
 select m.pod_id into pid from foxus_pods_private.members m where m.user_id=uid;
 if p_action in ('create','join','leave','reserve') then
  select c.* into claim from foxus_pods_private.claims c where c.user_id=uid;
  if claim.session_id is not null and (claim.cutoff_at<=now_at or exists(select 1 from public.viro_focus_sessions f where f.session_id=claim.session_id and f.user_id=uid)) then
   delete from foxus_pods_private.claims c where c.user_id=uid; claim.session_id:=null;
  end if;
 end if;
 if p_action='reserve' then
  sid:=(p_args->>'session_id')::uuid;target:=nullif(p_args->>'pod_id','')::uuid;
  if sid is null then raise exception 'PODS_BAD_SESSION'; end if;
  if target is distinct from pid then raise exception 'PODS_SESSION_CONTEXT'; end if;
  if claim.session_id is not null then
   if claim.session_id=sid and claim.pod_id is not distinct from target then return jsonb_build_object('ok',true); end if;
   raise exception 'PODS_ACTIVE_SESSION';
  end if;
  if exists(select 1 from public.viro_focus_sessions f where f.session_id=sid) then raise exception 'PODS_BAD_SESSION'; end if;
  dt:=(((now_at at time zone 'Africa/Casablanca' - interval '2 hours')::date+1)+time '02:00') at time zone 'Africa/Casablanca';
  insert into foxus_pods_private.claims(user_id,session_id,pod_id,cutoff_at) values(uid,sid,target,dt);
  if target is not null then insert into foxus_pods_private.focus_contexts(session_id,user_id,pod_id) values(sid,uid,target); end if;
  return jsonb_build_object('ok',true,'cutoff_at',dt);
 end if;
 if p_action='decline' then
  delete from foxus_pods_private.invites i where i.id=(p_args->>'invite_id')::uuid and i.recipient_id=uid;
  return foxus_pods_private.snapshot(uid,p_args);
 end if;
 if p_action='create' then
  if pid is not null then return foxus_pods_private.snapshot(uid,p_args); end if;
  if claim.session_id is not null then raise exception 'PODS_ACTIVE_SESSION'; end if;
  nm:=btrim(coalesce(p_args->>'name',''));sub:=btrim(coalesce(p_args->>'subject',''));vis:=coalesce(p_args->>'visibility','public');
  if char_length(nm) not between 3 and 48 or char_length(sub)>32 or vis not in ('public','private') then raise exception 'PODS_INVALID_NAME'; end if;
  code_value:=case when vis='private' then upper(substr(replace(gen_random_uuid()::text,'-',''),1,12)) else null end;
  insert into foxus_pods_private.pods(owner_id,name,subject,visibility,code) values(uid,nm,sub,vis,code_value) returning id into pid;
  insert into foxus_pods_private.members(user_id,pod_id) values(uid,pid);
  insert into public.foxus_pod_rounds_v1(pod_id) values(pid);
  return foxus_pods_private.snapshot(uid,p_args);
 end if;
 if p_action='join' then
  if pid is not null then
   if pid=nullif(p_args->>'pod_id','')::uuid then return foxus_pods_private.snapshot(uid,p_args); end if;
   raise exception 'PODS_ALREADY_MEMBER';
  end if;
  if claim.session_id is not null then raise exception 'PODS_ACTIVE_SESSION'; end if;
  code_value:=upper(btrim(coalesce(p_args->>'code',''))); inv_id:=nullif(p_args->>'invite_id','')::uuid; target:=nullif(p_args->>'pod_id','')::uuid;
  if inv_id is not null then
   select i.pod_id into target from foxus_pods_private.invites i where i.id=inv_id and i.recipient_id=uid and i.created_at>now_at-interval '3 days';
   if target is null then raise exception 'PODS_NOT_FOUND'; end if;
  elsif code_value<>'' then
   select p.id into target from foxus_pods_private.pods p where p.code=code_value and p.archived_at is null;
  end if;
  select p.* into room from foxus_pods_private.pods p where p.id=target and p.archived_at is null for update;
  if room.id is null or (room.visibility='private' and inv_id is null and code_value is distinct from room.code) then raise exception 'PODS_NOT_FOUND'; end if;
  if (select count(*) from foxus_pods_private.members m where m.pod_id=room.id)>=6 then raise exception 'PODS_FULL'; end if;
  insert into foxus_pods_private.members(user_id,pod_id) values(uid,room.id);
  delete from foxus_pods_private.invites i where i.recipient_id=uid and i.pod_id=room.id;
  return foxus_pods_private.snapshot(uid,p_args);
 end if;
 if p_action='leave' then
  if pid is null then return foxus_pods_private.snapshot(uid,p_args); end if;
  if claim.session_id is not null then raise exception 'PODS_ACTIVE_SESSION'; end if;
  select p.* into room from foxus_pods_private.pods p where p.id=pid for update;
  delete from foxus_pods_private.members m where m.user_id=uid and m.pod_id=pid;
  select m.user_id into candidate from foxus_pods_private.members m where m.pod_id=pid order by m.joined_at,m.user_id limit 1;
  if candidate is null then
   update foxus_pods_private.pods p set archived_at=now_at where p.id=pid;
   update public.foxus_pod_rounds_v1 r set status='ended',remaining_ms=0,changed_at=now_at,version=r.version+1 where r.pod_id=pid;
  elsif room.owner_id=uid then update foxus_pods_private.pods p set owner_id=candidate where p.id=pid;
  end if;
  return foxus_pods_private.snapshot(uid,p_args);
 end if;
 if pid is null then raise exception 'PODS_NOT_MEMBER'; end if;
 if p_action='round' then
  select p.* into room from foxus_pods_private.pods p where p.id=pid and p.archived_at is null for update;
  if room.owner_id is distinct from uid then raise exception 'PODS_OWNER_ONLY'; end if;
  select r.* into rr from public.foxus_pod_rounds_v1 r where r.pod_id=pid for update;
  remain:=case when rr.status='running' then greatest(0,rr.remaining_ms-floor(extract(epoch from (now_at-rr.changed_at))*1000)::bigint) else rr.remaining_ms end;
  vis:=p_args->>'command';
  if vis='start' then
   minutes:=coalesce((p_args->>'minutes')::int,0);
   if minutes not between 1 and 720 or (rr.status in ('running','paused') and remain>0) then raise exception 'PODS_INVALID_ROUND'; end if;
   update public.foxus_pod_rounds_v1 r set status='running',duration_ms=minutes*60000,remaining_ms=minutes*60000,changed_at=now_at,version=r.version+1 where r.pod_id=pid returning * into rr;
  elsif vis='pause' and rr.status='running' and remain>0 then
   update public.foxus_pod_rounds_v1 r set status='paused',remaining_ms=remain,changed_at=now_at,version=r.version+1 where r.pod_id=pid returning * into rr;
  elsif vis='resume' and rr.status='paused' and remain>0 then
   update public.foxus_pod_rounds_v1 r set status='running',remaining_ms=remain,changed_at=now_at,version=r.version+1 where r.pod_id=pid returning * into rr;
  elsif vis='end' and rr.status in ('running','paused') then
   update public.foxus_pod_rounds_v1 r set status='ended',remaining_ms=0,changed_at=now_at,version=r.version+1 where r.pod_id=pid returning * into rr;
  else raise exception 'PODS_INVALID_ROUND';
  end if;
  return jsonb_build_object('round',to_jsonb(rr),'server_now',clock_timestamp());
 end if;
 if p_action='send' then
  msg:=btrim(coalesce(p_args->>'body',''));nonce_id:=(p_args->>'nonce')::uuid;
  if char_length(msg) not between 1 and 500 or nonce_id is null then raise exception 'PODS_INVALID_MESSAGE'; end if;
  select m.id into mid from foxus_pods_private.messages m where m.user_id=uid and m.nonce=nonce_id and m.pod_id=pid;
  if mid is null then
   if exists(select 1 from foxus_pods_private.messages m where m.user_id=uid and m.created_at>now_at-interval '3 seconds') then raise exception 'PODS_SLOW_DOWN'; end if;
   insert into foxus_pods_private.messages(pod_id,user_id,body,nonce) values(pid,uid,msg,nonce_id) returning id into mid;
  end if;
  return jsonb_build_object('message',(select jsonb_build_object('id',m.id,'user_id',m.user_id,'username',coalesce(pr.username,'Student'),'body',m.body,'created_at',m.created_at) from foxus_pods_private.messages m left join public.viro_profiles pr on pr.user_id=m.user_id where m.id=mid));
 end if;
 if p_action='invite' then
  select p.user_id into invited from public.viro_profiles p join foxus_pods_private.pilot_users a on a.user_id=p.user_id where lower(p.username)=lower(btrim(coalesce(p_args->>'username',''))) limit 1;
  if invited is null or invited=uid or not exists(select 1 from public.viro_friend_requests f where f.status='accepted' and ((f.requester_id=uid and f.recipient_id=invited) or (f.recipient_id=uid and f.requester_id=invited))) then raise exception 'PODS_INVITE_UNAVAILABLE'; end if;
  if exists(select 1 from foxus_pods_private.members m where m.user_id=invited and m.pod_id=pid) then raise exception 'PODS_ALREADY_MEMBER'; end if;
  insert into foxus_pods_private.invites(pod_id,inviter_id,recipient_id) values(pid,uid,invited) on conflict(pod_id,recipient_id) do update set inviter_id=excluded.inviter_id,created_at=now_at where foxus_pods_private.invites.created_at<now_at-interval '3 days';
  return jsonb_build_object('ok',true);
 end if;
 raise exception 'PODS_BAD_ACTION';
end $$;
revoke all on function foxus_pods_private.action(text,jsonb) from public,anon,authenticated;
grant execute on function foxus_pods_private.action(text,jsonb) to authenticated;
create or replace function public.foxus_pods_action(p_action text,p_args jsonb default '{}'::jsonb) returns jsonb language sql security invoker set search_path='' as $$ select foxus_pods_private.action(p_action,p_args) $$;
revoke all on function public.foxus_pods_action(text,jsonb) from public,anon,authenticated;
grant execute on function public.foxus_pods_action(text,jsonb) to authenticated;
