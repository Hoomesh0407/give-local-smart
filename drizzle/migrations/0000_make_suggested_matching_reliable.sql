CREATE UNIQUE INDEX IF NOT EXISTS matches_unique_donation_request
ON public.matches (donation_id, request_id)
WHERE donation_id IS NOT NULL AND request_id IS NOT NULL;

CREATE OR REPLACE FUNCTION public.auto_match_donation(_donation_id uuid)
RETURNS integer
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $function$
DECLARE
  d RECORD;
  r RECORD;
  dist double precision;
  maxr double precision;
  trust_factor double precision;
  urgency_weight double precision;
  score integer;
  new_match_id uuid;
  created integer := 0;
BEGIN
  SELECT donation.*, COALESCE(profile.trust_score, 50)::double precision AS donor_trust,
         COALESCE(profile.email_verified, false) AS donor_verified
  INTO d
  FROM public.donations AS donation
  LEFT JOIN public.profiles AS profile ON profile.id = donation.donor_id
  WHERE donation.id = _donation_id;

  IF d.id IS NULL OR d.donor_id <> auth.uid() OR d.status <> 'available' THEN
    RETURN 0;
  END IF;

  FOR r IN
    SELECT request.*, COALESCE(profile.trust_score, 50)::double precision AS receiver_trust,
           COALESCE(profile.email_verified, false) AS receiver_verified
    FROM public.requests AS request
    LEFT JOIN public.profiles AS profile ON profile.id = request.receiver_id
    WHERE request.status = 'open'
      AND request.category = d.category
      AND request.receiver_id <> d.donor_id
  LOOP
    maxr := LEAST(GREATEST(COALESCE(d.radius_km, 5), 1), GREATEST(COALESCE(r.radius_km, 5), 1));
    dist := 6371.0 * 2 * ASIN(SQRT(LEAST(1::double precision, GREATEST(0::double precision,
      POWER(SIN(RADIANS(r.lat - d.lat) / 2), 2)
      + COS(RADIANS(d.lat)) * COS(RADIANS(r.lat)) * POWER(SIN(RADIANS(r.lng - d.lng) / 2), 2)
    ))));
    IF dist > maxr THEN CONTINUE; END IF;

    trust_factor := (LEAST(100::double precision, GREATEST(0::double precision, COALESCE(d.donor_trust, 50)))
      + LEAST(100::double precision, GREATEST(0::double precision, COALESCE(r.receiver_trust, 50)))) / 200.0;
    urgency_weight := CASE r.urgency
      WHEN 'low' THEN 0.85
      WHEN 'normal' THEN 1.0
      WHEN 'high' THEN 1.15
      WHEN 'critical' THEN 1.3
      ELSE 1.0
    END;
    score := LEAST(100, ROUND((0.55 * GREATEST(0::double precision, 1 - dist / GREATEST(maxr, 1))
      + 0.30 * trust_factor + 0.15) * urgency_weight * 100
      + CASE WHEN d.donor_verified THEN 5 ELSE 0 END
      + CASE WHEN r.receiver_verified THEN 5 ELSE 0 END)::integer);

    new_match_id := NULL;
    INSERT INTO public.matches (donation_id, request_id, donor_id, receiver_id, score, distance_km, initiated_by, status)
    VALUES (d.id, r.id, d.donor_id, r.receiver_id, score, dist, d.donor_id, 'pending')
    ON CONFLICT (donation_id, request_id)
      WHERE donation_id IS NOT NULL AND request_id IS NOT NULL
      DO NOTHING
    RETURNING id INTO new_match_id;

    IF new_match_id IS NULL THEN CONTINUE; END IF;

    INSERT INTO public.notifications (user_id, title, body, type) VALUES
      (r.receiver_id, 'New match found', d.title || ' matches your request "' || r.title || '" (' || ROUND(dist::numeric, 1) || ' km)', 'match'),
      (d.donor_id, 'Your donation matched a request', d.title || ' -> ' || r.title || ' (' || ROUND(dist::numeric, 1) || ' km)', 'match');
    created := created + 1;
  END LOOP;

  RETURN created;
