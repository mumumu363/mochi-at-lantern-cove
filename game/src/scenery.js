// Lantern Cove itself: a bright dawn sky over bright teal water, the
// wooden pier, and Mochi — a round white mochi with a leaf sprout —
// holding a rod that bends with the fight. The spot changes the
// dressing: lanterns on the pier, grey tide rocks, or tall reeds.

import { PIER, VIEW, WATER_Y } from './config.js';
import { currentSpot, currentTime } from './world.js';

export function roundedRect(ctx, x, y, w, h, r) {
  const rr = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + rr, y);
  ctx.lineTo(x + w - rr, y);
  ctx.arcTo(x + w, y, x + w, y + rr, rr);
  ctx.lineTo(x + w, y + h - rr);
  ctx.arcTo(x + w, y + h, x + w - rr, y + h, rr);
  ctx.lineTo(x + rr, y + h);
  ctx.arcTo(x, y + h, x, y + h - rr, rr);
  ctx.lineTo(x, y + rr);
  ctx.arcTo(x, y, x + rr, y, rr);
  ctx.closePath();
}

function drawSky(ctx, game, t) {
  const time = currentTime(game);
  const sky = ctx.createLinearGradient(0, 0, 0, WATER_Y);
  sky.addColorStop(0, time.skyTop);
  sky.addColorStop(0.55, time.skyMid);
  sky.addColorStop(1, time.skyLow);
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, VIEW.width, WATER_Y);

  // Sun with a soft halo.
  const halo = ctx.createRadialGradient(time.sunX, time.sunY, 8, time.sunX, time.sunY, 130);
  halo.addColorStop(0, 'rgba(255,240,180,0.85)');
  halo.addColorStop(1, 'rgba(255,240,180,0)');
  ctx.fillStyle = halo;
  ctx.fillRect(time.sunX - 140, time.sunY - 140, 280, 280);
  ctx.fillStyle = time.sun;
  ctx.beginPath();
  ctx.arc(time.sunX, time.sunY, 44, 0, Math.PI * 2);
  ctx.fill();

  // Puffy clouds drifting slowly.
  ctx.fillStyle = 'rgba(255,255,255,0.92)';
  const clouds = [[210, 84, 1], [560, 58, 0.75], [880, 150, 0.6], [1180, 70, 0.85]];
  for (const [cx, cy, s] of clouds) {
    const x = ((cx + t * 6 * s) % 1420) - 70;
    ctx.beginPath();
    ctx.ellipse(x, cy, 62 * s, 24 * s, 0, 0, Math.PI * 2);
    ctx.ellipse(x - 38 * s, cy + 8 * s, 40 * s, 18 * s, 0, 0, Math.PI * 2);
    ctx.ellipse(x + 42 * s, cy + 8 * s, 44 * s, 19 * s, 0, 0, Math.PI * 2);
    ctx.fill();
  }

  // Distant green headlands and a tiny lighthouse on the right.
  ctx.fillStyle = '#6fae7e';
  ctx.beginPath();
  ctx.moveTo(430, WATER_Y);
  ctx.quadraticCurveTo(650, 268, 880, WATER_Y);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#5b9a6c';
  ctx.beginPath();
  ctx.moveTo(860, WATER_Y);
  ctx.quadraticCurveTo(1080, 276, 1280, WATER_Y);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(948, 244, 24, 66);
  ctx.fillStyle = '#e4574d';
  ctx.fillRect(948, 260, 24, 14);
  ctx.fillRect(948, 288, 24, 14);
  ctx.fillRect(942, 230, 36, 14);
  ctx.fillStyle = '#ffe9a0';
  ctx.fillRect(954, 217, 12, 13);

  // Two gulls.
  ctx.strokeStyle = 'rgba(40,70,90,0.7)';
  ctx.lineWidth = 3;
  for (const [gx, gy, ph] of [[700, 110, 0], [770, 140, 2]]) {
    const flap = Math.sin(t * 3 + ph) * 6;
    ctx.beginPath();
    ctx.moveTo(gx - 18, gy + flap);
    ctx.quadraticCurveTo(gx - 6, gy - 8, gx, gy);
    ctx.quadraticCurveTo(gx + 6, gy - 8, gx + 18, gy + flap);
    ctx.stroke();
  }
}

