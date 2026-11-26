import { describe, expect, it } from 'vitest';
import { computeMatchScore, type ScoreInput } from './matching';

const baseline: ScoreInput = {
  sameCategory: true,
  distanceKm: 5,
  maxRadiusKm: 10,
  urgency: 'normal',
  donorTrust: 50,
  receiverTrust: 50,
  donorVerified: false,
  receiverVerified: false,
};

describe('suggested match scoring', () => {
  it('rejects items from different categories', () => {
    expect(computeMatchScore({ ...baseline, sameCategory: false })).toBe(0);
  });

  it('scores a nearer match above an otherwise identical farther match', () => {
    expect(computeMatchScore({ ...baseline, distanceKm: 0 })).toBe(85);
    expect(computeMatchScore({ ...baseline, distanceKm: 10 })).toBe(30);
  });

  it('raises the score for urgent requests', () => {
    expect(computeMatchScore({ ...baseline, urgency: 'normal' })).toBe(58);
    expect(computeMatchScore({ ...baseline, urgency: 'high' })).toBe(66);
  });

  it('rewards higher trust and verified profiles', () => {
    expect(computeMatchScore({ ...baseline })).toBe(58);
    expect(computeMatchScore({ ...baseline, donorTrust: 100, receiverTrust: 100 })).toBe(73);
    expect(computeMatchScore({ ...baseline, donorVerified: true, receiverVerified: true })).toBe(68);
  });
});