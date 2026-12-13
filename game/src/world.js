// The day itself: choosing a spot, charging a cast, reading the bite,
// and the tension fight. This file owns every rule; render.js only
// draws what is here, so the screenshots are honest frames of the game.
//
// Phases: ready -> charging -> casting -> waiting -> bite -> fight ->
// caught -> ready ... with shop and summary as side rooms. A cast is
// spent when the bait lands; the day ends after twelve casts.

import { CASTS_PER_DAY, GEAR, SPOTS, START_COINS, timeForCast } from './config.js';
import { ambientFish, rollBitingFish } from './fish-table.js';
import { mulberry32, randRange } from './random.js';

export function createGame(seed = 20261213) {
  const rng = mulberry32(seed);
  return {
    rng,
    seed,
    phase: 'ready',
    spotIndex: 0,
    aimDepth: 0.45, // 0 surface .. 1 sand, set with W/S before casting
    charge: 0, // 0..1 cast power while holding
    chargeDir: 1,
    castsUsed: 0,
    coins: START_COINS,
    gear: { rod: 0, line: 0, lure: 0 },
    log: [], // {name, cm, kg, value, speciesId, timeName, spotName}
    bestBySpecies: {},
    bobber: null, // {x, y, depth, state}
    castAnim: null, // {t, fromX, fromY, toX, toY}
    biteTimer: 0,
    nibbleAt: 0,
    nibbling: 0,
    biteWindow: 0,
    pendingFish: null,
    fight: null, // {fish, x, y, distance, stamina, tension, surge, surgeWarn, splash}
    lastCatch: null,
    message: 'Pick a spot, then hold SPACE to cast.',
    messageKind: 'info',
    shopReturn: 'ready',
    dayOver: false,
    school: ambientFish(rng, 9),
    ripples: [],
    splashes: [],
    time: 0,
  };
}

export function currentSpot(game) {
  return SPOTS[game.spotIndex];
}

export function currentTime(game) {
  return timeForCast(game.castsUsed);
}

export function castsLeft(game) {
  return Math.max(0, CASTS_PER_DAY - game.castsUsed);
}

export function totalWeight(game) {
  return Math.round(game.log.reduce((sum, c) => sum + c.kg, 0) * 10) / 10;
}

export function totalValue(game) {
  return game.log.reduce((sum, c) => sum + c.value, 0);
}

export function tensionLimit(game) {
  return [0.78, 0.88, 1.0][game.gear.line];
}

function say(game, text, kind = 'info') {
  game.message = text;
  game.messageKind = kind;
}

export function chooseSpot(game, index) {
  if (game.phase !== 'ready') return;
  game.spotIndex = ((index % SPOTS.length) + SPOTS.length) % SPOTS.length;
  const spot = currentSpot(game);
  say(game, `${spot.name}: ${spot.hint}. Hold SPACE to cast.`);
}

export function adjustDepth(game, delta) {
  if (game.phase !== 'ready') return;
  game.aimDepth = Math.min(0.95, Math.max(0.08, game.aimDepth + delta));
}

export function beginCharge(game) {
  if (game.phase !== 'ready' || game.dayOver) return false;
  game.phase = 'charging';
  game.charge = 0;
  game.chargeDir = 1;
  say(game, 'Charging the cast... release to throw!');
  return true;
}

// Release the cast: power and rod level set how far the bobber flies,
// the aimed depth sets where the bait hangs. The cast is spent now.
export function releaseCast(game) {
  if (game.phase !== 'charging') return;
  const reach = [430, 540, 660][game.gear.rod];
  const landX = 470 + game.charge * reach + randRange(game.rng, -14, 14);
  const depth = game.aimDepth;
  game.castAnim = { t: 0, fromX: 520, fromY: 150, toX: landX, toY: 336 };
  game.bobber = { x: landX, y: 336, depth, state: 'flying' };
  game.phase = 'casting';
  game.castsUsed += 1;
  say(game, 'Cast away! Watch the bobber...');
}

function landCast(game) {
  game.phase = 'waiting';
  game.bobber.state = 'floating';
  const spot = currentSpot(game);
  const time = currentTime(game);
  game.pendingFish = rollBitingFish(game.rng, spot.id, time.id, game.bobber.depth, game.gear.lure);
  // Rarer, stronger fish take longer to commit.
  game.biteTimer = randRange(game.rng, 2.2, 4.6) + game.pendingFish.fight * 0.7;
  game.nibbleAt = game.biteTimer * randRange(game.rng, 0.35, 0.6);
  game.ripples.push({ x: game.bobber.x, y: 338, r: 6, life: 1 });
  say(game, 'The bait settles. Small taps mean a fish is tasting it...');
}

