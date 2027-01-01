CREATE OR REPLACE FUNCTION public.viro_get_leaderboard_page(p_period text, p_today date, p_offset integer)
 RETURNS TABLE(rank bigint, user_id uuid, username text, avatar_url text, total_ms bigint, is_me boolean, total_count bigint)
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public', 'pg_temp'
AS $function$
declare
  v_uid uuid := auth.uid();
  v_start date;
  v_end date;
  v_snapshot_period text := p_period;
  v_rows jsonb;
  v_generated_at timestamptz;
  v_current_day date := ((now() at time zone 'Africa/Casablanca') - interval '2 hours')::date;
begin
  if p_offset is null or p_offset < 0 or p_offset > 100000 then raise exception 'Invalid page offset'; end if;
  if v_uid is null then raise exception 'Authentication required'; end if;
  if p_period is null or p_period not in ('daily','weekly','monthly','weekly_current','monthly_current') then
    raise exception 'Invalid leaderboard period';
  end if;
  if p_today is null or p_today > v_current_day + 1 then
    raise exception 'Invalid study date';
  end if;

  -- Current-period pilot, using the same snapshot cache and exact focus calculation.
  -- Bound the date to the current/just-ended study day, and enforce owner access server-side.
  if p_period in ('weekly_current','monthly_current') then
    if v_uid <> '144a1669-c757-45b1-b1fe-c41c70de2eec'::uuid then raise exception 'Preview unavailable'; end if;
    if p_today > v_current_day or p_today < v_current_day - 1 or p_offset >= 100 then
      raise exception 'Invalid current leaderboard request';
    end if;
    v_snapshot_period := case when p_period = 'weekly_current' then 'weekly' else 'monthly' end;
    v_start := case when v_snapshot_period = 'weekly' then date_trunc('week', p_today::timestamp)::date
                    else date_trunc('month', p_today::timestamp)::date end;
    v_end := p_today - 1;
    if v_end < v_start then return; end if;
  elsif p_period = 'daily' then
    v_start := p_today; v_end := p_today;
  elsif p_period = 'weekly' then
    v_start := date_trunc('week', p_today::timestamp)::date - 7; v_end := v_start + 6;
  else
    v_start := (date_trunc('month', p_today::timestamp) - interval '1 month')::date;
    v_end := (v_start + interval '1 month - 1 day')::date;
  end if;

  select s.rows, s.generated_at into v_rows, v_generated_at
  from public.viro_leaderboard_snapshots s
  where s.period = v_snapshot_period and s.period_start = v_start and s.period_end = v_end;

  -- Refresh the live study day, plus yesterday once after its 02:00 Casablanca cutoff.
  if v_rows is null or (
    p_period = 'daily'
    and v_generated_at <= now() - interval '5 minutes'
    and (v_start = v_current_day or (v_start = v_current_day - 1 and v_generated_at < (((v_start + 1)::timestamp + interval '2 hours') at time zone 'Africa/Casablanca')))
  ) then
    perform public.viro_refresh_leaderboard_snapshot(v_snapshot_period, v_start, v_end);
    select s.rows, s.generated_at into v_rows, v_generated_at
    from public.viro_leaderboard_snapshots s
    where s.period = v_snapshot_period and s.period_start = v_start and s.period_end = v_end;
  end if;

  return query
  with snapshot_rows as (
    select x.user_id, x.username, x.avatar_url, x.total_ms
    from jsonb_to_recordset(coalesce(v_rows, '[]'::jsonb)) as x(
      rank bigint, user_id uuid, username text, avatar_url text, total_ms bigint
    )
  ),
  visible_rows as (
    select sr.user_id, p.username, p.avatar_url, sr.total_ms
    from snapshot_rows sr
    join public.viro_profiles p on p.user_id = sr.user_id
    where p.show_on_leaderboard = true
  ),
  reranked as (
    select row_number() over(
      order by vr.total_ms desc, lower(vr.username), vr.user_id
    )::bigint as pos,
    vr.user_id, vr.username, vr.avatar_url, vr.total_ms, count(*) over() as total
    from visible_rows vr
    where vr.total_ms > 0
  )
  select r.pos, r.user_id, r.username, r.avatar_url, r.total_ms, (r.user_id = v_uid), r.total
  from reranked r
  where (r.pos > p_offset and r.pos <= p_offset + 20) or (p_offset = 0 and r.user_id = v_uid)
  order by r.pos;
end;
$function$;
