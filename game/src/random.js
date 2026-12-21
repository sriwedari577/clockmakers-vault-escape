// Deterministic seeded random for wallpaper stars and book spines, so every render of a
// staged screenshot scene is identical. Gameplay itself never depends on chance.
export function makeRandom(seed = 1) {
  let s = (seed * 2654435761) >>> 0 || 1;
  return () => { s ^= s << 13; s ^= s >>> 17; s ^= s << 5; s >>>= 0; return s / 4294967296; };
}
