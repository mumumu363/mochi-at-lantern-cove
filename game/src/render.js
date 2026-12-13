// One frame of Lantern Cove: backdrop, the ambient school, Mochi on
// the pier, the line strung to bobber or fish, and the written HUD.
// The line is drawn thick and bright with a dark under-stroke so it
// survives thumbnail size against both sky and water.

import { WATER_Y } from './config.js';
import { drawFish, drawShadowFish } from './fish-art.js';
import {
  drawBottomBar, drawCatchCard, drawGauges, drawLogPanel, drawShop,
  drawSpotCards, drawSummary, drawTensionMeter, drawTopHud,
} from './hud.js';
import { drawBackdrop, drawPierAndMochi } from './scenery.js';
import { speciesById } from './fish-table.js';

function rodBend(game) {
  if (game.phase === 'fight' && game.fight) return Math.min(1, 0.25 + game.fight.tension * 0.85);
  if (game.phase === 'bite') return 0.55;
  if (game.phase === 'charging') return game.charge * 0.4;
  if (game.phase === 'casting') return 0.3;
  return 0.08;
}

// The bright fishing line: a sagging curve when slack, a straight
// humming bar when a fish is pulling.
function drawLine(ctx, tip, target, taut, tension = 0) {
  const sag = taut ? 6 : 70;
  const midX = (tip.x + target.x) / 2;
  const midY = (tip.y + target.y) / 2 + sag;
  ctx.lineCap = 'round';
  ctx.strokeStyle = 'rgba(20,45,65,0.65)';
  ctx.lineWidth = taut ? 7 : 5;
  ctx.beginPath();
  ctx.moveTo(tip.x, tip.y);
  ctx.quadraticCurveTo(midX, midY, target.x, target.y);
  ctx.stroke();
  ctx.strokeStyle = tension > 0.75 ? '#ff5a3d' : tension > 0.5 ? '#ffb03d' : '#ffffff';
  ctx.lineWidth = taut ? 4 : 3;
  ctx.beginPath();
  ctx.moveTo(tip.x, tip.y);
  ctx.quadraticCurveTo(midX, midY, target.x, target.y);
  ctx.stroke();
}

