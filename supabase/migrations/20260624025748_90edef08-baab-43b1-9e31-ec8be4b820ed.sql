
-- Add email column to profiles for contact reveal
ALTER TABLE public.profiles ADD COLUMN IF NOT EXISTS email TEXT;

-- Backfill emails from auth.users
UPDATE public.profiles p SET email = u.email FROM auth.users u WHERE p.id = u.id AND p.email IS NULL;

-- Update handle_new_user to include email
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $$
BEGIN
  INSERT INTO public.profiles (id, full_name, email, preferred_language)
  VALUES (NEW.id, COALESCE(NEW.raw_user_meta_data->>'full_name', ''), NEW.email, COALESCE(NEW.raw_user_meta_data->>'preferred_language','en'));
  INSERT INTO public.user_roles (user_id, role) VALUES (NEW.id, 'user');
  RETURN NEW;
END $$;

-- Ensure trigger exists on auth.users
DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

-- Tighten profile reads: hide sensitive fields from public/anon.
-- Drop the open SELECT policy and replace with a safe public view + authenticated full read of own row.
DROP POLICY IF EXISTS profiles_select ON public.profiles;

-- Public can only see non-sensitive fields via a dedicated view; but to keep client code simple,
-- restrict direct table reads to: own row, OR rows the user has a mutually-accepted match with, OR admin.
CREATE POLICY profiles_select_self ON public.profiles
  FOR SELECT TO authenticated
  USING (
    auth.uid() = id
    OR public.has_role(auth.uid(), 'admin')
    OR EXISTS (
      SELECT 1 FROM public.matches m
      WHERE m.status = 'mutual_accepted'
        AND (
          (m.donor_id = auth.uid() AND m.receiver_id = profiles.id)
          OR (m.receiver_id = auth.uid() AND m.donor_id = profiles.id)
        )
    )
  );

-- Public-safe view exposing only display fields (no email/phone) for feed/listings
CREATE OR REPLACE VIEW public.public_profiles AS
  SELECT id, full_name, avatar_url, city, state, trust_score, total_donations, total_received
  FROM public.profiles;

GRANT SELECT ON public.public_profiles TO anon, authenticated;

-- Restrict donations/requests precise coordinates to authenticated users only
DROP POLICY IF EXISTS donations_select ON public.donations;
CREATE POLICY donations_select_auth ON public.donations
  FOR SELECT TO authenticated USING (true);

DROP POLICY IF EXISTS requests_select ON public.requests;
CREATE POLICY requests_select_auth ON public.requests
  FOR SELECT TO authenticated USING (true);

-- Security definer RPC: reveal contact for a match only when both accepted
CREATE OR REPLACE FUNCTION public.get_match_contact(_match_id uuid)
RETURNS TABLE(id uuid, full_name text, email text, phone text, city text, state text, avatar_url text, bio text, trust_score int)
LANGUAGE plpgsql
STABLE SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  m RECORD;
  other_id uuid;
BEGIN
  SELECT * INTO m FROM public.matches WHERE matches.id = _match_id;
  IF m IS NULL THEN RETURN; END IF;
  IF auth.uid() <> m.donor_id AND auth.uid() <> m.receiver_id THEN RETURN; END IF;
  IF NOT (m.donor_accepted AND m.receiver_accepted) THEN RETURN; END IF;
  other_id := CASE WHEN auth.uid() = m.donor_id THEN m.receiver_id ELSE m.donor_id END;
  RETURN QUERY
    SELECT p.id, p.full_name, p.email, p.phone, p.city, p.state, p.avatar_url, p.bio, p.trust_score
    FROM public.profiles p WHERE p.id = other_id;
END $$;

GRANT EXECUTE ON FUNCTION public.get_match_contact(uuid) TO authenticated;
