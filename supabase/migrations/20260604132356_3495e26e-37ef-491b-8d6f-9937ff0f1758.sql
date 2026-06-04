
DROP POLICY IF EXISTS "leads anon insert" ON public.leads;
DROP POLICY IF EXISTS "leads anon update" ON public.leads;
REVOKE INSERT, UPDATE ON public.leads FROM anon;
REVOKE INSERT, UPDATE, DELETE ON public.leads FROM authenticated;
-- only admin can SELECT (already in place); writes go through service_role via server fn
