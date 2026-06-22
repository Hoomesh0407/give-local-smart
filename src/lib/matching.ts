// Haversine distance in km
export function distanceKm(lat1: number, lng1: number, lat2: number, lng2: number) {
  const R = 6371;
  const toRad = (d: number) => (d * Math.PI) / 180;
  const dLat = toRad(lat2 - lat1);
  const dLng = toRad(lng2 - lng1);
  const a = Math.sin(dLat / 2) ** 2 + Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLng / 2) ** 2;
  return 2 * R * Math.asin(Math.sqrt(a));
}

export interface ScoreInput {
  sameCategory: boolean;
  distanceKm: number;
  maxRadiusKm: number;
  urgency: 'low' | 'normal' | 'high' | 'critical';
  donorTrust: number; // 0-100
  receiverTrust: number;
  donorVerified: boolean;
  receiverVerified: boolean;
}

export function computeMatchScore(i: ScoreInput): number {
  if (!i.sameCategory) return 0;
  // Distance factor: 100 at 0km, 0 at maxRadius
  const distFactor = Math.max(0, 1 - i.distanceKm / Math.max(i.maxRadiusKm, 1));
  const urgencyWeight = { low: 0.85, normal: 1.0, high: 1.15, critical: 1.3 }[i.urgency];
  const trust = (i.donorTrust + i.receiverTrust) / 200; // 0..1
  const verifyBonus = (i.donorVerified ? 0.05 : 0) + (i.receiverVerified ? 0.05 : 0);
  const base = 0.55 * distFactor + 0.30 * trust + 0.15;
  return Math.min(100, Math.round(base * urgencyWeight * 100 + verifyBonus * 100));
}

export function trustBadge(score: number) {
  if (score >= 90) return 'legend';
  if (score >= 75) return 'hero';
  if (score >= 60) return 'champion';
  if (score >= 40) return 'helper';
  return 'newcomer';
}
