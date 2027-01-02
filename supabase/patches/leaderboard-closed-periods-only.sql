-- Foxus: finalize leaderboard snapshots only when the study period closes.
-- Refresh helper remains restricted to privileged roles; existing RPC ACLs and privacy filters are preserved.
CREATE OR REPLACE FUNCTION public.viro_refresh_leaderboard_snapshot(p_period text, p_start date, p_end date)
 RETURNS void
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public', 'pg_temp'
AS $function$
declare
  v_existing timestamptz;
  v_current_day date := ((now() at time zone 'Africa/Casablanca') - interval '2 hours')::date;
  v_cutoff timestamptz;
  v_rows jsonb;
begin
  if p_period is null or p_period not in ('daily','weekly','monthly') or p_start is null or p_end is null or p_start > p_end then
    raise exception 'Invalid leaderboard snapshot range';
  end if;

  -- Never compute or write a snapshot for a period that has not ended.
  if p_end >= v_current_day then return; end if;
  v_cutoff := (((p_end + 1)::timestamp + interval '2 hours') at time zone 'Africa/Casablanca');

  perform pg_advisory_xact_lock(hashtextextended(
    p_period || ':' || p_start::text || ':' || p_end::text, 0
  ));

  select s.generated_at into v_existing
  from public.viro_leaderboard_snapshots s
  where s.period = p_period and s.period_start = p_start and s.period_end = p_end;

  if v_existing is not null and v_existing >= v_cutoff then
    return;
  end if;

  select coalesce(
    jsonb_agg(
      jsonb_build_object(
        'rank', q.rank,
        'user_id', q.user_id,
        'username', q.username,
        'avatar_url', q.avatar_url,
        'total_ms', q.total_ms
      ) order by q.rank
    ),
    '[]'::jsonb
  )
  into v_rows
  from public.viro_compute_leaderboard_rows(p_start, p_end) q;

  insert into public.viro_leaderboard_snapshots(period, period_start, period_end, generated_at, rows)
  values (p_period, p_start, p_end, now(), v_rows)
  on conflict (period, period_start, period_end)
  do update set generated_at = excluded.generated_at, rows = excluded.rows
  where viro_leaderboard_snapshots.generated_at < v_cutoff;
end;
$function$;

CREATE OR REPLACE FUNCTION public.viro_refresh_completed_leaderboards()
 RETURNS void
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public', 'pg_temp'
AS $function$
declare
  v_study_day date := ((now() at time zone 'Africa/Casablanca') - interval '2 hours')::date;
  v_yesterday date := v_study_day - 1;
  v_week_start date;
  v_month_start date;
begin
  -- The existing daily job runs once, after the study-day cutoff.
  perform public.viro_refresh_leaderboard_snapshot('daily', v_yesterday, v_yesterday);

  -- Only finalize the weekly and monthly ranges on their actual closing boundary.
  -- A missed scheduled run is recovered lazily by the closed-period RPC.
  if extract(isodow from v_study_day) = 1 then
    v_week_start := v_study_day - 7;
    perform public.viro_refresh_leaderboard_snapshot('weekly', v_week_start, v_week_start + 6);
  end if;
  if extract(day from v_study_day) = 1 then
    v_month_start := (v_study_day - interval '1 month')::date;
    perform public.viro_refresh_leaderboard_snapshot('monthly', v_month_start, v_study_day - 1);
  end if;
end;
$function$;

-- Modify the two existing RPCs without overwriting unrelated moderation or privacy changes.
DO $closed_rank_migration$
DECLARE
  signature text;
  d text;
  before_def text;
  pilot_start integer;
  pilot_end integer;
  refresh_start integer;
  refresh_end integer;
  snapshot_period text;
BEGIN
  FOREACH signature IN ARRAY ARRAY['public.viro_get_leaderboard_page(text,date,integer)','public.viro_get_leaderboard_cached(text,date)'] LOOP
    d := pg_get_functiondef(signature::regprocedure);
    before_def := d;
    snapshot_period := CASE WHEN signature LIKE '%_page(%' THEN 'v_snapshot_period' ELSE 'p_period' END;
    IF snapshot_period = 'v_snapshot_period' THEN
      pilot_start := strpos(d, '  -- Current-period pilot,');
      pilot_end := strpos(d, '  elsif p_period = ''daily'' then');
      IF pilot_start = 0 OR pilot_end <= pilot_start THEN RAISE EXCEPTION 'Unexpected leaderboard preview function definition'; END IF;
      d := left(d,pilot_start-1) || $pilot$  -- Old preview clients receive no current-period rows and perform no snapshot reads.
  if p_period in ('weekly_current','monthly_current') then return; end if;
  if p_period = 'daily' then$pilot$ || substr(d,pilot_end+length('  elsif p_period = ''daily'' then'));
    END IF;
    refresh_start := strpos(d, '  -- Refresh the live study day');
    refresh_end := strpos(d, E'\n  return query');
    IF refresh_start = 0 OR refresh_end <= refresh_start OR strpos(d,'  select s.rows, s.generated_at into v_rows, v_generated_at') = 0 THEN RAISE EXCEPTION 'Unexpected leaderboard snapshot function definition'; END IF;
    d := left(d,refresh_start-1) || replace($refresh$  -- Closed ranges only: an early snapshot is finalized once after the cutoff.
  if v_rows is null or v_generated_at < (((v_end + 1)::timestamp + interval '2 hours') at time zone 'Africa/Casablanca') then
    perform public.viro_refresh_leaderboard_snapshot(SNAPSHOT_PERIOD, v_start, v_end);
    select s.rows, s.generated_at into v_rows, v_generated_at
    from public.viro_leaderboard_snapshots s
    where s.period = SNAPSHOT_PERIOD and s.period_start = v_start and s.period_end = v_end;
  end if;
$refresh$,'SNAPSHOT_PERIOD',snapshot_period) || substr(d,refresh_end);
    -- Insert guard before the initial lookup only (not after the refresh).
    d := regexp_replace(d,'  select s.rows, s.generated_at into v_rows, v_generated_at',$guard$  -- Avoid even reading the snapshot table for open or future periods.
  if v_end >= v_current_day then return; end if;

  select s.rows, s.generated_at into v_rows, v_generated_at$guard$);
    IF d = before_def THEN RAISE EXCEPTION 'Leaderboard function was not updated'; END IF;
    EXECUTE d;
  END LOOP;
END;
$closed_rank_migration$;
