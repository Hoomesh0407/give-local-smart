
-- Anonymous users may only read safe columns from profiles. Email/phone/bio stay private.
REVOKE SELECT ON public.profiles FROM anon;
GRANT SELECT (id, full_name, avatar_url, city, state, trust_score, total_donations, total_received, is_donor, is_receiver, preferred_language, created_at) ON public.profiles TO anon;
-- Authenticated keeps full SELECT (policy still gates rows).
GRANT SELECT ON public.profiles TO authenticated;
