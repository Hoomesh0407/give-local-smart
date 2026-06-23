import { supabase } from '@/integrations/supabase/client';
import { distanceKm, computeMatchScore } from './matching';

interface DonationRow {
  id: string; donor_id: string; category: string; title: string;
  lat: number; lng: number; radius_km: number;
}
interface RequestRow {
  id: string; receiver_id: string; category: string; title: string;
  lat: number; lng: number; radius_km: number; urgency: 'low' | 'normal' | 'high' | 'critical';
}

/** Called after a donation is created. Finds open requests in same category and within
 *  the larger of the two radii, creates match rows + notifications for both parties. */
export async function autoMatchForDonation(d: DonationRow) {
  const { data: reqs } = await supabase
    .from('requests')
    .select('*')
    .eq('status', 'open')
    .eq('category', d.category as any);
  if (!reqs?.length) return 0;

  const matches: any[] = [];
  const notifs: any[] = [];
  for (const r of reqs as any as RequestRow[]) {
    if (r.receiver_id === d.donor_id) continue;
    const dist = distanceKm(d.lat, d.lng, r.lat, r.lng);
    const maxR = Math.max(d.radius_km ?? 5, r.radius_km ?? 5);
    if (dist > maxR) continue;
    const score = computeMatchScore({
      sameCategory: true, distanceKm: dist, maxRadiusKm: maxR,
      urgency: r.urgency ?? 'normal', donorTrust: 60, receiverTrust: 60,
      donorVerified: true, receiverVerified: true,
    });
    matches.push({
      donation_id: d.id, request_id: r.id,
      donor_id: d.donor_id, receiver_id: r.receiver_id,
      score, distance_km: dist, initiated_by: d.donor_id,
      status: 'pending',
    });
    notifs.push(
      { user_id: r.receiver_id, title: 'New match found', body: `${d.title} matches your request "${r.title}" (${dist.toFixed(1)} km, score ${score})`, type: 'match' },
      { user_id: d.donor_id, title: 'Your donation matched a request', body: `${d.title} → ${r.title} (${dist.toFixed(1)} km, score ${score})`, type: 'match' },
    );
  }
  if (matches.length) {
    await supabase.from('matches').insert(matches);
    await supabase.from('notifications').insert(notifs);
  }
  return matches.length;
}

/** Called after a request is created. Finds available donations and creates matches. */
export async function autoMatchForRequest(r: RequestRow) {
  const { data: dons } = await supabase
    .from('donations')
    .select('*')
    .eq('status', 'available')
    .eq('category', r.category as any);
  if (!dons?.length) return 0;

  const matches: any[] = [];
  const notifs: any[] = [];
  for (const d of dons as any as DonationRow[]) {
    if (d.donor_id === r.receiver_id) continue;
    const dist = distanceKm(d.lat, d.lng, r.lat, r.lng);
    const maxR = Math.max(d.radius_km ?? 5, r.radius_km ?? 5);
    if (dist > maxR) continue;
    const score = computeMatchScore({
      sameCategory: true, distanceKm: dist, maxRadiusKm: maxR,
      urgency: r.urgency ?? 'normal', donorTrust: 60, receiverTrust: 60,
      donorVerified: true, receiverVerified: true,
    });
    matches.push({
      donation_id: d.id, request_id: r.id,
      donor_id: d.donor_id, receiver_id: r.receiver_id,
      score, distance_km: dist, initiated_by: r.receiver_id,
      status: 'pending',
    });
    notifs.push(
      { user_id: d.donor_id, title: 'New request matches your donation', body: `${r.title} matches "${d.title}" (${dist.toFixed(1)} km, score ${score})`, type: 'match' },
      { user_id: r.receiver_id, title: 'We found a donation for you', body: `${d.title} (${dist.toFixed(1)} km, score ${score})`, type: 'match' },
    );
  }
  if (matches.length) {
    await supabase.from('matches').insert(matches);
    await supabase.from('notifications').insert(notifs);
  }
  return matches.length;
}
