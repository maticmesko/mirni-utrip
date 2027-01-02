ALTER TABLE public.leads
  ADD COLUMN IF NOT EXISTS premium_interest text,
  ADD COLUMN IF NOT EXISTS premium_interest_at timestamptz;

ALTER TABLE public.subscriptions
  ADD COLUMN IF NOT EXISTS cancel_at_period_end boolean NOT NULL DEFAULT false,
  ADD COLUMN IF NOT EXISTS purchased_at timestamptz,
  ADD COLUMN IF NOT EXISTS withdrawal_requested_at timestamptz;

CREATE OR REPLACE FUNCTION public.vrni_caro(_user_id uuid) RETURNS void
LANGUAGE sql SECURITY DEFINER SET search_path = public AS $$
  UPDATE public.cara_usage SET messages = GREATEST(messages - 1, 0) WHERE user_id = _user_id AND day = current_date;
$$;
REVOKE ALL ON FUNCTION public.vrni_caro(uuid) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.vrni_caro(uuid) TO service_role;

UPDATE public.content_items SET category = 'meditacije' WHERE category = 'Meditacija';
UPDATE public.content_items SET category = 'dihalne-vaje' WHERE category = 'Dihanje';
UPDATE public.content_items SET category = 'spanje' WHERE category = 'Spanje';
UPDATE public.content_items SET category = 'zvoki' WHERE category = 'Zvoki';
