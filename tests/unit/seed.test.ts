import { describe, expect, it } from 'vitest';
import { campaignDifficulty, scoreSeed, seededRandom } from '../../src/generation/seed';
describe('seed contracts', () => {
  it('repeats the same sequence', () => { const a = seededRandom('rio'); const b = seededRandom('rio'); expect(Array.from({length: 20}, a)).toEqual(Array.from({length: 20}, b)); });
  it('uses the campaign difficulty range', () => { expect(campaignDifficulty(1,1)).toBe(1); expect(campaignDifficulty(5,7)).toBe(11); });
  it('rejects invalid candidates before ranking', () => { const metrics = { safety: 10, pacing: 10, variety: 10, difficulty: 10, placement: 10 }; expect(scoreSeed(metrics, false)).toBeNull(); expect(scoreSeed(metrics, true)).toBe(10); });
});