END;
$function$;

CREATE OR REPLACE FUNCTION public.auto_match_request(_request_id uuid)
RETURNS integer
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $function$
DECLARE
  r RECORD;
  d RECORD;
  dist double precision;
  maxr double precision;
  trust_factor double precision;
  urgency_weight double precision;
  score integer;
  new_match_id uuid;
  created integer := 0;
BEGIN
  SELECT request.*, COALESCE(profile.trust_score, 50)::double precision AS receiver_trust,
         COALESCE(profile.email_verified, false) AS receiver_verified
  INTO r
  FROM public.requests AS request
  LEFT JOIN public.profiles AS profile ON profile.id = request.receiver_id
  WHERE request.id = _request_id;

  IF r.id IS NULL OR r.receiver_id <> auth.uid() OR r.status <> 'open' THEN
    RETURN 0;
  END IF;

  FOR d IN
    SELECT donation.*, COALESCE(profile.trust_score, 50)::double precision AS donor_trust,
           COALESCE(profile.email_verified, false) AS donor_verified
    FROM public.donations AS donation
    LEFT JOIN public.profiles AS profile ON profile.id = donation.donor_id
    WHERE donation.status = 'available'
      AND donation.category = r.category
      AND donation.donor_id <> r.receiver_id
  LOOP
    maxr := LEAST(GREATEST(COALESCE(d.radius_km, 5), 1), GREATEST(COALESCE(r.radius_km, 5), 1));
    dist := 6371.0 * 2 * ASIN(SQRT(LEAST(1::double precision, GREATEST(0::double precision,
      POWER(SIN(RADIANS(r.lat - d.lat) / 2), 2)
      + COS(RADIANS(d.lat)) * COS(RADIANS(r.lat)) * POWER(SIN(RADIANS(r.lng - d.lng) / 2), 2)
    ))));
    IF dist > maxr THEN CONTINUE; END IF;

    trust_factor := (LEAST(100::double precision, GREATEST(0::double precision, COALESCE(d.donor_trust, 50)))
      + LEAST(100::double precision, GREATEST(0::double precision, COALESCE(r.receiver_trust, 50)))) / 200.0;
    urgency_weight := CASE r.urgency
      WHEN 'low' THEN 0.85
      WHEN 'normal' THEN 1.0
      WHEN 'high' THEN 1.15
      WHEN 'critical' THEN 1.3
      ELSE 1.0
    END;
    score := LEAST(100, ROUND((0.55 * GREATEST(0::double precision, 1 - dist / GREATEST(maxr, 1))
      + 0.30 * trust_factor + 0.15) * urgency_weight * 100
      + CASE WHEN d.donor_verified THEN 5 ELSE 0 END
      + CASE WHEN r.receiver_verified THEN 5 ELSE 0 END)::integer);

    new_match_id := NULL;
    INSERT INTO public.matches (donation_id, request_id, donor_id, receiver_id, score, distance_km, initiated_by, status)
    VALUES (d.id, r.id, d.donor_id, r.receiver_id, score, dist, r.receiver_id, 'pending')
    ON CONFLICT (donation_id, request_id)
      WHERE donation_id IS NOT NULL AND request_id IS NOT NULL
      DO NOTHING
    RETURNING id INTO new_match_id;

    IF new_match_id IS NULL THEN CONTINUE; END IF;

    INSERT INTO public.notifications (user_id, title, body, type) VALUES
      (d.donor_id, 'New request matches your donation', r.title || ' matches "' || d.title || '" (' || ROUND(dist::numeric, 1) || ' km)', 'match'),
      (r.receiver_id, 'We found a donation for you', d.title || ' (' || ROUND(dist::numeric, 1) || ' km)', 'match');
    created := created + 1;
  END LOOP;

  RETURN created;
END;
$function$;