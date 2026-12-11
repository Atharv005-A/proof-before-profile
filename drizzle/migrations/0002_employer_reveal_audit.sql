CREATE TABLE public.reveal_logs (id uuid PRIMARY KEY DEFAULT gen_random_uuid(), employer_id uuid NOT NULL, submission_id uuid NOT NULL REFERENCES public.submissions(id), revealed_at timestamptz NOT NULL DEFAULT now());
GRANT SELECT ON public.reveal_logs TO authenticated;
GRANT ALL ON public.reveal_logs TO service_role;
ALTER TABLE public.reveal_logs ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Employers read their own reveal history" ON public.reveal_logs FOR SELECT TO authenticated USING (employer_id = (select auth.uid()));
CREATE INDEX reveal_logs_employer_time_idx ON public.reveal_logs(employer_id, revealed_at DESC);
CREATE INDEX reveal_logs_submission_idx ON public.reveal_logs(submission_id);