function drawBobber(ctx, game, t) {
  const b = game.bobber;
  if (!b) return;
  let { x, y } = b;
  if (game.phase === 'casting' && game.castAnim) {
    const a = game.castAnim;
    const k = Math.min(1, a.t);
    x = a.fromX + (a.toX - a.fromX) * k;
    y = a.fromY + (a.toY - a.fromY) * k - Math.sin(k * Math.PI) * 130;
  } else if (game.phase === 'waiting') {
    y += Math.sin(t * 2.4) * 3 + (game.nibbling > 0 ? Math.sin(t * 26) * 5 + 5 : 0);
  } else if (game.phase === 'bite') {
    y += 16 + Math.sin(t * 30) * 3;
  }
  // Bait hanging at the aimed depth, on a faint drop line.
  if (game.phase === 'waiting' || game.phase === 'bite') {
    const baitY = WATER_Y + 40 + b.depth * 230;
    ctx.strokeStyle = 'rgba(255,255,255,0.55)';
    ctx.lineWidth = 2.5;
    ctx.setLineDash([6, 7]);
    ctx.beginPath();
    ctx.moveTo(x, y + 8);
    ctx.lineTo(x, baitY);
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.fillStyle = '#ffd94d';
    ctx.beginPath();
    ctx.arc(x, baitY, 8, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#b8860b';
    ctx.lineWidth = 2;
    ctx.stroke();
    // The interested fish circling the bait, growing bolder.
    if (game.pendingFish) {
      const sp = speciesById(game.pendingFish.speciesId);
      const circle = game.phase === 'bite' ? 26 : 74;
      const fx = x + Math.cos(t * 1.7) * circle;
      drawFish(ctx, sp, fx, baitY + Math.sin(t * 2.3) * 12, 150, Math.sin(t * 1.7) > 0 ? 1 : -1, t * 4);
    }
  }
  // The bobber itself: red top, white bottom, tall antenna.
  ctx.strokeStyle = '#17394d';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(x, y - 30);
  ctx.lineTo(x, y + 12);
  ctx.stroke();
  ctx.fillStyle = '#e4574d';
  ctx.beginPath();
  ctx.arc(x, y, 15, Math.PI, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#ffffff';
  ctx.beginPath();
  ctx.arc(x, y, 15, 0, Math.PI);
  ctx.fill();
  ctx.strokeStyle = 'rgba(23,57,77,0.6)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(x, y, 15, 0, Math.PI * 2);
  ctx.stroke();
  return { x, y: y - 28 };
}

function drawRipplesAndSplashes(ctx, game) {
  for (const r of game.ripples) {
    ctx.strokeStyle = `rgba(255,255,255,${0.75 * r.life})`;
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.ellipse(r.x, r.y, r.r, r.r * 0.3, 0, 0, Math.PI * 2);
    ctx.stroke();
  }
  for (const s of game.splashes) {
    const n = s.big ? 14 : 8;
    ctx.fillStyle = `rgba(255,255,255,${0.85 * s.life})`;
    for (let i = 0; i < n; i++) {
      const ang = Math.PI + (i / (n - 1)) * Math.PI;
      const dist = (1 - s.life) * (s.big ? 58 : 36) + 8;
      const px = s.x + Math.cos(ang) * dist;
      const py = s.y + Math.sin(ang) * dist * 0.55;
      ctx.beginPath();
      ctx.arc(px, py, s.big ? 5 : 3.5, 0, Math.PI * 2);
      ctx.fill();
    }
  }
}

export function drawGame(ctx, game, t) {
  drawBackdrop(ctx, game, t);

  // Ambient school, behind everything important.
  for (const f of game.school) {
    drawShadowFish(ctx, f.x, f.y, f.size, f.hue, f.speed > 0 ? -1 : 1, t * 3 + f.phase);
  }

  const tip = drawPierAndMochi(ctx, game, t, rodBend(game));

  if (game.phase === 'fight' && game.fight) {
    const f = game.fight;
    const sp = speciesById(f.fish.speciesId);
    // The hooked fish, big and centre-stage, mouth at the line's end.
    const length = 300 + Math.min(90, f.fish.cm * 0.7);
    drawFish(ctx, sp, f.x, f.y, length, 1, t * (5 + f.fish.fight * 3));
    const mouth = { x: f.x - length * 0.5, y: f.y };
    drawLine(ctx, tip, mouth, true, f.tension);
    // Hook glint and strain bubbles.
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(mouth.x, mouth.y, 6, 0, Math.PI * 2);
    ctx.fill();
    if (f.surge > 0 || f.surgeWarn > 0) {
      ctx.fillStyle = 'rgba(255,255,255,0.8)';
      for (let i = 0; i < 7; i++) {
        ctx.beginPath();
        ctx.arc(f.x - length * 0.3 + i * 26, f.y - 56 - ((t * 90 + i * 23) % 44), 4.5, 0, Math.PI * 2);
        ctx.fill();
      }
    }
  } else if (game.bobber) {
    const bobberTop = drawBobber(ctx, game, t);
    if (bobberTop) drawLine(ctx, tip, bobberTop, game.phase === 'bite', game.phase === 'bite' ? 0.6 : 0);
    if (game.phase === 'bite') {
      // The readable bite: a huge exclamation over the bobber.
      const bx = game.bobber.x;
      const bounce = Math.abs(Math.sin(t * 9)) * 12;
      ctx.font = '900 92px "Liberation Sans", Arial, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillStyle = 'rgba(255,255,255,0.9)';
      ctx.fillText('!', bx + 3, WATER_Y - 66 - bounce + 3);
      ctx.fillStyle = '#e4574d';
      ctx.fillText('!', bx, WATER_Y - 66 - bounce);
      ctx.textAlign = 'left';
    }
  } else if (game.phase === 'ready' || game.phase === 'charging') {
    // Slack line with the lure dangling, ready to throw.
    const lure = { x: tip.x + 26, y: tip.y + 74 + Math.sin(t * 2.2) * 5 };
    drawLine(ctx, tip, lure, false);
    ctx.fillStyle = '#ffd94d';
    ctx.beginPath();
    ctx.arc(lure.x, lure.y, 10, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#b8860b';
    ctx.lineWidth = 2.5;
    ctx.stroke();
    if (game.phase === 'charging') {
      // Landing preview arc.
      const reach = [430, 540, 660][game.gear.rod];
      const landX = 470 + game.charge * reach;
      ctx.strokeStyle = 'rgba(255,255,255,0.8)';
      ctx.lineWidth = 4;
      ctx.setLineDash([10, 12]);
      ctx.beginPath();
      ctx.moveTo(tip.x, tip.y);
      ctx.quadraticCurveTo((tip.x + landX) / 2, 60, landX, WATER_Y);
      ctx.stroke();
      ctx.setLineDash([]);
      ctx.strokeStyle = '#ff8a3d';
      ctx.lineWidth = 5;
      ctx.beginPath();
      ctx.ellipse(landX, WATER_Y + 4, 42, 12, 0, 0, Math.PI * 2);
      ctx.stroke();
    }
  }

  drawRipplesAndSplashes(ctx, game);
  drawTopHud(ctx, game);
  drawLogPanel(ctx, game);
  drawSpotCards(ctx, game);
  drawGauges(ctx, game);
  drawTensionMeter(ctx, game, t);
  drawCatchCard(ctx, game, t);
  drawShop(ctx, game);
  drawSummary(ctx, game, t);
  drawBottomBar(ctx, game);
}
