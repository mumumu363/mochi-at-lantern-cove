// The four screenshot scenes, staged through the game's own state so
// each frame is a real moment of play: the cover is mid-fight with a
// big tuna on a taut line, then spot choice, the catch card, and the
// shop with the day's log. Open game/?shot=cover (etc.) to see them.

import { speciesById } from './fish-table.js';

function seedLog(game) {
  const entries = [
    ['sardine', 21, 0.1, 6, 'Lantern Pier', 'Morning'],
    ['perch', 34, 0.4, 34, 'Lantern Pier', 'Morning'],
    ['mackerel', 41, 0.5, 48, 'Tide Rocks', 'Morning'],
    ['bass', 52, 1.1, 132, 'Tide Rocks', 'Midday'],
    ['carp', 47, 0.9, 72, 'Reed Shallows', 'Midday'],
    ['snapper', 45, 0.9, 135, 'Tide Rocks', 'Golden Hour'],
    ['koi', 58, 1.3, 416, 'Reed Shallows', 'Golden Hour'],
  ];
  game.log = entries.map(([speciesId, cm, kg, value, spotName, timeName]) => ({
    speciesId, name: speciesById(speciesId).name, cm, kg, value, spotName, timeName, record: false,
  }));
  game.coins = 40 + game.log.reduce((s, c) => s + c.value, 0);
  game.castsUsed = 7;
}

export function stageShot(game, scene) {
  if (scene === 'cover') {
    // Mid-fight: a Lantern Tuna surging, tension in the amber, the
    // log already holding seven counted fish.
    seedLog(game);
    game.spotIndex = 1;
    game.aimDepth = 0.8;
    game.phase = 'fight';
    game.fight = {
      fish: { speciesId: 'tuna', name: 'Lantern Tuna', cm: 96, kg: 4.3, value: 903, fight: 1.9 },
      x: 812, y: 468, distance: 0.55, stamina: 0.62, tension: 0.68,
      surge: 0.4, surgeWarn: 0, nextSurge: 2, wobble: 1.2,
    };
    game.splashes.push({ x: 700, y: 338, life: 0.75, big: true });
    game.ripples.push({ x: 700, y: 340, r: 44, life: 0.8 });
    game.message = 'Hooked! A Lantern Tuna! Hold to reel, ease off when it surges.';
    game.messageKind = 'good';
  } else if (scene === 'spots') {
    // Choosing where and how deep, charge half-full, arc previewed.
    seedLog(game);
    game.log = game.log.slice(0, 3);
    game.coins = 40 + game.log.reduce((s, c) => s + c.value, 0);
    game.castsUsed = 3;
    game.spotIndex = 2;
    game.aimDepth = 0.55;
    game.phase = 'charging';
    game.charge = 0.62;
    game.message = 'Charging the cast... release to throw!';
  } else if (scene === 'catch') {
    seedLog(game);
    game.spotIndex = 2;
    game.phase = 'caught';
    game.lastCatch = {
      speciesId: 'koi', name: 'Golden Koi', cm: 58, kg: 1.3, value: 416,
      spotName: 'Reed Shallows', timeName: 'Golden Hour', record: true,
    };
    game.splashes.push({ x: 430, y: 338, life: 0.7, big: true });
    game.message = 'Caught a Golden Koi! 58 cm, 1.3 kg, worth 416 coins.';
    game.messageKind = 'good';
  } else if (scene === 'shop') {
    seedLog(game);
    game.gear = { rod: 1, line: 1, lure: 0 };
    game.phase = 'shop';
    game.shopReturn = 'ready';
    game.message = 'The cove shop: better gear, bigger fish.';
  }
  return game;
}
