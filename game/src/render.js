import { chapterAt, clamp } from './constants.js';
import { drawFarmer, drawHazard, drawHitFlash, drawTurkey } from './characters.js';
import { drawEndScreen, drawHUD, drawPauseScreen, drawTitleScreen, drawToast } from './hud.js';
import { drawWorld, laneScreenX, perspective } from './scene.js';

function drawPursuitCue(ctx, game, width, height, farmerX, farmerY, turkeyX, turkeyY) {
  if (game.pressure < 49) return;
  const alpha = clamp((game.pressure - 40) / 150, 0.05, 0.31);
  ctx.save();
  ctx.fillStyle = `rgba(227,117,67,${alpha})`;
  ctx.beginPath(); ctx.moveTo(farmerX, farmerY - height * 0.025); ctx.lineTo(turkeyX - width * 0.17, turkeyY); ctx.lineTo(turkeyX + width * 0.17, turkeyY); ctx.closePath(); ctx.fill();
  ctx.restore();
}

export function drawGame(ctx, game, width, height, audioMuted = false, reducedMotion = false) {
  ctx.clearRect(0, 0, width, height);
  const visualTime = reducedMotion ? 0 : game.visualTime;
  drawWorld(ctx, game, width, height, visualTime);
  const chapter = chapterAt(game.distance);

  // The farmer stays behind the bird in world depth, but closes the visual gap as pressure rises.
  const farmerZ = 8.7 - game.pressure * 0.027;
  const farmerPoint = perspective(farmerZ, height);
  const farmerX = laneScreenX(game.farmerLane, farmerZ, width, height);
  const farmerY = farmerPoint.y - 12 * farmerPoint.scale;
  const turkeyX = laneScreenX(game.playerLane, 0, width, height);
  const turkeyY = height * 0.835;
  drawPursuitCue(ctx, game, width, height, farmerX, farmerY, turkeyX, turkeyY);

  // Entities are stored nearest-first; draw the farthest one first to preserve overlap.
  for (let i = game.obstacles.length - 1; i >= 0; i -= 1) {
    const item = game.obstacles[i];
    if (item.hit && item.type !== 'corn') continue;
    const point = perspective(item.z, height);
    const x = laneScreenX(item.lane, item.z, width, height);
    const y = point.y;
    drawHazard(ctx, item, x, y, point.scale, visualTime + item.seed);
  }

  const farmerSize = clamp(Math.min(width * 0.075, height * 0.16) * farmerPoint.scale * 1.38, 43, 102);
  drawFarmer(ctx, farmerX, farmerY, farmerSize, visualTime, game.farmerLane);

  const turkeySize = clamp(Math.min(width * 0.105, height * 0.215), 67, 111);
  ctx.save();
  ctx.globalAlpha = 0.48;
  ctx.fillStyle = '#f8dda0';
  ctx.strokeStyle = '#f8dda0';
  ctx.lineWidth = Math.max(2, turkeySize * 0.022);
  ctx.beginPath(); ctx.ellipse(turkeyX, turkeyY - turkeySize * 0.15, turkeySize * 0.57, turkeySize * 0.75, 0, 0, Math.PI * 2); ctx.fill();
  ctx.stroke();
  ctx.restore();
  drawTurkey(ctx, turkeyX, turkeyY, turkeySize, visualTime, game.jumpTime, game.duckTime, game.boostTime, game.effects.length ? 0.3 : 0);
  for (const effect of game.effects) {
    if (effect.kind !== 'hit') continue;
    drawHitFlash(ctx, turkeyX, turkeyY - turkeySize * 0.15, turkeySize * (0.3 + effect.age), 1 - effect.age / 0.36);
  }

  if (game.mode !== 'title') drawHUD(ctx, game, width, height, audioMuted);
  drawToast(ctx, game, width, height);

  if (game.mode === 'title') {
    drawTitleScreen(ctx, game, width, height, audioMuted);
    const turkeySize = clamp(Math.min(width * 0.16, height * 0.3), 104, 148);
    drawFarmer(ctx, width * 0.9, height * 0.68, turkeySize * 0.74, visualTime, 1);
    drawTurkey(ctx, width * 0.79, height * 0.81, turkeySize, visualTime, 0, 0, 0, 0);
  } else if (game.mode === 'paused') drawPauseScreen(ctx, width, height);
  else if (game.mode === 'ended') drawEndScreen(ctx, game, width, height);

  // A small kitchen marker ties the world to the final objective.
  if (chapter.id === 'kitchen' && game.mode === 'running' && game.distance < 1550) {
    ctx.fillStyle = 'rgba(35,42,42,.84)';
    ctx.beginPath(); ctx.roundRect(width * 0.79, height * 0.86, width * 0.17, 24, 8); ctx.fill();
    ctx.fillStyle = '#f0d494'; ctx.font = '800 11px Arial'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText('WINDOW AHEAD', width * 0.875, height * 0.86 + 12);
    ctx.textAlign = 'left';
  }
}
