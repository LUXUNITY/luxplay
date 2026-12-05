CREATE TABLE public.giveaway_entries (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  parent_name text NOT NULL,
  email text NOT NULL,
  phone text,
  marketing_consent boolean NOT NULL DEFAULT false,
  giveaway text NOT NULL DEFAULT 'winter-2026',
  created_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (giveaway, email)
);
GRANT ALL ON public.giveaway_entries TO service_role;
ALTER TABLE public.giveaway_entries ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Service role manages giveaway entries" ON public.giveaway_entries FOR ALL TO service_role USING (true) WITH CHECK (true);