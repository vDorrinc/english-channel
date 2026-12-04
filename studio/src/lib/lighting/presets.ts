/**
 * Lighting presets: key (directional, shadows), fill (directional, no shadow),
 * rim (directional from behind for separation), hemisphere ambient, fog, sky.
 * Directions are vectors FROM the subject TOWARD the light (world space).
 */
export type LightPreset = {
  sky: number;                                     // background colour
  fog?: { color: number; density: number };        // exponential fog
  hemi: { sky: number; ground: number; intensity: number };
  key: { color: number; intensity: number; dir: [number, number, number]; shadow: boolean };
  fill: { color: number; intensity: number; dir: [number, number, number] };
  rim: { color: number; intensity: number; dir: [number, number, number] };
  exposure: number;                                // renderer.toneMappingExposure
};

export const LIGHTS: Record<string, LightPreset> = {
  /** bright overcast snow: soft key, cool fill, gentle rim */
  snowDay: {
    sky: 0xc9dff0, fog: { color: 0xd8e7f2, density: 0.022 },
    hemi: { sky: 0xffffff, ground: 0x9fb0c0, intensity: 0.85 },
    key: { color: 0xfff1de, intensity: 2.2, dir: [4, 6, 5], shadow: true },
    fill: { color: 0xbfd6ff, intensity: 0.55, dir: [-5, 2, 3] },
    rim: { color: 0xdbe8ff, intensity: 1.1, dir: [-2, 4, -6] },
    exposure: 1.0,
  },
  /** low warm sun, long shadows */
  goldenHour: {
    sky: 0xf0c49a, fog: { color: 0xf2caa4, density: 0.02 },
    hemi: { sky: 0xffe0c0, ground: 0x6a5a6a, intensity: 0.7 },
    key: { color: 0xffb070, intensity: 2.6, dir: [-6, 2.2, 3], shadow: true },
    fill: { color: 0x9fb4ff, intensity: 0.5, dir: [5, 2, 4] },
    rim: { color: 0xffd2a0, intensity: 1.6, dir: [-3, 3, -6] },
    exposure: 1.0,
  },
  /** moonlit night: cool, low ambient, strong blue rim */
  night: {
    sky: 0x0b1224, fog: { color: 0x0b1224, density: 0.035 },
    hemi: { sky: 0x6a7ab8, ground: 0x10101a, intensity: 0.45 },
    key: { color: 0x9fb6ff, intensity: 1.0, dir: [3, 6, -2], shadow: true },
    fill: { color: 0x324a8a, intensity: 0.3, dir: [-4, 2, 4] },
    rim: { color: 0x8fb0ff, intensity: 1.4, dir: [-2, 3, -6] },
    exposure: 1.05,
  },
  /** warm interior practicals */
  interior: {
    sky: 0x2a2a3a,
    hemi: { sky: 0xfff0dc, ground: 0x5a4a3a, intensity: 0.9 },
    key: { color: 0xffe2b8, intensity: 1.6, dir: [2, 5, 4], shadow: true },
    fill: { color: 0xc8d8ff, intensity: 0.4, dir: [-4, 2, 3] },
    rim: { color: 0xffd9a0, intensity: 0.9, dir: [-2, 3, -5] },
    exposure: 1.0,
  },
  /** brand studio: navy backdrop, amber rim (titles, end screens) */
  studio: {
    sky: 0x1f2f5e,
    hemi: { sky: 0xc9d8ff, ground: 0x1a2040, intensity: 0.9 },
    key: { color: 0xffe2bd, intensity: 2.2, dir: [2, 3, 4], shadow: false },
    fill: { color: 0x9fb4ff, intensity: 0.5, dir: [-4, 1, 3] },
    rim: { color: 0xffb347, intensity: 1.8, dir: [-1, 2, -4] },
    exposure: 1.0,
  },
};

/** Linear blend between two presets (for time-of-day changes inside a shot). */
export function mixPresets(a: LightPreset, b: LightPreset, k: number): LightPreset {
  const c = (x: number, y: number) => {
    const ar = (x >> 16) & 255, ag = (x >> 8) & 255, ab = x & 255, br = (y >> 16) & 255, bg = (y >> 8) & 255, bb = y & 255;
    return (Math.round(ar + (br - ar) * k) << 16) | (Math.round(ag + (bg - ag) * k) << 8) | Math.round(ab + (bb - ab) * k);
  };
  const n = (x: number, y: number) => x + (y - x) * k;
  const v = (x: number[], y: number[]) => x.map((q, i) => n(q, y[i])) as [number, number, number];
  return {
    sky: c(a.sky, b.sky),
    fog: a.fog && b.fog ? { color: c(a.fog.color, b.fog.color), density: n(a.fog.density, b.fog.density) } : a.fog,
    hemi: { sky: c(a.hemi.sky, b.hemi.sky), ground: c(a.hemi.ground, b.hemi.ground), intensity: n(a.hemi.intensity, b.hemi.intensity) },
    key: { color: c(a.key.color, b.key.color), intensity: n(a.key.intensity, b.key.intensity), dir: v(a.key.dir, b.key.dir), shadow: a.key.shadow },
    fill: { color: c(a.fill.color, b.fill.color), intensity: n(a.fill.intensity, b.fill.intensity), dir: v(a.fill.dir, b.fill.dir) },
    rim: { color: c(a.rim.color, b.rim.color), intensity: n(a.rim.intensity, b.rim.intensity), dir: v(a.rim.dir, b.rim.dir) },
    exposure: n(a.exposure, b.exposure),
  };
}
