CREATE TABLE public.checkout_claims (
  order_id text PRIMARY KEY,
  claim_hash text,
  created_at timestamptz NOT NULL DEFAULT now()
);
GRANT ALL ON public.checkout_claims TO service_role;
ALTER TABLE public.checkout_claims ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Service role manages checkout claims" ON public.checkout_claims FOR ALL TO service_role USING (true) WITH CHECK (true);