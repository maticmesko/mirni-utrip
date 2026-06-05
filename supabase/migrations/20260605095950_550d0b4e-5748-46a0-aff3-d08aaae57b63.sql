
-- 1. Subscriptions: restrict self-insert to free/active and no stripe fields
DROP POLICY IF EXISTS "sub self insert" ON public.subscriptions;
CREATE POLICY "sub self insert" ON public.subscriptions
  FOR INSERT TO authenticated
  WITH CHECK (
    auth.uid() = user_id
    AND plan_type = 'free'
    AND status = 'active'
    AND stripe_subscription_id IS NULL
    AND stripe_customer_id IS NULL
    AND expires_at IS NULL
  );

-- Also restrict self-update so users cannot escalate their own plan
DROP POLICY IF EXISTS "sub self update" ON public.subscriptions;
CREATE POLICY "sub self update" ON public.subscriptions
  FOR UPDATE TO authenticated
  USING (auth.uid() = user_id OR public.has_role(auth.uid(), 'admin'::app_role))
  WITH CHECK (
    public.has_role(auth.uid(), 'admin'::app_role)
    OR (
      auth.uid() = user_id
      AND plan_type = 'free'
      AND status = 'active'
      AND stripe_subscription_id IS NULL
      AND stripe_customer_id IS NULL
      AND expires_at IS NULL
    )
  );

-- 2. user_roles: only admins can write
CREATE POLICY "roles admin insert" ON public.user_roles
  FOR INSERT TO authenticated
  WITH CHECK (public.has_role(auth.uid(), 'admin'::app_role));

CREATE POLICY "roles admin update" ON public.user_roles
  FOR UPDATE TO authenticated
  USING (public.has_role(auth.uid(), 'admin'::app_role))
  WITH CHECK (public.has_role(auth.uid(), 'admin'::app_role));

CREATE POLICY "roles admin delete" ON public.user_roles
  FOR DELETE TO authenticated
  USING (public.has_role(auth.uid(), 'admin'::app_role));

-- 3. Revoke direct EXECUTE on has_role from app roles (still callable inside RLS as SECURITY DEFINER)
REVOKE EXECUTE ON FUNCTION public.has_role(uuid, app_role) FROM PUBLIC, anon, authenticated;
