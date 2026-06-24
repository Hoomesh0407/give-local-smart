
DROP POLICY IF EXISTS profiles_select_public_safe ON public.profiles;
REVOKE SELECT ON public.profiles FROM anon;
GRANT SELECT (id, full_name, avatar_url, city, state, trust_score, total_donations, total_received) ON public.profiles TO anon;

DROP POLICY IF EXISTS donations_select_auth ON public.donations;
DROP POLICY IF EXISTS requests_select_auth ON public.requests;

CREATE POLICY donations_select_scoped ON public.donations
  FOR SELECT TO authenticated
  USING (
    auth.uid() = donor_id
    OR public.has_role(auth.uid(), 'admin')
    OR EXISTS (SELECT 1 FROM public.matches m WHERE m.donation_id = donations.id AND (m.donor_id = auth.uid() OR m.receiver_id = auth.uid()))
  );

CREATE POLICY requests_select_scoped ON public.requests
  FOR SELECT TO authenticated
  USING (
    auth.uid() = receiver_id
    OR public.has_role(auth.uid(), 'admin')
    OR EXISTS (SELECT 1 FROM public.matches m WHERE m.request_id = requests.id AND (m.donor_id = auth.uid() OR m.receiver_id = auth.uid()))
  );

CREATE OR REPLACE FUNCTION public.get_donations_feed()
RETURNS TABLE(id uuid, donor_id uuid, title text, description text, category donation_category, quantity int, status donation_status, images text[], created_at timestamptz, radius_km int, city text, state text)
LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public
AS $$
  SELECT d.id, d.donor_id, d.title, d.description, d.category, d.quantity, d.status, d.images, d.created_at, d.radius_km, p.city, p.state
  FROM public.donations d
  LEFT JOIN public.profiles p ON p.id = d.donor_id
  WHERE d.status = 'available'
  ORDER BY d.created_at DESC
  LIMIT 200;
$$;

CREATE OR REPLACE FUNCTION public.get_requests_feed()
RETURNS TABLE(id uuid, receiver_id uuid, title text, description text, category donation_category, urgency urgency_level, status request_status, created_at timestamptz, radius_km int, city text, state text)
LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public
AS $$
  SELECT r.id, r.receiver_id, r.title, r.description, r.category, r.urgency, r.status, r.created_at, r.radius_km, p.city, p.state
  FROM public.requests r
  LEFT JOIN public.profiles p ON p.id = r.receiver_id
  WHERE r.status = 'open'
  ORDER BY r.created_at DESC
  LIMIT 200;
$$;

GRANT EXECUTE ON FUNCTION public.get_donations_feed() TO anon, authenticated;
GRANT EXECUTE ON FUNCTION public.get_requests_feed() TO anon, authenticated;

CREATE OR REPLACE FUNCTION public.auto_match_donation(_donation_id uuid)
RETURNS int LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE d RECORD; r RECORD; dist numeric; score int; maxr numeric; created int := 0;
BEGIN
  SELECT * INTO d FROM public.donations WHERE id = _donation_id;
  IF d IS NULL OR d.donor_id <> auth.uid() THEN RETURN 0; END IF;
  FOR r IN SELECT * FROM public.requests WHERE status = 'open' AND category = d.category AND receiver_id <> d.donor_id LOOP
    maxr := GREATEST(COALESCE(d.radius_km,5), COALESCE(r.radius_km,5));
    dist := 6371 * 2 * asin(sqrt(power(sin(radians(r.lat - d.lat)/2),2) + cos(radians(d.lat))*cos(radians(r.lat))*power(sin(radians(r.lng - d.lng)/2),2)));
    IF dist > maxr THEN CONTINUE; END IF;
    score := GREATEST(0, LEAST(100, 60 + (CASE r.urgency WHEN 'critical' THEN 20 WHEN 'high' THEN 10 WHEN 'normal' THEN 5 ELSE 0 END) + (20 - LEAST(20, (dist/maxr*20)::int))));
    INSERT INTO public.matches(donation_id, request_id, donor_id, receiver_id, score, distance_km, initiated_by, status)
    VALUES (d.id, r.id, d.donor_id, r.receiver_id, score, dist, d.donor_id, 'pending');
    INSERT INTO public.notifications(user_id, title, body, type) VALUES
      (r.receiver_id, 'New match found', d.title || ' matches your request "' || r.title || '" (' || round(dist::numeric,1) || ' km)', 'match'),
      (d.donor_id, 'Your donation matched a request', d.title || ' -> ' || r.title || ' (' || round(dist::numeric,1) || ' km)', 'match');
    created := created + 1;
  END LOOP;
  RETURN created;
