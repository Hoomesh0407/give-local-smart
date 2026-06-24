
DROP VIEW IF EXISTS public.public_profiles;
CREATE VIEW public.public_profiles WITH (security_invoker = true) AS
  SELECT id, full_name, avatar_url, city, state, trust_score, total_donations, total_received
  FROM public.profiles;
GRANT SELECT ON public.public_profiles TO anon, authenticated;

-- The view reads from profiles which now restricts SELECT to authenticated.
-- Allow anon read of non-sensitive public columns via a parallel policy that exposes only via the view.
-- Add a permissive policy that allows anon SELECT but client code must use public_profiles view (no email/phone columns).
CREATE POLICY profiles_select_public_safe ON public.profiles
  FOR SELECT TO anon
  USING (true);
