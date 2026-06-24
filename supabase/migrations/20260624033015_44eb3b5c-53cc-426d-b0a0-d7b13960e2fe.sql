
-- Remove direct UPDATE access; route all state changes through RPCs
REVOKE UPDATE ON public.matches FROM authenticated;
GRANT ALL ON public.matches TO service_role;

-- Accept a match: only the caller's own acceptance flag is set; status derived server-side
CREATE OR REPLACE FUNCTION public.accept_match(_match_id uuid)
RETURNS public.matches
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE m public.matches; new_status match_status; notify_id uuid;
BEGIN
  SELECT * INTO m FROM public.matches WHERE id = _match_id FOR UPDATE;
  IF m IS NULL THEN RAISE EXCEPTION 'match_not_found'; END IF;
  IF auth.uid() IS NULL OR (auth.uid() <> m.donor_id AND auth.uid() <> m.receiver_id) THEN
    RAISE EXCEPTION 'not_authorized';
  END IF;
  IF m.status = 'rejected' THEN RAISE EXCEPTION 'match_rejected'; END IF;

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

  notify_id := CASE WHEN auth.uid() = m.donor_id THEN m.receiver_id ELSE m.donor_id END;
  INSERT INTO public.notifications(user_id, title, body, type, link)
  VALUES (notify_id, 'Match accepted', 'The other party accepted the match', 'match', '/matches/' || m.id::text);

  RETURN m;
END $$;

REVOKE ALL ON FUNCTION public.accept_match(uuid) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.accept_match(uuid) TO authenticated;

-- Reject a match: only a participant can set status to rejected
CREATE OR REPLACE FUNCTION public.reject_match(_match_id uuid)
RETURNS public.matches
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE m public.matches;
BEGIN
  SELECT * INTO m FROM public.matches WHERE id = _match_id FOR UPDATE;
  IF m IS NULL THEN RAISE EXCEPTION 'match_not_found'; END IF;
  IF auth.uid() IS NULL OR (auth.uid() <> m.donor_id AND auth.uid() <> m.receiver_id) THEN
    RAISE EXCEPTION 'not_authorized';
  END IF;
  UPDATE public.matches
     SET status = 'rejected', updated_at = now()
   WHERE id = _match_id
   RETURNING * INTO m;
  RETURN m;
END $$;

REVOKE ALL ON FUNCTION public.reject_match(uuid) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.reject_match(uuid) TO authenticated;
