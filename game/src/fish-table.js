// The fish of Lantern Cove: nine original species, each with its own
// colours, pattern, size band and temper. Which one bites depends on
// the spot, the time of day, how deep the bait hangs, and the lure —
// so choosing where and when to cast is the game, not just waiting.

import { pickWeighted, randRange } from './random.js';

// depth: 0 = just under the surface, 1 = near the sand.
// fight: how hard it pulls. valuePerKg: coins the shop pays.
export const SPECIES = [
  { id: 'sardine', name: 'Silver Sardine', body: '#cfe8f2', belly: '#ffffff', fin: '#7fb6c9', pattern: 'plain', minCm: 14, maxCm: 24, kgPerCm: 0.004, valuePerKg: 60, fight: 0.5, depth: 0.2, spots: { pier: 10, rocks: 4, reeds: 6 }, times: { morning: 10, noon: 8, golden: 6, dusk: 3 }, rare: 0 },
  { id: 'perch', name: 'Lantern Perch', body: '#ffb347', belly: '#ffe6b8', fin: '#e07b2a', pattern: 'stripes', minCm: 22, maxCm: 38, kgPerCm: 0.011, valuePerKg: 85, fight: 0.8, depth: 0.4, spots: { pier: 9, rocks: 5, reeds: 7 }, times: { morning: 8, noon: 7, golden: 10, dusk: 5 }, rare: 0 },
  { id: 'mackerel', name: 'Striped Mackerel', body: '#3e9db8', belly: '#dff6fb', fin: '#1d6f8a', pattern: 'stripes', minCm: 28, maxCm: 46, kgPerCm: 0.013, valuePerKg: 95, fight: 1.0, depth: 0.35, spots: { pier: 6, rocks: 9, reeds: 2 }, times: { morning: 9, noon: 9, golden: 5, dusk: 3 }, rare: 0 },
  { id: 'carp', name: 'Reed Carp', body: '#d9a441', belly: '#f7e3ae', fin: '#a9741f', pattern: 'scales', minCm: 34, maxCm: 58, kgPerCm: 0.02, valuePerKg: 80, fight: 1.1, depth: 0.7, spots: { pier: 3, rocks: 2, reeds: 11 }, times: { morning: 6, noon: 8, golden: 8, dusk: 5 }, rare: 0 },
  { id: 'bass', name: 'Cove Bass', body: '#5f9e6e', belly: '#e4f2d8', fin: '#356b45', pattern: 'spots', minCm: 36, maxCm: 62, kgPerCm: 0.021, valuePerKg: 120, fight: 1.3, depth: 0.55, spots: { pier: 5, rocks: 8, reeds: 5 }, times: { morning: 7, noon: 5, golden: 9, dusk: 6 }, rare: 1 },
  { id: 'snapper', name: 'Coral Snapper', body: '#ff7a6b', belly: '#ffd9c9', fin: '#d94f3d', pattern: 'plain', minCm: 32, maxCm: 54, kgPerCm: 0.019, valuePerKg: 150, fight: 1.25, depth: 0.65, spots: { pier: 2, rocks: 10, reeds: 1 }, times: { morning: 5, noon: 8, golden: 7, dusk: 4 }, rare: 1 },
  { id: 'eel', name: 'Moon Eel', body: '#8f7fd4', belly: '#e3dcff', fin: '#5d4ba8', pattern: 'spots', minCm: 48, maxCm: 84, kgPerCm: 0.014, valuePerKg: 170, fight: 1.45, depth: 0.85, spots: { pier: 1, rocks: 6, reeds: 4 }, times: { morning: 1, noon: 1, golden: 4, dusk: 11 }, rare: 2 },
  { id: 'koi', name: 'Golden Koi', body: '#ffc93d', belly: '#fff3c4', fin: '#f08c1e', pattern: 'spots', minCm: 40, maxCm: 66, kgPerCm: 0.022, valuePerKg: 320, fight: 1.5, depth: 0.5, spots: { pier: 1, rocks: 1, reeds: 5 }, times: { morning: 4, noon: 3, golden: 7, dusk: 3 }, rare: 3 },
  { id: 'tuna', name: 'Lantern Tuna', body: '#2e6fb7', belly: '#d8ecff', fin: '#173f6e', pattern: 'stripes', minCm: 70, maxCm: 118, kgPerCm: 0.045, valuePerKg: 210, fight: 1.9, depth: 0.8, spots: { pier: 0, rocks: 5, reeds: 0 }, times: { morning: 6, noon: 4, golden: 6, dusk: 2 }, rare: 3 },
];

export function speciesById(id) {
  return SPECIES.find((s) => s.id === id) || SPECIES[0];
}

// Roll the fish that is about to bite. Depth match matters: bait hung
// near a species' favourite depth is far more likely to meet it, and a
// better lure quietly multiplies the rare rows.
export function rollBitingFish(rng, spotId, timeId, baitDepth, lureLevel) {
  const species = pickWeighted(rng, SPECIES, (s) => {
    const spotW = s.spots[spotId] ?? 0;
    const timeW = s.times[timeId] ?? 0;
    if (spotW <= 0 || timeW <= 0) return 0;
    const depthGap = Math.abs(s.depth - baitDepth);
    const depthW = Math.max(0.12, 1 - depthGap * 1.5);
    const lureW = 1 + s.rare * lureLevel * 0.55;
    return spotW * timeW * depthW * lureW;
  });
  return makeCatch(rng, species);
}

// A fish with a size: length rolls inside the species band (big ones
// are rarer), weight follows length, value follows weight.
export function makeCatch(rng, species, fixedCm) {
  const t = fixedCm ? 0.5 : Math.pow(rng(), 1.35);
  const cm = fixedCm || Math.round(species.minCm + (species.maxCm - species.minCm) * t);
  const kg = Math.max(0.05, Math.round(cm * species.kgPerCm * (0.9 + rng() * 0.25) * 10) / 10);
  const value = Math.max(3, Math.round(kg * species.valuePerKg));
  return { speciesId: species.id, name: species.name, cm, kg, value, fight: species.fight };
}

export function ambientFish(rng, count) {
  const school = [];
  for (let i = 0; i < count; i++) {
    school.push({
      x: randRange(rng, 430, 1240),
      y: randRange(rng, 400, 640),
      size: randRange(rng, 26, 54),
      speed: randRange(rng, 8, 26) * (rng() < 0.5 ? -1 : 1),
      hue: ['#9fd8e8', '#ffd9a0', '#b8e6c9', '#ffc4b8'][i % 4],
      phase: rng() * Math.PI * 2,
    });
  }
  return school;
}
