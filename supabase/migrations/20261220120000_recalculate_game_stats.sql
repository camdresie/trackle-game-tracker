-- Make game_stats a true summary of the scores table.
--
-- Problems this fixes:
--   * update_game_stats added 1 to total_plays (and to the streak, and folded
--     the value into the running average) every time it was called. The app
--     calls it after editing a score as well as after adding one, so each edit
--     inflated the play count. Profile totals and the "most games played" rank
--     read total_plays and drifted above the real number of scores.
--   * The app calls recalculate_user_game_stats after deleting a score, but no
--     such function was ever defined, so deletes never lowered the stats.
--   * best_score treated only wordle and mini-crossword as lower-is-better.
--
-- Now both functions rebuild the row from the scores table, so calling them
-- any number of times gives the same answer. Ends with a one-time rebuild of
-- every existing row.
--
-- Idempotent / safe to re-run.

begin;

create or replace function public.recalculate_user_game_stats(p_user_id uuid, p_game_id text)
returns game_stats
language plpgsql
security definer
set search_path = public
as $function$
DECLARE
  v_game_stats public.game_stats;
  v_total integer;
  v_best integer;
  v_avg double precision;
  v_current integer;
  v_longest integer;
  -- Keep in step with lowerIsBetter in src/utils/gameData.ts
  v_lower_is_better boolean := p_game_id = ANY (ARRAY[
    'wordle', 'mini-crossword', 'connections', 'framed', 'quordle', 'nerdle',
    'minute-cryptic', 'worldle', 'sqnces-6', 'sqnces-7', 'sqnces-8', 'strands'
  ]);
BEGIN
  -- Only allow a user to rebuild their own stats (service role bypasses).
  IF auth.uid() IS NOT NULL AND auth.uid() <> p_user_id THEN
    RAISE EXCEPTION 'Not authorized to update another user''s game stats';
  END IF;

  SELECT
    count(*),
    CASE WHEN v_lower_is_better THEN min(value) ELSE max(value) END,
    avg(value)
  INTO v_total, v_best, v_avg
  FROM public.scores
  WHERE user_id = p_user_id AND game_id = p_game_id;

  IF v_total = 0 THEN
    DELETE FROM public.game_stats
    WHERE user_id = p_user_id AND game_id = p_game_id;
    RETURN NULL;
  END IF;

  -- Streaks: runs of consecutive days with a score. The current streak is the
  -- run that ends on the most recent day played.
  WITH days AS (
    SELECT DISTINCT date AS d
    FROM public.scores
    WHERE user_id = p_user_id AND game_id = p_game_id
  ),
  runs AS (
    SELECT d, d - (row_number() OVER (ORDER BY d))::integer AS run_key
    FROM days
  ),
  run_lengths AS (
    SELECT max(d) AS last_day, count(*)::integer AS length
    FROM runs
    GROUP BY run_key
  )
  SELECT
    max(length),
    (SELECT length FROM run_lengths ORDER BY last_day DESC LIMIT 1)
  INTO v_longest, v_current
  FROM run_lengths;

  INSERT INTO public.game_stats (
    user_id, game_id, best_score, average_score, total_plays,
    current_streak, longest_streak
  ) VALUES (
    p_user_id, p_game_id, v_best, v_avg, v_total, v_current, v_longest
  )
  ON CONFLICT (user_id, game_id) DO UPDATE SET
    best_score = EXCLUDED.best_score,
    average_score = EXCLUDED.average_score,
    total_plays = EXCLUDED.total_plays,
    current_streak = EXCLUDED.current_streak,
    longest_streak = EXCLUDED.longest_streak,
    updated_at = now()
  RETURNING * INTO v_game_stats;

  RETURN v_game_stats;
END;
$function$;

-- Same signature the app already calls after adding or editing a score. The
-- score and date arguments are no longer needed: the row is rebuilt from the
-- scores table, which already holds the new value.
create or replace function public.update_game_stats(p_user_id uuid, p_game_id text, p_score integer, p_date date)
returns game_stats
language plpgsql
security definer
set search_path = public
as $function$
BEGIN
  RETURN public.recalculate_user_game_stats(p_user_id, p_game_id);
END;
$function$;

-- Signed-in users and internal callers only, matching update_game_stats.
revoke execute on function public.recalculate_user_game_stats(uuid, text) from public, anon;
grant execute on function public.recalculate_user_game_stats(uuid, text) to authenticated, service_role;

-- One-time rebuild of every existing row, including rows whose scores are gone.
select public.recalculate_user_game_stats(user_id, game_id)
from (
  select user_id, game_id from public.scores
  union
  select user_id, game_id from public.game_stats where user_id is not null
) pairs;

commit;
