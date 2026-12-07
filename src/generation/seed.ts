export function seededRandom(seed: string): () => number {
  let state = 2166136261;
  for (const char of seed) state = Math.imul(state ^ char.charCodeAt(0), 16777619);
  return () => {
    state = (state + 0x6d2b79f5) | 0;
    let t = Math.imul(state ^ (state >>> 15), state | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
export function campaignDifficulty(chapter: number, level: number): number {
  if (!Number.isInteger(chapter) || chapter < 1 || chapter > 5 || !Number.isInteger(level) || level < 1 || level > 7) throw new RangeError('Invalid campaign slot');
  return chapter + level - 1;
}
export type SeedMetrics = { safety: number; pacing: number; variety: number; difficulty: number; placement: number };
export function scoreSeed(metrics: SeedMetrics, valid: boolean): number | null {
  if (!valid) return null;
  if (Object.values(metrics).some(v => !Number.isFinite(v) || v < 0 || v > 10)) throw new RangeError('Invalid metric');
  return Math.round((metrics.safety * .25 + metrics.pacing * .2 + metrics.variety * .2 + metrics.difficulty * .2 + metrics.placement * .15) * 100) / 100;
}
