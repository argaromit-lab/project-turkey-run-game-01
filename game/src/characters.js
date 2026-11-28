import { PALETTE } from './constants.js';

function outline(ctx, width = 3) {
  ctx.lineJoin = 'round';
  ctx.lineCap = 'round';
  ctx.lineWidth = width;
  ctx.strokeStyle = '#382f2b';
}

function ellipse(ctx, x, y, rx, ry, fill, rotation = 0, stroke = true) {
  ctx.beginPath();
  ctx.ellipse(x, y, rx, ry, rotation, 0, Math.PI * 2);
  ctx.fillStyle = fill;
  ctx.fill();
  if (stroke) ctx.stroke();
}

export function drawTurkey(ctx, x, y, size, time, jumpTime = 0, duckTime = 0, burstTime = 0, hitFlash = 0) {
  const jump = jumpTime > 0 ? Math.sin((0.76 - jumpTime) / 0.76 * Math.PI) : 0;
  const duck = duckTime > 0 ? 0.56 : 1;
  const bob = jump > 0 ? -size * 0.42 * jump : Math.sin(time * 12) * size * 0.025;
  const burst = burstTime > 0 ? 1.08 : 1;
  ctx.save();
  ctx.translate(x, y + bob);
  ctx.scale(burst, duck);
  const unit = size / 100;
  ctx.scale(unit, unit);
  outline(ctx, 3.5);

  // Soft ground stamp.
  ctx.save(); ctx.scale(1, 0.25);
  ellipse(ctx, 0, 39, 39, 11, 'rgba(31,35,33,.25)', 0, false);
  ctx.restore();

  // Fan tail: seven separate scalloped feathers, inked like cut paper.
  const tailColors = ['#a54f3f', '#d57445', '#e6ac5e', '#a85d49', '#df8c4f', '#758563', '#d59f53'];
  for (let i = 0; i < 7; i += 1) {
    const angle = -2.58 + i * 0.39;
    const featherX = -18 + Math.cos(angle) * 26;
    const featherY = -10 + Math.sin(angle) * 27;
    ctx.save(); ctx.translate(featherX, featherY); ctx.rotate(angle + Math.PI / 2);
    ctx.beginPath(); ctx.moveTo(0, 14); ctx.quadraticCurveTo(-11, -2, -1, -31); ctx.quadraticCurveTo(12, -8, 0, 14); ctx.fillStyle = tailColors[i]; ctx.fill(); ctx.stroke();
    ctx.strokeStyle = 'rgba(244,222,174,.72)'; ctx.lineWidth = 1.5;
    ctx.beginPath(); ctx.moveTo(0, 8); ctx.lineTo(0, -19); ctx.stroke();
    ctx.restore();
  }

  // Plump body, bib and wing. The cream breast reads against every chapter.
  ellipse(ctx, 0, 12, 29, 34, hitFlash > 0 ? '#e9c5a1' : '#8b5943', -0.12);
  ellipse(ctx, 7, 18, 18, 24, '#e8d8b7', -0.09, false);
  ellipse(ctx, -16, 13, 12, 18, '#a9684b', -0.48);
  ctx.strokeStyle = '#d09258'; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.moveTo(-22, 10); ctx.quadraticCurveTo(-14, 15, -10, 23); ctx.stroke();

  // Short legs and splayed toes.
  ctx.strokeStyle = '#d59a4d'; ctx.lineWidth = 4;
  for (const offset of [-11, 11]) {
    const swing = jump > 0 ? 7 * jump : Math.sin(time * 13 + offset) * 3;
    ctx.beginPath(); ctx.moveTo(offset, 38); ctx.lineTo(offset + swing, 47); ctx.lineTo(offset + swing - 8, 50); ctx.moveTo(offset + swing, 47); ctx.lineTo(offset + swing + 8, 50); ctx.stroke();
  }

  // Head, bright eye, beak and red wattle.
  ellipse(ctx, 13, -22, 16, 17, '#9d644a', 0.16);
  ellipse(ctx, 20, -26, 4.5, 5.5, '#fff3d9', 0, false);
  ellipse(ctx, 21.5, -25, 2.2, 3, '#29333a', 0, false);
  ctx.fillStyle = '#dc9b49';
  ctx.beginPath(); ctx.moveTo(27, -20); ctx.lineTo(44, -15); ctx.lineTo(28, -10); ctx.closePath(); ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#a84942';
  ctx.beginPath(); ctx.moveTo(10, -10); ctx.bezierCurveTo(1, -1, 7, 3, 11, 0); ctx.bezierCurveTo(15, 4, 20, 1, 15, -9); ctx.closePath(); ctx.fill(); ctx.stroke();
  // Tiny knitted scarf, Marmalade's signature accent.
  ctx.fillStyle = '#e7bf66';
  ctx.beginPath(); ctx.moveTo(-20, -4); ctx.quadraticCurveTo(-6, 1, 7, -3); ctx.lineTo(4, 5); ctx.quadraticCurveTo(-10, 10, -22, 3); ctx.closePath(); ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#d76e43'; ctx.beginPath(); ctx.moveTo(-17, 4); ctx.lineTo(-25, 20); ctx.lineTo(-11, 10); ctx.closePath(); ctx.fill(); ctx.stroke();
  ctx.restore();
}

