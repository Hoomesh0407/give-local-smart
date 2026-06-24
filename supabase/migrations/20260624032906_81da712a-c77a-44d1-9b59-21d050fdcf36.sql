
REVOKE UPDATE ON public.profiles FROM authenticated;
GRANT UPDATE (full_name, phone, bio, city, state, is_donor, is_receiver, avatar_url, preferred_language) ON public.profiles TO authenticated;
GRANT ALL ON public.profiles TO service_role;
