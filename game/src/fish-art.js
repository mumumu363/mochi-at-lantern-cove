// Drawing a fish that looks like its species: a big readable body,
// forked tail, dorsal and pectoral fins, gill curve, eye, and the
// pattern the table promised (stripes, spots, scales, or plain).
// The hooked fish is drawn large — a quarter of the screen wide —
// so the cover shot reads at thumbnail size.

export function drawFish(ctx, species, x, y, length, facing = -1, wiggle = 0) {
  const h = length * 0.42;
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(facing, 1);
  ctx.rotate(Math.sin(wiggle) * 0.06);

  const tailSwing = Math.sin(wiggle * 2.2) * length * 0.05;

  // Tail fin (forked), behind the body.
  ctx.fillStyle = species.fin;
  ctx.beginPath();
  ctx.moveTo(length * 0.38, 0);
  ctx.lineTo(length * 0.62, -h * 0.52 + tailSwing);
  ctx.lineTo(length * 0.56, 0);
  ctx.lineTo(length * 0.62, h * 0.52 + tailSwing);
  ctx.closePath();
  ctx.fill();

  // Dorsal fin.
  ctx.beginPath();
  ctx.moveTo(-length * 0.05, -h * 0.42);
  ctx.quadraticCurveTo(length * 0.18, -h * 0.78, length * 0.34, -h * 0.34);
  ctx.quadraticCurveTo(length * 0.12, -h * 0.3, -length * 0.05, -h * 0.42);
  ctx.fill();

  // Body: a plump teardrop, nose at -x.
  const bodyGrad = ctx.createLinearGradient(0, -h / 2, 0, h / 2);
  bodyGrad.addColorStop(0, species.body);
  bodyGrad.addColorStop(0.62, species.body);
  bodyGrad.addColorStop(1, species.belly);
  ctx.fillStyle = bodyGrad;
  ctx.beginPath();
  ctx.moveTo(-length * 0.5, 0);
  ctx.quadraticCurveTo(-length * 0.34, -h * 0.56, length * 0.05, -h * 0.5);
  ctx.quadraticCurveTo(length * 0.42, -h * 0.4, length * 0.44, 0);
  ctx.quadraticCurveTo(length * 0.42, h * 0.4, length * 0.05, h * 0.5);
  ctx.quadraticCurveTo(-length * 0.34, h * 0.56, -length * 0.5, 0);
  ctx.fill();

  // Pattern, clipped to the body.
  ctx.save();
  ctx.clip();
  if (species.pattern === 'stripes') {
    ctx.fillStyle = species.fin;
    ctx.globalAlpha = 0.55;
    for (let i = 0; i < 5; i++) {
      const sx = -length * 0.18 + i * length * 0.13;
      ctx.beginPath();
      ctx.moveTo(sx, -h * 0.55);
      ctx.quadraticCurveTo(sx + length * 0.05, 0, sx, h * 0.55);
      ctx.lineTo(sx + length * 0.055, h * 0.55);
      ctx.quadraticCurveTo(sx + length * 0.1, 0, sx + length * 0.055, -h * 0.55);
      ctx.closePath();
      ctx.fill();
    }
    ctx.globalAlpha = 1;
  } else if (species.pattern === 'spots') {
    ctx.fillStyle = species.fin;
    ctx.globalAlpha = 0.6;
    const spots = [[-0.12, -0.18, 0.055], [0.08, 0.1, 0.07], [0.24, -0.14, 0.05], [-0.02, 0.26, 0.045], [0.3, 0.16, 0.04], [-0.26, 0.08, 0.04]];
    for (const [fx, fy, fr] of spots) {
      ctx.beginPath();
      ctx.arc(length * fx, h * fy, length * fr, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;
  } else if (species.pattern === 'scales') {
    ctx.strokeStyle = species.fin;
    ctx.globalAlpha = 0.45;
    ctx.lineWidth = Math.max(2, length * 0.008);
    for (let row = 0; row < 4; row++) {
      for (let col = 0; col < 6; col++) {
        const sx = -length * 0.2 + col * length * 0.11 + (row % 2) * length * 0.05;
        const sy = -h * 0.3 + row * h * 0.2;
        ctx.beginPath();
        ctx.arc(sx, sy, length * 0.055, 0.15 * Math.PI, 0.85 * Math.PI);
        ctx.stroke();
      }
    }
    ctx.globalAlpha = 1;
  }
  // Shine along the back.
  ctx.fillStyle = 'rgba(255,255,255,0.35)';
  ctx.beginPath();
  ctx.ellipse(-length * 0.02, -h * 0.3, length * 0.3, h * 0.14, -0.08, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  // Pectoral fin.
  ctx.fillStyle = species.fin;
  ctx.beginPath();
  ctx.moveTo(-length * 0.16, h * 0.12);
  ctx.quadraticCurveTo(length * 0.02, h * 0.34, -length * 0.02, h * 0.52);
  ctx.quadraticCurveTo(-length * 0.18, h * 0.4, -length * 0.16, h * 0.12);
  ctx.fill();

  // Gill curve and mouth.
  ctx.strokeStyle = 'rgba(20,50,70,0.45)';
  ctx.lineWidth = Math.max(2, length * 0.01);
  ctx.beginPath();
  ctx.arc(-length * 0.2, 0, h * 0.42, -0.42 * Math.PI, 0.42 * Math.PI);
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(-length * 0.47, h * 0.08, length * 0.045, 0.1 * Math.PI, 0.75 * Math.PI);
  ctx.stroke();

  // Eye: white, pupil, glint — big enough to read small.
  ctx.fillStyle = '#ffffff';
  ctx.beginPath();
  ctx.arc(-length * 0.34, -h * 0.14, length * 0.052, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#16303f';
  ctx.beginPath();
  ctx.arc(-length * 0.355, -h * 0.14, length * 0.03, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#ffffff';
  ctx.beginPath();
  ctx.arc(-length * 0.365, -h * 0.19, length * 0.012, 0, Math.PI * 2);
  ctx.fill();

  ctx.restore();
}

// A soft shadow-fish for the ambient school: simple silhouette with a
// tail flick, translucent so the hero fish always wins the eye.
export function drawShadowFish(ctx, x, y, size, colour, facing, wiggle) {
  ctx.save();
  ctx.translate(x, y + Math.sin(wiggle) * 4);
  ctx.scale(facing, 1);
  ctx.globalAlpha = 0.5;
  ctx.fillStyle = colour;
  ctx.beginPath();
  ctx.moveTo(-size * 0.5, 0);
  ctx.quadraticCurveTo(0, -size * 0.34, size * 0.36, 0);
  ctx.quadraticCurveTo(0, size * 0.34, -size * 0.5, 0);
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(size * 0.32, 0);
  ctx.lineTo(size * 0.58, -size * 0.3 + Math.sin(wiggle * 2) * 3);
  ctx.lineTo(size * 0.58, size * 0.3 + Math.sin(wiggle * 2) * 3);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}
