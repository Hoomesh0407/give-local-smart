
ALTER FUNCTION public.touch_updated_at() SET search_path = public;

REVOKE EXECUTE ON FUNCTION public.has_role(UUID, public.app_role) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.has_role(UUID, public.app_role) TO authenticated, service_role;

REVOKE EXECUTE ON FUNCTION public.handle_new_user() FROM PUBLIC, anon, authenticated;
REVOKE EXECUTE ON FUNCTION public.touch_updated_at() FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.touch_updated_at() TO authenticated, service_role;

DROP POLICY "notifs_insert" ON public.notifications;
CREATE POLICY "notifs_insert_self" ON public.notifications FOR INSERT TO authenticated WITH CHECK (auth.uid() = user_id);

DROP POLICY "contact_insert" ON public.contact_messages;
CREATE POLICY "contact_insert_anon" ON public.contact_messages FOR INSERT TO anon WITH CHECK (char_length(message) BETWEEN 1 AND 2000 AND char_length(email) BETWEEN 3 AND 255);
CREATE POLICY "contact_insert_auth" ON public.contact_messages FOR INSERT TO authenticated WITH CHECK (char_length(message) BETWEEN 1 AND 2000 AND char_length(email) BETWEEN 3 AND 255);