// The one button does the right thing per phase: hook on the bite,
// reel during the fight, confirm a catch, start a charge when ready.
export function pressAction(game) {
  if (game.phase === 'ready') return beginCharge(game);
  if (game.phase === 'waiting') {
    // Striking at a nibble scares the fish off.
    game.phase = 'ready';
    game.bobber = null;
    game.pendingFish = null;
    say(game, 'Too soon! That was only a nibble - the fish bolted.', 'bad');
    endCastIfDayOver(game);
    return true;
  }
  if (game.phase === 'bite') {
    startFight(game);
    return true;
  }
  if (game.phase === 'caught') {
    game.phase = 'ready';
    game.lastCatch = null;
    say(game, castsLeft(game) > 0 ? 'Hold SPACE for the next cast, or press B for the shop.' : 'That was the last cast of the day.');
    endCastIfDayOver(game);
    return true;
  }
  if (game.phase === 'summary') {
    restartDay(game);
    return true;
  }
  return false;
}

function startFight(game) {
  const fish = game.pendingFish;
  const startX = Math.min(1120, game.bobber.x + 60);
  game.fight = {
    fish,
    x: startX,
    y: 400 + game.bobber.depth * 190,
    distance: Math.max(0.25, (startX - 430) / 700), // 1 far .. 0 at the pier
    stamina: 1,
    tension: 0.35,
    surge: 0,
    surgeWarn: 0,
    nextSurge: randRange(game.rng, 1.6, 3.0),
    wobble: 0,
  };
  game.phase = 'fight';
  game.bobber = null;
  game.splashes.push({ x: startX, y: 338, life: 1, big: true });
  say(game, `Hooked! A ${fish.name}! Hold to reel, ease off when it surges.`, 'good');
}

function landFish(game) {
  const fish = game.fight.fish;
  const spot = currentSpot(game);
  const time = currentTime(game);
  const prevBest = game.bestBySpecies[fish.speciesId] || 0;
  const isRecord = fish.cm > prevBest;
  if (isRecord) game.bestBySpecies[fish.speciesId] = fish.cm;
  const entry = { ...fish, spotName: spot.name, timeName: time.name, record: isRecord };
  game.log.push(entry);
  game.coins += fish.value;
  game.lastCatch = entry;
  game.fight = null;
  game.pendingFish = null;
  game.phase = 'caught';
  game.splashes.push({ x: 430, y: 338, life: 1, big: true });
  say(game, `Caught a ${fish.name}! ${fish.cm} cm, ${fish.kg.toFixed(1)} kg, worth ${fish.value} coins.`, 'good');
}

function loseFish(game, why) {
  game.fight = null;
  game.pendingFish = null;
  game.bobber = null;
  game.phase = 'ready';
  say(game, why, 'bad');
  endCastIfDayOver(game);
}

function endCastIfDayOver(game) {
  if (game.castsUsed >= CASTS_PER_DAY && (game.phase === 'ready')) {
    game.dayOver = true;
    game.phase = 'summary';
    say(game, 'The lanterns are lit. Here is what the day was worth.');
  }
}

export function openShop(game) {
  if (game.phase !== 'ready' && game.phase !== 'summary') return;
  game.shopReturn = game.phase;
  game.phase = 'shop';
  say(game, 'The cove shop: better gear, bigger fish.');
}

export function closeShop(game) {
  if (game.phase !== 'shop') return;
  game.phase = game.shopReturn === 'summary' ? 'summary' : 'ready';
  say(game, game.phase === 'summary' ? 'The lanterns are lit. Here is what the day was worth.' : 'Back to the pier. Hold SPACE to cast.');
}

export function buyGear(game, gearId) {
  if (game.phase !== 'shop') return false;
  const item = GEAR.find((g) => g.id === gearId);
  const level = game.gear[gearId];
  if (!item || level >= 2) {
    say(game, 'That is already the finest the cove sells.', 'bad');
    return false;
  }
  const price = item.prices[level + 1];
  if (game.coins < price) {
    say(game, `Not enough coins: ${item.levels[level + 1]} costs ${price}.`, 'bad');
    return false;
  }
  game.coins -= price;
  game.gear[gearId] = level + 1;
  say(game, `Bought the ${item.levels[level + 1]} - it ${item.blurb}.`, 'good');
  return true;
}

export function restartDay(game) {
  const keepGear = { ...game.gear };
  const keepCoins = game.coins;
  const keepBest = { ...game.bestBySpecies };
  const fresh = createGame(game.seed + 1);
  Object.assign(game, fresh);
  game.gear = keepGear;
  game.coins = keepCoins;
  game.bestBySpecies = keepBest;
  say(game, 'A new dawn at Lantern Cove. Pick a spot and cast!');
}