function drawWater(ctx, game, t) {
  const time = currentTime(game);
  const water = ctx.createLinearGradient(0, WATER_Y, 0, VIEW.height);
  water.addColorStop(0, time.waterTop);
  water.addColorStop(0.5, '#1d8fb0');
  water.addColorStop(1, time.waterDeep);
  ctx.fillStyle = water;
  ctx.fillRect(0, WATER_Y, VIEW.width, VIEW.height - WATER_Y);

  // Light rays slanting down.
  ctx.fillStyle = 'rgba(255,255,220,0.10)';
  for (let i = 0; i < 5; i++) {
    const x = 520 + i * 170 + Math.sin(t * 0.4 + i) * 14;
    ctx.beginPath();
    ctx.moveTo(x, WATER_Y);
    ctx.lineTo(x + 56, WATER_Y);
    ctx.lineTo(x - 30, VIEW.height);
    ctx.lineTo(x - 110, VIEW.height);
    ctx.closePath();
    ctx.fill();
  }

  // Sandy floor with pebbles.
  ctx.fillStyle = '#ecd9a8';
  ctx.beginPath();
  ctx.moveTo(0, 688);
  ctx.quadraticCurveTo(360, 656, 720, 682);
  ctx.quadraticCurveTo(1040, 704, 1280, 676);
  ctx.lineTo(1280, 720);
  ctx.lineTo(0, 720);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = 'rgba(180,150,90,0.6)';
  for (const [px, py, pr] of [[520, 696, 7], [760, 688, 5], [980, 700, 8], [1140, 690, 6], [640, 706, 5]]) {
    ctx.beginPath();
    ctx.ellipse(px, py, pr * 1.6, pr, 0, 0, Math.PI * 2);
    ctx.fill();
  }

  // Seaweed ribbons swaying, and bubbles rising.
  for (let i = 0; i < 9; i++) {
    const bx = 460 + i * 96;
    const sway = Math.sin(t * 1.3 + i * 1.7) * 12;
    ctx.strokeStyle = i % 2 ? '#2e9e6b' : '#37b57a';
    ctx.lineWidth = 9;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(bx, 700);
    ctx.quadraticCurveTo(bx + sway, 640, bx - sway, 588 - (i % 3) * 22);
    ctx.stroke();
  }
  ctx.fillStyle = 'rgba(255,255,255,0.55)';
  for (let i = 0; i < 16; i++) {
    const bx = 470 + ((i * 173) % 780);
    const by = 690 - ((t * 26 + i * 57) % 320);
    ctx.beginPath();
    ctx.arc(bx + Math.sin(t * 2 + i) * 4, by, 3 + (i % 3) * 1.6, 0, Math.PI * 2);
    ctx.fill();
  }

  // The surface line itself: bright foam dashes so "water" is unmissable.
  ctx.strokeStyle = 'rgba(255,255,255,0.95)';
  ctx.lineWidth = 5;
  ctx.lineCap = 'round';
  for (let x = 392; x < 1280; x += 64) {
    const y = WATER_Y + Math.sin(t * 2.2 + x * 0.02) * 3;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.quadraticCurveTo(x + 16, y - 6, x + 34, y);
    ctx.stroke();
  }
  ctx.fillStyle = 'rgba(255,255,255,0.28)';
  ctx.fillRect(0, WATER_Y - 3, VIEW.width, 6);
}

