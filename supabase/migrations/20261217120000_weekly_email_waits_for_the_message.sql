/*
# The weekly email waits for the week's message

The weekly email goes out on Wednesday. If the message from Sunday has not been published yet when the email is due, it now
waits and checks again every hour, and goes out as soon as the message is published. If it is still not published by 5pm
Eastern, the email goes out anyway with the newest message there is, so a week is never skipped.

What counts as this week's message: the newest published message has a date within the last six days (the date is the Sunday
it was given). Staff can still press "Send to everyone now" at any time. Replaces process_weekly_email and widens the schedule to
run hourly on Wednesdays from morning to evening. Safe to run more than once.
*/

CREATE OR REPLACE FUNCTION public.process_weekly_email()
RETURNS integer
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  cfg record;
  local_now timestamp := now() AT TIME ZONE 'America/New_York';
  newest date;
BEGIN
  SELECT * INTO cfg FROM weekly_settings_church WHERE id = 1;
  IF NOT FOUND OR cfg.enabled <> 1 THEN RETURN 0; END IF;
  IF extract(dow FROM local_now)::int <> 3 OR extract(hour FROM local_now)::int < cfg.send_hour THEN RETURN 0; END IF;
  IF EXISTS (SELECT 1 FROM weekly_issues_church WHERE issue_date = local_now::date) THEN RETURN 0; END IF;

  -- Wait for this week's message, until 5pm.
  SELECT max(date) INTO newest FROM sermons
  WHERE published <> 0 AND (publish_date IS NULL OR publish_date <= current_date);
  IF (newest IS NULL OR newest < local_now::date - 6) AND extract(hour FROM local_now)::int < 17 THEN RETURN 0; END IF;

  RETURN public.queue_weekly_issue(local_now::date);
END
$$;
REVOKE ALL ON FUNCTION public.process_weekly_email() FROM PUBLIC, anon, authenticated;

DO $$
BEGIN
  IF EXISTS (SELECT 1 FROM cron.job WHERE jobname = 'weekly-urf-email') THEN
    PERFORM cron.unschedule('weekly-urf-email');
  END IF;
  -- Every hour at :07 on Wednesdays from 11:00 to 23:00 UTC, which is 6am or 7am to 6pm or 7pm in Ohio. The function checks the Ohio clock.
  PERFORM cron.schedule('weekly-urf-email', '7 11-23 * * 3', 'SELECT public.process_weekly_email()');
END $$;

-- The sign-up confirmation said the email comes on Wednesday mornings. It now comes on Wednesdays, once the message is up.
DO $$
DECLARE
  f record;
  def text;
BEGIN
  FOR f IN
    SELECT p.oid FROM pg_proc p JOIN pg_namespace n ON n.oid = p.pronamespace
    WHERE n.nspname = 'public' AND p.prokind = 'f' AND p.proname = 'subscribe_weekly' AND p.prosrc LIKE '%Wednesday mornings%'
  LOOP
    def := replace(pg_get_functiondef(f.oid), 'It comes on Wednesday mornings with', 'It comes on Wednesdays with');
    EXECUTE def;
  END LOOP;
END $$;
