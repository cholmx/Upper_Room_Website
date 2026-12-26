/*
# More text under a notification bar

Adds site_alerts_church.details: optional longer text that opens under a notification bar when a visitor
taps the arrow. Safe to run more than once.
*/

ALTER TABLE public.site_alerts_church ADD COLUMN IF NOT EXISTS details text;

DO $$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'site_alerts_details_len') THEN
    ALTER TABLE public.site_alerts_church ADD CONSTRAINT site_alerts_details_len CHECK (details IS NULL OR char_length(details) <= 3000);
  END IF;
END $$;