export function drawFarmer(ctx, x, y, size, time, laneShift = 0) {
  const unit = size / 100;
  const run = Math.sin(time * 10 + laneShift) * 7;
  ctx.save(); ctx.translate(x, y); ctx.scale(unit, unit);
  outline(ctx, 3.4);
  ctx.save(); ctx.scale(1, 0.23); ellipse(ctx, 0, 42, 34, 12, 'rgba(25,29,30,.3)', 0, false); ctx.restore();

  // Pitchfork in one raised hand.
  ctx.strokeStyle = '#56443b'; ctx.lineWidth = 4;
  ctx.beginPath(); ctx.moveTo(25, -5); ctx.lineTo(35, -54); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(27, -49); ctx.lineTo(21, -63); ctx.moveTo(33, -50); ctx.lineTo(33, -66); ctx.moveTo(39, -50); ctx.lineTo(46, -63); ctx.stroke();
  ctx.strokeStyle = '#8f6246'; ctx.lineWidth = 7;
  ctx.beginPath(); ctx.moveTo(-18, -8); ctx.lineTo(-37 - run, 8); ctx.moveTo(14, -7); ctx.lineTo(28, -24 + run); ctx.stroke();

  // Patchwork work shirt and overalls, with a clearly readable silhouette.
  ctx.fillStyle = '#bd7051';
  ctx.beginPath(); ctx.moveTo(-23, -9); ctx.lineTo(-19, -28); ctx.lineTo(-6, -36); ctx.lineTo(17, -31); ctx.lineTo(25, -9); ctx.lineTo(17, 17); ctx.lineTo(-20, 17); ctx.closePath(); ctx.fill(); ctx.stroke();
  ctx.strokeStyle = 'rgba(241,209,164,.62)'; ctx.lineWidth = 2;
  for (let yLine = -24; yLine < 14; yLine += 9) { ctx.beginPath(); ctx.moveTo(-19, yLine); ctx.lineTo(20, yLine); ctx.stroke(); }
  for (let xLine = -12; xLine < 17; xLine += 12) { ctx.beginPath(); ctx.moveTo(xLine, -28); ctx.lineTo(xLine, 15); ctx.stroke(); }
  ctx.fillStyle = '#586d72';
  ctx.beginPath(); ctx.moveTo(-20, -9); ctx.lineTo(19, -9); ctx.lineTo(16, 22); ctx.lineTo(-17, 22); ctx.closePath(); ctx.fill(); ctx.stroke();
  ctx.strokeStyle = '#c3a06c'; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.moveTo(-13, -10); ctx.lineTo(-10, -26); ctx.lineTo(-3, -26); ctx.lineTo(-1, -10); ctx.moveTo(12, -10); ctx.lineTo(9, -25); ctx.lineTo(3, -25); ctx.lineTo(1, -10); ctx.stroke();
  ctx.fillStyle = '#e8ca8f'; ctx.fillRect(-5, -2, 11, 9); ctx.strokeStyle = '#443b35'; ctx.lineWidth = 2; ctx.strokeRect(-5, -2, 11, 9);

  // Trousers and sprinting boots.
  ctx.strokeStyle = '#46504d'; ctx.lineWidth = 9;
  ctx.beginPath(); ctx.moveTo(-12, 20); ctx.lineTo(-19 - run, 39); ctx.lineTo(-32 - run, 41); ctx.moveTo(10, 20); ctx.lineTo(16 + run, 37); ctx.lineTo(29 + run, 40); ctx.stroke();
  ctx.strokeStyle = '#4a352f'; ctx.lineWidth = 7;
  ctx.beginPath(); ctx.moveTo(-32 - run, 41); ctx.lineTo(-40 - run, 41); ctx.moveTo(29 + run, 40); ctx.lineTo(37 + run, 41); ctx.stroke();

  // Kind face, bushy eyebrows, straw hat and a trailing scarf.
  ellipse(ctx, 0, -42, 19, 20, '#d4a36f', 0);
  ctx.fillStyle = '#352e2b';
  ellipse(ctx, -8, -46, 2.4, 3.5, '#302b29', 0, false);
  ellipse(ctx, 8, -46, 2.4, 3.5, '#302b29', 0, false);
  ctx.strokeStyle = '#563b31'; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.moveTo(-13, -51); ctx.lineTo(-3, -49); ctx.moveTo(3, -49); ctx.lineTo(13, -51); ctx.stroke();
  ctx.strokeStyle = '#8a5044'; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.arc(0, -39, 7, 0.15, Math.PI - 0.15); ctx.stroke();
  ctx.fillStyle = '#d3a75c';
  ctx.beginPath(); ctx.ellipse(0, -60, 25, 6, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#bf914d';
  ctx.beginPath(); ctx.moveTo(-16, -61); ctx.quadraticCurveTo(-12, -82, 2, -78); ctx.quadraticCurveTo(15, -75, 16, -60); ctx.closePath(); ctx.fill(); ctx.stroke();
  ctx.strokeStyle = '#f0cd82'; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.ellipse(0, -61, 19, 3, 0, Math.PI, 0); ctx.stroke();
  ctx.restore();
}

function drawHay(ctx, size, time) {
  ctx.fillStyle = '#bc945b'; ctx.beginPath(); ctx.roundRect(-size * 0.42, -size * 0.28, size * 0.84, size * 0.54, size * 0.1); ctx.fill(); ctx.stroke();
  ctx.strokeStyle = '#ead095'; ctx.lineWidth = Math.max(1, size * 0.025);
  for (let i = -2; i <= 2; i += 1) {
    ctx.beginPath(); ctx.moveTo(i * size * 0.13, -size * 0.22); ctx.lineTo(i * size * 0.11 + Math.sin(time + i) * 2, size * 0.18); ctx.stroke();
  }
  ctx.fillStyle = '#42372e'; ctx.font = `700 ${Math.max(8, size * 0.13)}px Arial`;
  ctx.fillText('HOP', -size * 0.12, size * 0.06);
}

function drawCrate(ctx, size) {
  ctx.fillStyle = '#8b5740'; ctx.fillRect(-size * 0.39, -size * 0.31, size * 0.78, size * 0.64); ctx.stroke();
  ctx.strokeStyle = '#d1a36a'; ctx.lineWidth = Math.max(2, size * 0.035);
  ctx.strokeRect(-size * 0.33, -size * 0.25, size * 0.66, size * 0.52);
  ctx.beginPath(); ctx.moveTo(-size * 0.32, -size * 0.23); ctx.lineTo(size * 0.32, size * 0.21); ctx.moveTo(size * 0.32, -size * 0.23); ctx.lineTo(-size * 0.32, size * 0.21); ctx.stroke();
}

function drawOven(ctx, size, time) {
  const glow = 0.48 + Math.sin(time * 4) * 0.13;
  ctx.fillStyle = '#494341'; ctx.beginPath(); ctx.roundRect(-size * 0.42, -size * 0.46, size * 0.84, size * 0.93, size * 0.08); ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#b26b45'; ctx.fillRect(-size * 0.32, -size * 0.34, size * 0.64, size * 0.13);
  ctx.fillStyle = `rgba(242,120,60,${glow})`;
  ctx.beginPath(); ctx.roundRect(-size * 0.31, -size * 0.12, size * 0.62, size * 0.48, size * 0.05); ctx.fill();
  ctx.strokeStyle = '#e0b76e'; ctx.lineWidth = Math.max(2, size * 0.035); ctx.strokeRect(-size * 0.31, -size * 0.12, size * 0.62, size * 0.48);
  ctx.fillStyle = '#ffdc83';
  for (let i = 0; i < 3; i += 1) {
    const flameX = -size * 0.2 + i * size * 0.2;
    ctx.beginPath(); ctx.moveTo(flameX - 5, size * 0.25); ctx.quadraticCurveTo(flameX - 9, size * 0.05, flameX, size * 0.09 - Math.sin(time * 5 + i) * 4); ctx.quadraticCurveTo(flameX + 10, size * 0.19, flameX + 5, size * 0.25); ctx.fill();
  }
  ctx.fillStyle = '#f2ca72';
  for (let i = 0; i < 4; i += 1) {
    const sparkX = -size * 0.26 + i * size * 0.17;
    const sparkY = -size * 0.18 - Math.abs(Math.sin(time * 3.4 + i)) * size * 0.13;
    ctx.beginPath(); ctx.arc(sparkX, sparkY, Math.max(1, size * 0.018), 0, Math.PI * 2); ctx.fill();
  }
  ctx.fillStyle = '#f0d79c'; ctx.font = `800 ${Math.max(9, size * 0.12)}px Arial`;
  ctx.textAlign = 'center'; ctx.fillText('425°', 0, -size * 0.23); ctx.textAlign = 'left';
}

function drawKnife(ctx, size, time) {
  const swing = Math.sin(time * 7) * 0.15;
  ctx.rotate(swing);
  ctx.save();
  ctx.strokeStyle = 'rgba(247,220,159,.64)'; ctx.lineWidth = Math.max(1.5, size * 0.018);
  ctx.beginPath(); ctx.arc(0, -size * 0.08, size * 0.5, Math.PI * 1.12, Math.PI * 1.74); ctx.stroke();
  ctx.strokeStyle = 'rgba(219,92,64,.58)'; ctx.lineWidth = Math.max(1, size * 0.012);
  ctx.beginPath(); ctx.arc(0, -size * 0.08, size * 0.66, Math.PI * 1.16, Math.PI * 1.7); ctx.stroke();
  ctx.restore();
  ctx.fillStyle = '#6f4937';
  ctx.beginPath(); ctx.roundRect(-size * 0.08, size * 0.01, size * 0.16, size * 0.42, size * 0.06); ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#d3d6c9';
  ctx.beginPath(); ctx.moveTo(-size * 0.055, 0); ctx.lineTo(size * 0.055, 0); ctx.lineTo(size * 0.025, -size * 0.56); ctx.quadraticCurveTo(size * 0.02, -size * 0.65, 0, -size * 0.69); ctx.quadraticCurveTo(-size * 0.025, -size * 0.65, -size * 0.025, -size * 0.56); ctx.closePath(); ctx.fill(); ctx.stroke();
  ctx.strokeStyle = '#fff5da'; ctx.lineWidth = Math.max(1, size * 0.025);
  ctx.beginPath(); ctx.moveTo(-size * 0.012, -size * 0.12); ctx.lineTo(-size * 0.006, -size * 0.55); ctx.stroke();
  ctx.fillStyle = '#f7d28a';
  ctx.beginPath(); ctx.arc(size * 0.12, -size * 0.28, Math.max(1.2, size * 0.018), 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#f2c269'; ctx.beginPath(); ctx.arc(0, size * 0.08, size * 0.035, 0, Math.PI * 2); ctx.fill();
}

function drawCorn(ctx, size, time) {
  ctx.rotate(Math.sin(time * 3) * 0.09);
  ctx.fillStyle = '#6c8055';
  ctx.beginPath(); ctx.moveTo(-size * 0.12, size * 0.31); ctx.quadraticCurveTo(-size * 0.47, size * 0.05, -size * 0.25, -size * 0.18); ctx.quadraticCurveTo(-size * 0.06, size * 0.03, 0, size * 0.29); ctx.fill(); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(size * 0.12, size * 0.32); ctx.quadraticCurveTo(size * 0.46, 0, size * 0.2, -size * 0.2); ctx.quadraticCurveTo(size * 0.07, 0, 0, size * 0.29); ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#e7bd63';
  ctx.beginPath(); ctx.ellipse(0, -size * 0.03, size * 0.17, size * 0.38, -0.12, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#fff1bd';
  for (let row = 0; row < 4; row += 1) for (let column = 0; column < 3; column += 1) {
    ctx.beginPath(); ctx.arc(-size * 0.075 + column * size * 0.07, -size * 0.23 + row * size * 0.12, Math.max(1, size * 0.023), 0, Math.PI * 2); ctx.fill();
  }
}

export function drawHazard(ctx, item, x, y, scale, time) {
  const sizes = { hay: 78, crate: 76, oven: 88, knife: 74, corn: 60 };
  const size = sizes[item.type] * scale;
  ctx.save(); ctx.translate(x, y);
  ctx.fillStyle = 'rgba(31,34,31,.25)';
  ctx.beginPath(); ctx.ellipse(0, size * 0.32, size * 0.48, size * 0.15, 0, 0, Math.PI * 2); ctx.fill();
  if (item.type === 'knife') {
    ctx.strokeStyle = 'rgba(229,95,64,.55)'; ctx.lineWidth = Math.max(1.5, size * 0.025);
    ctx.beginPath(); ctx.arc(0, 0, size * 0.46, Math.PI * 1.15, Math.PI * 1.82); ctx.stroke();
  }
  outline(ctx, Math.max(1.5, scale * 2.8));
  if (item.type === 'hay') drawHay(ctx, size, time);
  else if (item.type === 'crate') drawCrate(ctx, size);
  else if (item.type === 'oven') drawOven(ctx, size, time);
  else if (item.type === 'knife') drawKnife(ctx, size, time);
  else drawCorn(ctx, size, time);
  ctx.restore();
}

export function drawHitFlash(ctx, x, y, radius, alpha) {
  ctx.save(); ctx.globalAlpha = alpha; ctx.strokeStyle = '#ffe2a1'; ctx.lineWidth = 4;
  ctx.beginPath(); ctx.arc(x, y, radius, 0, Math.PI * 2); ctx.stroke(); ctx.restore();
}
