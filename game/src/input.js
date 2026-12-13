// Keyboard and mouse, translated into game intentions. SPACE (or a
// held mouse button) is the one fishing button: hold to charge and
// reel, tap to strike. Number keys pick spots and buy gear.

import {
  adjustDepth, buyGear, chooseSpot, closeShop, openShop, pressAction,
} from './world.js';
import { sfx } from './sound.js';

export function attachInput(game, canvas, view) {
  const input = { held: false };

  function press() {
    const before = game.phase;
    pressAction(game);
    if (before === 'bite' && game.phase === 'fight') sfx.hook();
    else if (before === 'ready' && game.phase === 'charging') sfx.click();
  }

  function release() {
    // Releasing ends a charge (handled in update via input.held) and
    // simply eases the reel during a fight.
  }

  window.addEventListener('keydown', (ev) => {
    if (ev.repeat) return;
    const key = ev.key.toLowerCase();
    if (key === ' ' || key === 'enter') {
      ev.preventDefault();
      if (!input.held) press();
      input.held = true;
    } else if (key === '1' || key === '2' || key === '3') {
      const n = Number(key) - 1;
      if (game.phase === 'shop') {
        if (buyGear(game, ['rod', 'line', 'lure'][n])) sfx.buy();
      } else {
        chooseSpot(game, n);
        sfx.click();
      }
    } else if (key === 'w' || key === 'arrowup') {
      adjustDepth(game, -0.09);
    } else if (key === 's' || key === 'arrowdown') {
      adjustDepth(game, 0.09);
    } else if (key === 'a' || key === 'arrowleft') {
      chooseSpot(game, game.spotIndex - 1);
    } else if (key === 'd' || key === 'arrowright') {
      chooseSpot(game, game.spotIndex + 1);
    } else if (key === 'b') {
      if (game.phase === 'shop') closeShop(game);
      else openShop(game);
      sfx.click();
    } else if (key === 'escape') {
      closeShop(game);
    }
  });

  window.addEventListener('keyup', (ev) => {
    if (ev.key === ' ' || ev.key === 'Enter') {
      input.held = false;
      release();
    }
  });

  canvas.addEventListener('pointerdown', (ev) => {
    const rect = canvas.getBoundingClientRect();
    const x = ((ev.clientX - rect.left) / rect.width) * view.width;
    const y = ((ev.clientY - rect.top) / rect.height) * view.height;
    // Spot cards are clickable while choosing.
    if (game.phase === 'ready' && y > 536 && y < 636) {
      const cardW = 252;
      const startX = 404;
      for (let i = 0; i < 3; i++) {
        const cx = startX + i * (cardW + 16);
        if (x >= cx && x <= cx + cardW) {
          chooseSpot(game, i);
          sfx.click();
          return;
        }
      }
    }
    if (!input.held) press();
    input.held = true;
  });

  window.addEventListener('pointerup', () => {
    input.held = false;
    release();
  });

  return input;
}
