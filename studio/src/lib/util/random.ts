/** Seeded, deterministic random numbers (never use Math.random in scenes). */
export function rng(seed: number) {
  let s = seed >>> 0 || 1;
  return () => { s = (Math.imul(s, 1664525) + 1013904223) >>> 0; return s / 4294967296; };
}
/** Smooth 1-D value noise in [-1, 1], deterministic for a given seed. */
export function noise1(seed: number) {
  const r = rng(seed); const pts = Array.from({ length: 256 }, () => r() * 2 - 1);
  return (x: number) => {
    const i = Math.floor(x), f = x - i, a = pts[((i % 256) + 256) % 256], b = pts[(((i + 1) % 256) + 256) % 256];
    const u = f * f * (3 - 2 * f); return a + (b - a) * u;
  };
}
export const clamp01 = (k: number) => Math.max(0, Math.min(1, k));
export const smoothstep = (k: number) => { k = clamp01(k); return k * k * (3 - 2 * k); };
export const easeInOutCubic = (k: number) => { k = clamp01(k); return k < 0.5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2; };
export const lerp = (a: number, b: number, k: number) => a + (b - a) * k;
