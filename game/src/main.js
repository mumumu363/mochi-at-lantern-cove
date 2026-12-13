// Boot and loop: fit the 1280x720 cove to the window, step the world
// with a fixed-ish clock, draw every frame, and announce phase
// changes to assistive tech and the sound blips.

import { VIEW } from './config.js';
import { createGame, update } from './world.js';
import { drawGame } from './render.js';
import { stageShot } from './shots.js';
import { attachInput } from './input.js';
import { sfx } from './sound.js';

const canvas = typeof document !== 'undefined' ? document.getElementById('game') : null;

if (canvas) {
  const params = new URLSearchParams(window.location.search);
  const seed = Number(params.get('seed')) || 20261213;
  const game = createGame(seed);
  const shot = params.get('shot');
  if (shot) stageShot(game, shot);

  const ctx = canvas.getContext('2d');
  const status = document.getElementById('status');
  const input = attachInput(game, canvas, VIEW);

  function resize() {
    const scale = Math.min(window.innerWidth / VIEW.width, window.innerHeight / VIEW.height);
    canvas.width = Math.round(VIEW.width * scale * (window.devicePixelRatio || 1));
    canvas.height = Math.round(VIEW.height * scale * (window.devicePixelRatio || 1));
    canvas.style.width = `${Math.round(VIEW.width * scale)}px`;
    canvas.style.height = `${Math.round(VIEW.height * scale)}px`;
  }
  window.addEventListener('resize', resize);
  resize();

  let last = performance.now();
  let lastPhase = game.phase;
  let lastMessage = '';

  function frame(now) {
    const dt = Math.min(0.05, (now - last) / 1000);
    last = now;
    if (!shot) update(game, dt, input);

    if (game.phase !== lastPhase) {
      if (game.phase === 'casting') sfx.cast();
      if (game.phase === 'waiting') sfx.plip();
      if (game.phase === 'bite') sfx.bite();
      if (game.phase === 'caught') sfx.caught();
      if (lastPhase === 'fight' && game.phase === 'ready') sfx.lost();
      lastPhase = game.phase;
    }
    if (status && game.message !== lastMessage) {
      lastMessage = game.message;
      status.textContent = game.message;
    }

    const sx = canvas.width / VIEW.width;
    const sy = canvas.height / VIEW.height;
    ctx.setTransform(sx, 0, 0, sy, 0, 0);
    drawGame(ctx, game, now / 1000);
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
}
