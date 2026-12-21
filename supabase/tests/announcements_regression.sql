-- Read-only regression assertions for the announcements feature.
do $$
declare
  v_policy text;
begin
  if not exists (
    select 1 from pg_class
    where oid = 'public.viro_announcements'::regclass and relrowsecurity
  ) then
    raise exception 'SECURITY REGRESSION: announcements RLS is disabled';
  end if;

  if not exists (
    select 1 from pg_class
    where oid = 'public.viro_announcement_reads'::regclass and relrowsecurity
  ) then
    raise exception 'SECURITY REGRESSION: announcement read-state RLS is disabled';
  end if;

  if not has_table_privilege('anon','public.viro_announcements','SELECT')
     or has_table_privilege('anon','public.viro_announcements','INSERT')
     or has_table_privilege('anon','public.viro_announcements','UPDATE')
     or has_table_privilege('anon','public.viro_announcements','DELETE')
     or has_table_privilege('anon','public.viro_announcements','TRUNCATE')
     or has_table_privilege('authenticated','public.viro_announcements','TRUNCATE') then
    raise exception 'SECURITY REGRESSION: anonymous announcement table grants are too broad';
  end if;

  select qual into v_policy
  from pg_policies
  where schemaname='public'
    and tablename='viro_announcements'
    and policyname='Published announcements are readable by everyone'
    and cmd='SELECT';

  if v_policy is null
     or position('is_published' in v_policy)=0
     or position('is_archived' in v_policy)=0
     or position('expires_at' in v_policy)=0
     or position('144a1669-c757-45b1-b1fe-c41c70de2eec' in v_policy)=0 then
    raise exception 'SECURITY REGRESSION: public announcement SELECT policy is incomplete';
  end if;

  if not exists (
    select 1 from pg_policies
    where schemaname='public' and tablename='viro_announcements'
      and policyname='Only Viro can publish announcements' and cmd='INSERT'
      and with_check like '%144a1669-c757-45b1-b1fe-c41c70de2eec%'
  ) or not exists (
    select 1 from pg_policies
    where schemaname='public' and tablename='viro_announcements'
      and policyname='Only Viro can update announcements' and cmd='UPDATE'
      and qual like '%144a1669-c757-45b1-b1fe-c41c70de2eec%'
  ) or not exists (
    select 1 from pg_policies
    where schemaname='public' and tablename='viro_announcements'
      and policyname='Only Viro can delete announcements' and cmd='DELETE'
      and qual like '%144a1669-c757-45b1-b1fe-c41c70de2eec%'
  ) then
    raise exception 'SECURITY REGRESSION: announcement writes are not restricted to Viro';
  end if;

  if has_table_privilege('anon','public.viro_announcement_reads','SELECT')
     or has_table_privilege('authenticated','public.viro_announcement_reads','DELETE') then
    raise exception 'SECURITY REGRESSION: announcement read-state grants are too broad';
  end if;

  if not exists (
    select 1 from pg_policies
    where schemaname='public' and tablename='viro_announcement_reads'
      and policyname='Users can read own announcement states' and cmd='SELECT'
  ) or not exists (
    select 1 from pg_policies
    where schemaname='public' and tablename='viro_announcement_reads'
      and policyname='Users can insert own announcement states' and cmd='INSERT'
  ) or not exists (
    select 1 from pg_policies
    where schemaname='public' and tablename='viro_announcement_reads'
      and policyname='Users can update own announcement states' and cmd='UPDATE'
  ) then
    raise exception 'SECURITY REGRESSION: per-user announcement read policies are incomplete';
  end if;

  if not exists (
    select 1 from information_schema.columns
    where table_schema='public' and table_name='viro_announcements' and column_name='body'
  ) then
    raise exception 'DATA REGRESSION: original announcement body column is missing';
  end if;
end
$$;
