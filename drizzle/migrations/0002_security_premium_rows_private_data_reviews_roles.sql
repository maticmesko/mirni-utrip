DROP POLICY "content public read" ON public.content_items;

CREATE POLICY "content free read" ON public.content_items
  FOR SELECT TO anon, authenticated
  USING (is_premium = false);

CREATE POLICY "content premium read" ON public.content_items
  FOR SELECT TO authenticated
  USING (
    public.has_role((SELECT auth.uid()), 'admin'::public.app_role)
    OR EXISTS (
      SELECT 1 FROM public.subscriptions s
      WHERE s.user_id = (SELECT auth.uid())
        AND (
          s.plan_type = 'lifetime'
          OR (s.plan_type = 'premium_monthly' AND s.status = 'active' AND (s.expires_at IS NULL OR s.expires_at > now()))
        )
    )
  );

DROP POLICY "profiles self view" ON public.profiles;
CREATE POLICY "profiles self view" ON public.profiles
  FOR SELECT TO authenticated
  USING (auth.uid() = user_id);

DROP POLICY "sub self view" ON public.subscriptions;
CREATE POLICY "sub self view" ON public.subscriptions
  FOR SELECT TO authenticated
  USING (auth.uid() = user_id);

CREATE OR REPLACE FUNCTION public.has_role(_user_id uuid, _role public.app_role)
RETURNS boolean
LANGUAGE sql
STABLE SECURITY DEFINER
SET search_path TO 'public'
AS $$
  SELECT EXISTS (
    SELECT 1 FROM public.user_roles
    WHERE user_id = _user_id AND role = _role
      AND (_user_id = auth.uid() OR auth.role() = 'service_role')
  )
$$;
REVOKE EXECUTE ON FUNCTION public.has_role(uuid, public.app_role) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.has_role(uuid, public.app_role) TO authenticated, service_role;

REVOKE INSERT ON public.reviews FROM anon, authenticated;
GRANT INSERT (user_id, rating, comment, display_name, place, consent_public) ON public.reviews TO authenticated;