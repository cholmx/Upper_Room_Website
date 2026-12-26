/*
# Notification bars

Adds site_alerts_church: short yellow bars at the top of every page. Staff add as many as they like in the admin
(Site, Notification Bars), turn each on or off, and can set a start and an end day.

The old single announcement from Settings is copied in as the first bar when one was set.
Only admins can change them, and visitors can read the ones that are on. Safe to run more than once.
*/

CREATE TABLE IF NOT EXISTS public.site_alerts_church (
  id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  message text NOT NULL,
  link_label text,
  link_url text,
  sort_order_num integer NOT NULL DEFAULT 0,
  published integer NOT NULL DEFAULT 1,
  publish_date date,
  end_date date,
  created_at timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT site_alerts_message_len CHECK (char_length(message) BETWEEN 1 AND 240),
  CONSTRAINT site_alerts_label_len CHECK (link_label IS NULL OR char_length(link_label) <= 40),
  CONSTRAINT site_alerts_link_http_only CHECK (link_url IS NULL OR btrim(link_url) = '' OR link_url ~* '^(https?://|/)')
);

ALTER TABLE public.site_alerts_church ENABLE ROW LEVEL SECURITY;

GRANT SELECT ON public.site_alerts_church TO anon, authenticated;
GRANT INSERT, UPDATE, DELETE ON public.site_alerts_church TO authenticated;

DROP POLICY IF EXISTS anon_read_live_site_alerts ON public.site_alerts_church;
CREATE POLICY anon_read_live_site_alerts ON public.site_alerts_church
  FOR SELECT TO anon USING (published <> 0);

DROP POLICY IF EXISTS auth_all_site_alerts ON public.site_alerts_church;
CREATE POLICY auth_all_site_alerts ON public.site_alerts_church
  FOR ALL TO authenticated USING (true) WITH CHECK (true);

-- Team limits: staff can read, only admins can change.
DROP POLICY IF EXISTS team_read ON public.site_alerts_church;
DROP POLICY IF EXISTS team_insert ON public.site_alerts_church;
DROP POLICY IF EXISTS team_update ON public.site_alerts_church;
DROP POLICY IF EXISTS team_delete ON public.site_alerts_church;
CREATE POLICY team_read ON public.site_alerts_church AS RESTRICTIVE FOR SELECT TO authenticated USING (public.is_staff());
CREATE POLICY team_insert ON public.site_alerts_church AS RESTRICTIVE FOR INSERT TO authenticated WITH CHECK (public.is_admin());
CREATE POLICY team_update ON public.site_alerts_church AS RESTRICTIVE FOR UPDATE TO authenticated USING (public.is_admin()) WITH CHECK (public.is_admin());
CREATE POLICY team_delete ON public.site_alerts_church AS RESTRICTIVE FOR DELETE TO authenticated USING (public.is_admin());

-- Carry over the announcement that was set in Settings.
DO $$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM public.site_alerts_church) THEN
    INSERT INTO public.site_alerts_church (message, link_label, link_url)
    SELECT left(btrim(announcement_text), 240), CASE WHEN btrim(coalesce(announcement_url, '')) <> '' THEN 'Learn more' END,
           CASE WHEN announcement_url ~* '^(https?://|/)' THEN announcement_url END
    FROM public.site_settings_church
    WHERE btrim(coalesce(announcement_text, '')) <> ''
    LIMIT 1;
  END IF;
EXCEPTION WHEN others THEN
  RAISE NOTICE 'The old announcement was not copied: %', SQLERRM;
END $$;
