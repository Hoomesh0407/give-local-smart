CREATE OR REPLACE FUNCTION public.accept_match(_match_id uuid)
RETURNS public.matches
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $function$
DECLARE
  m public.matches;
  new_status public.match_status;
  notify_id uuid;
BEGIN
  SELECT * INTO m FROM public.matches WHERE id = _match_id FOR UPDATE;
  IF m.id IS NULL THEN RAISE EXCEPTION 'match_not_found'; END IF;
  IF auth.uid() IS NULL OR (auth.uid() <> m.donor_id AND auth.uid() <> m.receiver_id) THEN
    RAISE EXCEPTION 'not_authorized';
  END IF;
  IF m.status = 'rejected' THEN RAISE EXCEPTION 'match_rejected'; END IF;

  PERFORM 1 FROM public.donations
    WHERE id = m.donation_id AND donor_id = m.donor_id AND status = 'available'
    FOR UPDATE;
  IF NOT FOUND THEN RAISE EXCEPTION 'donation_unavailable'; END IF;

  PERFORM 1 FROM public.requests
    WHERE id = m.request_id AND receiver_id = m.receiver_id AND status = 'open'
    FOR UPDATE;
  IF NOT FOUND THEN RAISE EXCEPTION 'request_unavailable'; END IF;

  IF auth.uid() = m.donor_id THEN
    m.donor_accepted := true;
  ELSE
    m.receiver_accepted := true;
  END IF;

  IF m.donor_accepted AND m.receiver_accepted THEN
    new_status := 'mutual_accepted';
  ELSIF m.donor_accepted THEN
    new_status := 'donor_accepted';
  ELSIF m.receiver_accepted THEN
    new_status := 'receiver_accepted';
  ELSE
    new_status := m.status;
  END IF;

  UPDATE public.matches
     SET donor_accepted = m.donor_accepted,
         receiver_accepted = m.receiver_accepted,
         status = new_status,
         updated_at = now()
   WHERE id = _match_id
   RETURNING * INTO m;

  IF m.status = 'mutual_accepted' THEN
    UPDATE public.donations SET status = 'matched', updated_at = now()
      WHERE id = m.donation_id AND donor_id = m.donor_id AND status = 'available';
    UPDATE public.requests SET status = 'matched', updated_at = now()
      WHERE id = m.request_id AND receiver_id = m.receiver_id AND status = 'open';
  END IF;

  notify_id := CASE WHEN auth.uid() = m.donor_id THEN m.receiver_id ELSE m.donor_id END;
  INSERT INTO public.notifications(user_id, title, body, type, link)
  VALUES (notify_id, 'Match accepted', 'The other party accepted the match', 'match', '/matches/' || m.id::text);

  RETURN m;
END;
$function$;