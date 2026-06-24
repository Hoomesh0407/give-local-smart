import { supabase } from '@/integrations/supabase/client';

export async function autoMatchForDonation(d: { id: string }) {
  const { data, error } = await (supabase as any).rpc('auto_match_donation', { _donation_id: d.id });
  if (error) { console.error(error); return 0; }
  return Number(data ?? 0);
}

export async function autoMatchForRequest(r: { id: string }) {
  const { data, error } = await (supabase as any).rpc('auto_match_request', { _request_id: r.id });
  if (error) { console.error(error); return 0; }
  return Number(data ?? 0);
}