// input: { held: boolean } — the cast/reel button state this frame.
export function update(game, dt, input = {}) {
  game.time += dt;
  for (const f of game.school) {
    f.x += f.speed * dt;
    if (f.x > 1300) f.x = 400;
    if (f.x < 380) f.x = 1280;
  }
  game.ripples = game.ripples.filter((r) => (r.life -= dt * 0.7) > 0 && (r.r += dt * 46) > 0);
  game.splashes = game.splashes.filter((s) => (s.life -= dt * 1.4) > 0);

  if (game.phase === 'charging') {
    game.charge += game.chargeDir * dt * 0.85;
    if (game.charge >= 1) { game.charge = 1; game.chargeDir = -1; }
    if (game.charge <= 0) { game.charge = 0; game.chargeDir = 1; }
    if (!input.held) releaseCast(game);
  } else if (game.phase === 'casting') {
    game.castAnim.t += dt * 1.5;
    if (game.castAnim.t >= 1) {
      game.castAnim = null;
      landCast(game);
    }
  } else if (game.phase === 'waiting') {
    game.biteTimer -= dt;
    game.nibbling = Math.max(0, game.nibbling - dt);
    if (game.biteTimer <= game.nibbleAt && game.nibbleAt > 0) {
      game.nibbling = 0.55;
      game.nibbleAt = 0;
      say(game, 'Tap... tap... it is tasting the bait. Wait for the big dip!');
    }
    if (game.biteTimer <= 0) {
      game.phase = 'bite';
      game.biteWindow = 0.95;
      game.ripples.push({ x: game.bobber.x, y: 338, r: 10, life: 1 });
      say(game, 'NOW! Strike!', 'good');
    }
  } else if (game.phase === 'bite') {
    game.biteWindow -= dt;
    if (game.biteWindow <= 0) {
      game.phase = 'ready';
      game.bobber = null;
      game.pendingFish = null;
      say(game, 'It spat the hook and vanished. Watch for the big dip.', 'bad');
      endCastIfDayOver(game);
    }
  } else if (game.phase === 'fight') {
    updateFight(game, dt, input.held);
  }
}

// The heart of the game: reeling pulls the fish in and tires it, but
// tension climbs; surges punish greed; letting go bleeds tension off
// while the fish wins back a little line. Read, do not mash.
function updateFight(game, dt, held) {
  const f = game.fight;
  const limit = tensionLimit(game);
  f.wobble += dt * (2 + f.fish.fight);

  f.nextSurge -= dt;
  if (f.nextSurge <= 0.55 && f.surge <= 0) f.surgeWarn = Math.max(f.surgeWarn, 0.55);
  if (f.nextSurge <= 0) {
    f.surge = randRange(game.rng, 0.55, 0.95);
    f.surgeWarn = 0;
    f.nextSurge = randRange(game.rng, 1.8, 3.4) / Math.max(0.6, f.fish.fight);
    // The lunge itself jerks the line: reeling through it is how
    // lines snap, so a careful angler keeps tension in reserve.
    f.tension += (held ? 0.085 : 0.025) * f.fish.fight;
  }
  f.surgeWarn = Math.max(0, f.surgeWarn - dt);
  const surging = f.surge > 0;
  f.surge = Math.max(0, f.surge - dt);

  const pull = f.fish.fight * (surging ? 0.42 : 0.17);
  if (held) {
    f.tension += dt * (0.38 + pull);
    const safe = f.tension < limit * 0.92;
    f.distance -= dt * (safe ? 0.115 : 0.05);
    f.stamina -= dt * (safe ? 0.095 : 0.035);
  } else {
    f.tension -= dt * 0.5;
    f.distance += dt * (surging ? 0.085 : 0.02);
    f.stamina = Math.min(1, f.stamina + dt * 0.035);
  }
  if (surging && !held) f.tension += dt * 0.1;
  f.tension = Math.max(0.05, f.tension);
  f.distance = Math.min(1, Math.max(0, f.distance));

  const targetX = 430 + f.distance * 690;
  f.x += (targetX - f.x) * Math.min(1, dt * 3.2);
  f.y = 438 + game.aimDepth * 84 + Math.sin(f.wobble * 2.1) * 14;

  if (f.tension >= limit) {
    loseFish(game, `Snap! The line gave way - the ${f.fish.name} keeps the lure. Ease off during surges.`);
    return;
  }
  if (f.distance <= 0.02 || f.stamina <= 0) landFish(game);
}
