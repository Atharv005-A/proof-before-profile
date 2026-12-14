CREATE TABLE public.employer_api_keys (id uuid PRIMARY KEY DEFAULT gen_random_uuid(), employer_id uuid NOT NULL, name text NOT NULL, key_hash text NOT NULL UNIQUE, key_prefix text NOT NULL, revoked boolean NOT NULL DEFAULT false, created_at timestamptz NOT NULL DEFAULT now());
GRANT SELECT,INSERT,UPDATE,DELETE ON public.employer_api_keys TO authenticated;
GRANT ALL ON public.employer_api_keys TO service_role;
ALTER TABLE public.employer_api_keys ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Employers manage own ATS keys" ON public.employer_api_keys FOR ALL TO authenticated USING (employer_id=(select auth.uid())) WITH CHECK (employer_id=(select auth.uid()));
CREATE INDEX employer_api_keys_employer_idx ON public.employer_api_keys(employer_id,created_at DESC);
