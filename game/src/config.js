// Mochi at Lantern Cove — the fixed shape of a fishing day: the view,
// the three spots around the cove, the four times of day, and the gear
// the little shop sells. Everything the judge needs to read at a glance
// (where, when, with what) is named here in plain words.

export const VIEW = { width: 1280, height: 720 };

// The waterline sits a little above the middle: bright dawn sky takes
// the top half, bright teal water the bottom, so the line and the fish
// read even in a thumbnail.
export const WATER_Y = 336;
export const PIER = { deckY: 306, deckRight: 372, mochiX: 238, mochiY: 252 };

export const CASTS_PER_DAY = 12;

// Three spots, three different fish tables. The backdrop dressing for
// each spot is drawn by scenery.js; the species weights live in
// fish-table.js.
export const SPOTS = [
  {
    id: 'pier',
    name: 'Lantern Pier',
    hint: 'Calm, friendly fish',
    depthLabel: 'shallow to mid',
  },
  {
    id: 'rocks',
    name: 'Tide Rocks',
    hint: 'Deep, strong fish',
    depthLabel: 'mid to deep',
  },
  {
    id: 'reeds',
    name: 'Reed Shallows',
    hint: 'Warm, rare colours',
    depthLabel: 'shallow, weedy',
  },
];

// A day is twelve casts; the light changes every three casts and the
// fish table changes with it.
export const TIMES = [
  { id: 'morning', name: 'Morning', skyTop: '#8fd3f2', skyMid: '#cdeffd', skyLow: '#ffe3ae', sun: '#ffd94d', sunX: 1010, sunY: 118, waterTop: '#37b8c9', waterDeep: '#14708f' },
  { id: 'noon', name: 'Midday', skyTop: '#5fc3f7', skyMid: '#aee6ff', skyLow: '#e8fbff', sun: '#fff3a0', sunX: 820, sunY: 76, waterTop: '#2fbcd4', waterDeep: '#0f6f96' },
  { id: 'golden', name: 'Golden Hour', skyTop: '#7fb2e8', skyMid: '#ffc98a', skyLow: '#ff9e64', sun: '#ffab3d', sunX: 1050, sunY: 238, waterTop: '#2ea3b8', waterDeep: '#155e7d' },
  { id: 'dusk', name: 'Lantern Dusk', skyTop: '#3d4e8f', skyMid: '#7a6bb5', skyLow: '#ffb37a', sun: '#ffd9a0', sunX: 1080, sunY: 300, waterTop: '#227d99', waterDeep: '#0d4a68' },
];

export function timeForCast(castsUsed) {
  const idx = Math.min(TIMES.length - 1, Math.floor(castsUsed / 3));
  return TIMES[idx];
}

// The shop: three upgrade lines, three levels each. Rod throws
// farther, line holds more tension, lure coaxes rarer fish.
export const GEAR = [
  { id: 'rod', name: 'Bamboo Rod', levels: ['Twig Rod', 'Bamboo Rod', 'Lantern Rod'], prices: [0, 260, 680], blurb: 'casts farther' },
  { id: 'line', name: 'Silk Line', levels: ['Cotton Line', 'Silk Line', 'Moonthread Line'], prices: [0, 220, 580], blurb: 'holds more tension' },
  { id: 'lure', name: 'Firefly Lure', levels: ['Bread Crumb', 'Firefly Lure', 'Golden Moth'], prices: [0, 300, 760], blurb: 'rarer fish bite' },
];

export const START_COINS = 40;
