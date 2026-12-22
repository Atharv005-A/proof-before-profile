ALTER TABLE public.assessment_tasks ADD COLUMN invitation_required boolean NOT NULL DEFAULT false;
CREATE TABLE public.assessment_invitations (id uuid PRIMARY KEY DEFAULT gen_random_uuid(), task_id uuid NOT NULL REFERENCES public.assessment_tasks(id) ON DELETE CASCADE, employer_id uuid NOT NULL, email text NOT NULL, token_hash text NOT NULL UNIQUE, expires_at timestamptz NOT NULL, revoked boolean NOT NULL DEFAULT false, submission_id uuid REFERENCES public.submissions(id) ON DELETE SET NULL, created_at timestamptz NOT NULL DEFAULT now());
CREATE INDEX assessment_invitations_owner_idx ON public.assessment_invitations(employer_id,task_id,created_at DESC);
CREATE INDEX assessment_invitations_task_idx ON public.assessment_invitations(task_id);
CREATE INDEX assessment_invitations_submission_idx ON public.assessment_invitations(submission_id);
GRANT SELECT,INSERT,UPDATE ON public.assessment_invitations TO authenticated;
GRANT ALL ON public.assessment_invitations TO service_role;
ALTER TABLE public.assessment_invitations ENABLE ROW LEVEL SECURITY;
CREATE POLICY invitation_owner_select ON public.assessment_invitations FOR SELECT TO authenticated USING (employer_id=(select auth.uid()));
CREATE POLICY invitation_owner_insert ON public.assessment_invitations FOR INSERT TO authenticated WITH CHECK (employer_id=(select auth.uid()) AND task_id IN (SELECT id FROM public.assessment_tasks WHERE employer_id=(select auth.uid())));
CREATE POLICY invitation_owner_update ON public.assessment_invitations FOR UPDATE TO authenticated USING (employer_id=(select auth.uid())) WITH CHECK (employer_id=(select auth.uid()) AND task_id IN (SELECT id FROM public.assessment_tasks WHERE employer_id=(select auth.uid())));
CREATE FUNCTION public.complete_invited_assessment(p_hash text,p_submission jsonb,p_identity jsonb) RETURNS uuid LANGUAGE plpgsql SECURITY DEFINER SET search_path=public AS $$
DECLARE inv public.assessment_invitations; saved_id uuid;
BEGIN
SELECT * INTO inv FROM public.assessment_invitations WHERE token_hash=p_hash FOR UPDATE;
IF inv.id IS NULL OR inv.revoked OR inv.expires_at<=now() OR inv.submission_id IS NOT NULL OR inv.task_id::text<>p_submission->>'task_id' OR lower(trim(p_identity->>'email')) IS DISTINCT FROM inv.email OR NOT EXISTS(SELECT 1 FROM public.assessment_tasks WHERE id=inv.task_id AND published AND employer_id=inv.employer_id) THEN RAISE EXCEPTION 'Invitation unavailable'; END IF;
INSERT INTO public.submissions(id,public_code,task_id,language,code,explanation,tests_passed,tests_total,test_results,ai_score,rubric,final_score,integrity,integrity_flagged,content_hash,proctoring,ai_confidence,authenticity_score,follow_up_answers)
VALUES((p_submission->>'id')::uuid,p_submission->>'public_code',p_submission->>'task_id',p_submission->>'language',p_submission->>'code',p_submission->>'explanation',(p_submission->>'tests_passed')::integer,(p_submission->>'tests_total')::integer,p_submission->'test_results',(p_submission->>'ai_score')::integer,NULLIF(p_submission->'rubric','null'::jsonb),(p_submission->>'final_score')::integer,p_submission->'integrity',(p_submission->>'integrity_flagged')::boolean,p_submission->>'content_hash',NULLIF(p_submission->'proctoring','null'::jsonb),(p_submission->>'ai_confidence')::integer,(p_submission->>'authenticity_score')::integer,p_submission->'follow_up_answers') RETURNING id INTO saved_id;
INSERT INTO public.candidate_identities(submission_id,full_name,college,college_tier,email) VALUES(saved_id,p_identity->>'full_name',p_identity->>'college',(p_identity->>'college_tier')::smallint,inv.email);
UPDATE public.assessment_invitations SET submission_id=saved_id WHERE id=inv.id;
RETURN saved_id;
END $$;
REVOKE ALL ON FUNCTION public.complete_invited_assessment(text,jsonb,jsonb) FROM PUBLIC,anon,authenticated;
GRANT EXECUTE ON FUNCTION public.complete_invited_assessment(text,jsonb,jsonb) TO service_role;