function drawSpotDressing(ctx, game, t) {
  const spot = currentSpot(game);
  if (spot.id === 'rocks') {
    ctx.fillStyle = '#8d99a6';
    for (const [x, y, w, h] of [[1010, 330, 190, 66], [1130, 318, 150, 78], [920, 338, 120, 48]]) {
      ctx.beginPath();
      ctx.ellipse(x, y, w / 2, h / 2, 0, Math.PI, Math.PI * 2);
      ctx.fill();
    }
    ctx.fillStyle = '#a7b4c0';
    ctx.beginPath();
    ctx.ellipse(1060, 306, 58, 20, -0.15, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,0.85)';
    ctx.beginPath();
    ctx.ellipse(1010, 338, 96, 10, 0, 0, Math.PI * 2);
    ctx.ellipse(1160, 342, 80, 9, 0, 0, Math.PI * 2);
    ctx.fill();
  } else if (spot.id === 'reeds') {
    for (let i = 0; i < 12; i++) {
      const bx = 980 + i * 26;
      const sway = Math.sin(t * 1.6 + i) * 7;
      ctx.strokeStyle = i % 2 ? '#3f9e57' : '#57b96e';
      ctx.lineWidth = 7;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(bx, 420);
      ctx.quadraticCurveTo(bx + sway, 320, bx + sway * 1.6, 226 - (i % 4) * 18);
      ctx.stroke();
      ctx.fillStyle = '#8a5a33';
      ctx.beginPath();
      ctx.ellipse(bx + sway * 1.6, 218 - (i % 4) * 18, 7, 20, sway * 0.02, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.fillStyle = '#4caf6d';
    for (const [lx, ly] of [[900, 342], [1010, 350], [1120, 340]]) {
      ctx.beginPath();
      ctx.ellipse(lx, ly, 44, 11, 0, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.fillStyle = '#ff9ec4';
    ctx.beginPath();
    ctx.arc(1010, 336, 11, 0, Math.PI * 2);
    ctx.fill();
  }
}

function drawPier(ctx, game, t) {
  // Posts going down into the water.
  ctx.fillStyle = '#7a5230';
  for (const px of [36, 150, 264, 352]) ctx.fillRect(px, PIER.deckY, 20, 190);
  ctx.fillStyle = 'rgba(90,58,32,0.55)';
  for (const px of [36, 150, 264, 352]) ctx.fillRect(px, WATER_Y + 40, 20, 150);
  // Deck planks.
  ctx.fillStyle = '#a9743f';
  ctx.fillRect(0, PIER.deckY - 16, PIER.deckRight, 20);
  ctx.fillStyle = '#c08a4e';
  for (let x = 4; x < PIER.deckRight - 40; x += 46) ctx.fillRect(x, PIER.deckY - 16, 40, 7);
  ctx.fillStyle = '#8a5f33';
  ctx.fillRect(0, PIER.deckY + 4, PIER.deckRight, 6);

  // Lantern posts: the cove's namesake, glowing warmer at dusk.
  const dusk = currentTime(game).id === 'dusk' || currentTime(game).id === 'golden';
  for (const lx of [66, 330]) {
    ctx.fillStyle = '#6b4526';
    ctx.fillRect(lx - 4, 176, 8, PIER.deckY - 176);
    if (dusk) {
      const glow = ctx.createRadialGradient(lx, 158, 4, lx, 158, 62);
      glow.addColorStop(0, 'rgba(255,200,90,0.75)');
      glow.addColorStop(1, 'rgba(255,200,90,0)');
      ctx.fillStyle = glow;
      ctx.fillRect(lx - 64, 94, 128, 128);
    }
    ctx.fillStyle = '#ffca6a';
    roundedRect(ctx, lx - 15, 138, 30, 40, 9);
    ctx.fill();
    ctx.strokeStyle = '#8a5a2b';
    ctx.lineWidth = 3;
    roundedRect(ctx, lx - 15, 138, 30, 40, 9);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(lx - 15, 152);
    ctx.lineTo(lx + 15, 152);
    ctx.moveTo(lx - 15, 166);
    ctx.lineTo(lx + 15, 166);
    ctx.stroke();
    ctx.fillStyle = '#6b4526';
    ctx.fillRect(lx - 18, 130, 36, 8);
  }

  // A bucket of the day's catch beside Mochi, tails poking out.
  ctx.fillStyle = '#3e7cb1';
  ctx.beginPath();
  ctx.moveTo(96, 262);
  ctx.lineTo(160, 262);
  ctx.lineTo(150, PIER.deckY - 14);
  ctx.lineTo(106, PIER.deckY - 14);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#2c5f8a';
  ctx.fillRect(92, 254, 72, 12);
  const tails = Math.min(4, game.log.length);
  for (let i = 0; i < tails; i++) {
    const tx = 112 + i * 13;
    ctx.fillStyle = ['#ffb347', '#3e9db8', '#ff7a6b', '#5f9e6e'][i];
    ctx.beginPath();
    ctx.moveTo(tx, 258);
    ctx.lineTo(tx - 8, 232 - (i % 2) * 6);
    ctx.lineTo(tx + 9, 234 - (i % 2) * 6);
    ctx.closePath();
    ctx.fill();
  }
}

// Mochi and the rod. bend 0 = relaxed, 1 = fully loaded by a fish.
// Returns the rod tip so the line can be strung from it.
export function drawPierAndMochi(ctx, game, t, bend) {
  drawPier(ctx, game, t);
  const mx = PIER.mochiX;
  const my = PIER.mochiY;
  const bob = Math.sin(t * 2) * 2;

  // Rod first, behind the body: a tapered curve that bends toward
  // the water as tension grows.
  const handX = mx + 46;
  const handY = my + 6 + bob;
  const tipX = 540 - bend * 66;
  const tipY = 138 + bend * 92;
  const ctrlX = 430 - bend * 30;
  const ctrlY = 120 + bend * 40;
  ctx.strokeStyle = '#8a5a2b';
  ctx.lineCap = 'round';
  ctx.lineWidth = 9;
  ctx.beginPath();
  ctx.moveTo(mx - 8, my + 34 + bob);
  ctx.lineTo(handX, handY);
  ctx.stroke();
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.moveTo(handX, handY);
  ctx.quadraticCurveTo(ctrlX, ctrlY, tipX, tipY);
  ctx.stroke();
  ctx.strokeStyle = '#c98d4b';
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.moveTo(handX, handY - 2);
  ctx.quadraticCurveTo(ctrlX, ctrlY - 2, tipX, tipY - 1);
  ctx.stroke();
  // Reel.
  ctx.fillStyle = '#44586b';
  ctx.beginPath();
  ctx.arc(handX + 6, handY + 14, 13, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#d8e6f0';
  ctx.beginPath();
  ctx.arc(handX + 6, handY + 14, 6, 0, Math.PI * 2);
  ctx.fill();

  // Body: a big soft mochi, squashed where it sits.
  ctx.fillStyle = 'rgba(90,60,30,0.25)';
  ctx.beginPath();
  ctx.ellipse(mx, PIER.deckY - 12, 62, 12, 0, 0, Math.PI * 2);
  ctx.fill();
  const body = ctx.createRadialGradient(mx - 22, my - 34 + bob, 12, mx, my + bob, 86);
  body.addColorStop(0, '#ffffff');
  body.addColorStop(1, '#f3e3d3');
  ctx.fillStyle = body;
  ctx.beginPath();
  ctx.ellipse(mx, my + bob, 64, 58, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = 'rgba(190,150,120,0.55)';
  ctx.lineWidth = 3;
  ctx.stroke();

  // Leaf sprout.
  ctx.strokeStyle = '#3f9e57';
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(mx, my - 56 + bob);
  ctx.quadraticCurveTo(mx + 2, my - 74 + bob, mx + 8, my - 82 + bob);
  ctx.stroke();
  ctx.fillStyle = '#57c46e';
  ctx.beginPath();
  ctx.ellipse(mx + 22, my - 84 + bob, 20, 10, -0.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.ellipse(mx - 10, my - 80 + bob, 15, 8, 0.6, 0, Math.PI * 2);
  ctx.fill();

  // Face: happy closed eyes while fighting, open dots otherwise.
  const fighting = game.phase === 'fight' || game.phase === 'bite';
  ctx.strokeStyle = '#4a3628';
  ctx.lineWidth = 5;
  if (fighting) {
    for (const ex of [mx - 24, mx + 22]) {
      ctx.beginPath();
      ctx.arc(ex, my - 8 + bob, 10, Math.PI * 1.08, Math.PI * 1.92);
      ctx.stroke();
    }
  } else {
    ctx.fillStyle = '#4a3628';
    for (const ex of [mx - 24, mx + 22]) {
      ctx.beginPath();
      ctx.arc(ex, my - 10 + bob, 6, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  ctx.beginPath();
  ctx.arc(mx - 1, my + 8 + bob, fighting ? 11 : 8, 0.15 * Math.PI, 0.85 * Math.PI);
  ctx.stroke();
  // Blush.
  ctx.fillStyle = 'rgba(255,150,150,0.65)';
  ctx.beginPath();
  ctx.ellipse(mx - 42, my + 6 + bob, 12, 7, 0, 0, Math.PI * 2);
  ctx.ellipse(mx + 42, my + 6 + bob, 12, 7, 0, 0, Math.PI * 2);
  ctx.fill();

  // Little arm gripping the rod.
  ctx.strokeStyle = 'rgba(190,150,120,0.8)';
  ctx.lineWidth = 20;
  ctx.beginPath();
  ctx.moveTo(mx + 34, my + 22 + bob);
  ctx.quadraticCurveTo(mx + 52, my + 16 + bob, handX, handY);
  ctx.stroke();
  ctx.strokeStyle = '#fff6ea';
  ctx.lineWidth = 15;
  ctx.beginPath();
  ctx.moveTo(mx + 34, my + 22 + bob);
  ctx.quadraticCurveTo(mx + 52, my + 16 + bob, handX, handY);
  ctx.stroke();
  ctx.fillStyle = '#ffffff';
  ctx.beginPath();
  ctx.arc(handX, handY, 11, 0, Math.PI * 2);
  ctx.fill();

  return { x: tipX, y: tipY };
}

export function drawBackdrop(ctx, game, t) {
  drawSky(ctx, game, t);
  drawWater(ctx, game, t);
  drawSpotDressing(ctx, game, t);
}
