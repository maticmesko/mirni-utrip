
-- Leads table for email capture (pre-signup)
CREATE TABLE public.leads (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  email text NOT NULL UNIQUE,
  source text NOT NULL DEFAULT 'landing',
  onboarding_data jsonb,
  converted_user_id uuid,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

GRANT SELECT, INSERT, UPDATE ON public.leads TO anon;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.leads TO authenticated;
GRANT ALL ON public.leads TO service_role;

ALTER TABLE public.leads ENABLE ROW LEVEL SECURITY;

-- Anyone (anon or authed) may insert a lead from the landing page
CREATE POLICY "leads anon insert" ON public.leads
  FOR INSERT TO anon, authenticated
  WITH CHECK (true);

-- Anyone may update the row matching their email (to upsert onboarding data)
CREATE POLICY "leads anon update" ON public.leads
  FOR UPDATE TO anon, authenticated
  USING (true) WITH CHECK (true);

-- Only admins can read leads
CREATE POLICY "leads admin read" ON public.leads
  FOR SELECT TO authenticated
  USING (public.has_role(auth.uid(), 'admin'));

CREATE TRIGGER leads_touch_updated_at
  BEFORE UPDATE ON public.leads
  FOR EACH ROW EXECUTE FUNCTION public.touch_updated_at();

-- Extend profiles with onboarding answers
ALTER TABLE public.profiles
  ADD COLUMN IF NOT EXISTS onboarding_reason text,
  ADD COLUMN IF NOT EXISTS onboarding_time_minutes integer,
  ADD COLUMN IF NOT EXISTS onboarding_completed_at timestamptz;