END $$;

CREATE OR REPLACE FUNCTION public.auto_match_request(_request_id uuid)
RETURNS int LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE r RECORD; d RECORD; dist numeric; score int; maxr numeric; created int := 0;
BEGIN
  SELECT * INTO r FROM public.requests WHERE id = _request_id;
  IF r IS NULL OR r.receiver_id <> auth.uid() THEN RETURN 0; END IF;
  FOR d IN SELECT * FROM public.donations WHERE status = 'available' AND category = r.category AND donor_id <> r.receiver_id LOOP
    maxr := GREATEST(COALESCE(d.radius_km,5), COALESCE(r.radius_km,5));
    dist := 6371 * 2 * asin(sqrt(power(sin(radians(r.lat - d.lat)/2),2) + cos(radians(d.lat))*cos(radians(r.lat))*power(sin(radians(r.lng - d.lng)/2),2)));
    IF dist > maxr THEN CONTINUE; END IF;
    score := GREATEST(0, LEAST(100, 60 + (CASE r.urgency WHEN 'critical' THEN 20 WHEN 'high' THEN 10 WHEN 'normal' THEN 5 ELSE 0 END) + (20 - LEAST(20, (dist/maxr*20)::int))));
    INSERT INTO public.matches(donation_id, request_id, donor_id, receiver_id, score, distance_km, initiated_by, status)
    VALUES (d.id, r.id, d.donor_id, r.receiver_id, score, dist, r.receiver_id, 'pending');
    INSERT INTO public.notifications(user_id, title, body, type) VALUES
      (d.donor_id, 'New request matches your donation', r.title || ' matches "' || d.title || '" (' || round(dist::numeric,1) || ' km)', 'match'),
      (r.receiver_id, 'We found a donation for you', d.title || ' (' || round(dist::numeric,1) || ' km)', 'match');
    created := created + 1;
  END LOOP;
  RETURN created;
END $$;

GRANT EXECUTE ON FUNCTION public.auto_match_donation(uuid) TO authenticated;
GRANT EXECUTE ON FUNCTION public.auto_match_request(uuid) TO authenticated;

DROP POLICY IF EXISTS matches_insert ON public.matches;
CREATE POLICY matches_insert ON public.matches
  FOR INSERT TO authenticated
  WITH CHECK (
    donor_id <> receiver_id
    AND (
      (auth.uid() = donor_id
        AND EXISTS (SELECT 1 FROM public.donations d WHERE d.id = matches.donation_id AND d.donor_id = auth.uid())
        AND (matches.request_id IS NULL OR EXISTS (SELECT 1 FROM public.requests r WHERE r.id = matches.request_id AND r.receiver_id = matches.receiver_id)))
      OR
      (auth.uid() = receiver_id
        AND EXISTS (SELECT 1 FROM public.requests r WHERE r.id = matches.request_id AND r.receiver_id = auth.uid())
        AND EXISTS (SELECT 1 FROM public.donations d WHERE d.id = matches.donation_id AND d.donor_id = matches.donor_id))
    )
  );

DROP FUNCTION IF EXISTS public.get_match_contact(uuid);

DROP POLICY IF EXISTS media_public_read ON storage.objects;
CREATE POLICY media_auth_read ON storage.objects
  FOR SELECT TO authenticated
  USING (bucket_id IN ('donation-media','avatars'));

ALTER TABLE realtime.messages ENABLE ROW LEVEL SECURITY;
