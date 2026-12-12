-- Pending: Cloud is paused. Apply through lov_database--migration after Cloud resumes.
CREATE TABLE public.swiss_program_requests (
 id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
 company_name text NOT NULL CHECK (char_length(btrim(company_name)) BETWEEN 2 AND 160),
 contact_name text NOT NULL CHECK (char_length(btrim(contact_name)) BETWEEN 2 AND 120),
 email text NOT NULL CHECK (char_length(email) <= 254 AND email ~ '^[^[:space:]@]+@[^[:space:]@]+\.[^[:space:]@]+$'),
 canton text NOT NULL CHECK (canton IN ('AG','AI','AR','BE','BL','BS','FR','GE','GL','GR','JU','LU','NE','NW','OW','SG','SH','SO','SZ','TG','TI','UR','VD','VS','ZG','ZH')),
 company_size text NOT NULL CHECK (company_size IN ('1-19','20-49','50-249','250+')),
 language text NOT NULL CHECK (language IN ('de','fr')),
 consent boolean NOT NULL CHECK (consent = true),
 privacy_version text NOT NULL DEFAULT 'ch-pilot-2026-12-12' CHECK (privacy_version = 'ch-pilot-2026-12-12'),
 status text NOT NULL DEFAULT 'new' CHECK (status IN ('new','contacted','archived')),
 created_at timestamptz NOT NULL DEFAULT now()
);
GRANT INSERT ON public.swiss_program_requests TO anon, authenticated;
GRANT SELECT, UPDATE, DELETE ON public.swiss_program_requests TO authenticated;
GRANT ALL ON public.swiss_program_requests TO service_role;
ALTER TABLE public.swiss_program_requests ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Submit Swiss pilot application" ON public.swiss_program_requests FOR INSERT TO anon, authenticated WITH CHECK (consent = true AND status = 'new');
CREATE POLICY "Admins read Swiss applications" ON public.swiss_program_requests FOR SELECT TO authenticated USING ((select public.has_role((select auth.uid()), 'admin')));
CREATE POLICY "Admins update Swiss applications" ON public.swiss_program_requests FOR UPDATE TO authenticated USING ((select public.has_role((select auth.uid()), 'admin'))) WITH CHECK ((select public.has_role((select auth.uid()), 'admin')));
CREATE POLICY "Admins delete Swiss applications" ON public.swiss_program_requests FOR DELETE TO authenticated USING ((select public.has_role((select auth.uid()), 'admin')));
CREATE INDEX swiss_program_requests_created_at_idx ON public.swiss_program_requests (created_at DESC);
COMMENT ON TABLE public.swiss_program_requests IS 'Swiss business-contact pilot applications only. No employee health data. Separate from Brazilian companies and assessment data.';
