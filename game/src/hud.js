import { CHAPTERS, DISTANCE_TO_ESCAPE, PALETTE, clamp } from './constants.js';

function roundedBox(ctx, x, y, width, height, radius, fill, stroke = null, lineWidth = 1) {
  ctx.beginPath(); ctx.roundRect(x, y, width, height, radius);
  ctx.fillStyle = fill; ctx.fill();
  if (stroke) { ctx.strokeStyle = stroke; ctx.lineWidth = lineWidth; ctx.stroke(); }
}

function fittedText(ctx, text, x, y, maxWidth, size, color, font = 'Arial', weight = 700, align = 'left') {
  ctx.save();
  ctx.textAlign = align;
  ctx.textBaseline = 'middle';
  ctx.font = `${weight} ${size}px ${font}`;
  let actual = size;
  while (ctx.measureText(text).width > maxWidth && actual > 10) {
    actual -= 1;
    ctx.font = `${weight} ${actual}px ${font}`;
  }
  ctx.fillStyle = color;
  ctx.fillText(text, x, y, maxWidth);
  ctx.restore();
}

function drawFeather(ctx, x, y, size, active) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(-0.5);
  ctx.fillStyle = active ? '#d46b4a' : 'rgba(52,48,42,.18)';
  ctx.strokeStyle = active ? '#51372f' : 'rgba(52,48,42,.35)'; ctx.lineWidth = 1.5;
  ctx.beginPath(); ctx.moveTo(0, size * 0.5); ctx.quadraticCurveTo(-size * 0.48, -size * 0.06, 0, -size * 0.5); ctx.quadraticCurveTo(size * 0.48, -size * 0.06, 0, size * 0.5); ctx.fill(); ctx.stroke();
  if (active) { ctx.strokeStyle = '#f0c27d'; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.moveTo(0, size * 0.33); ctx.lineTo(0, -size * 0.34); ctx.stroke(); }
  ctx.restore();
}

export function drawHUD(ctx, game, width, height, muted) {
  const margin = Math.max(12, width * 0.022);
  const top = Math.max(12, height * 0.025);
  const panelH = Math.max(70, Math.min(94, height * 0.135));
  const panelW = width - margin * 2;
  roundedBox(ctx, margin, top, panelW, panelH, 12, 'rgba(244,232,207,.94)', '#383631', 2.4);
  ctx.strokeStyle = 'rgba(142,104,66,.55)'; ctx.lineWidth = 1;
  ctx.beginPath(); ctx.roundRect(margin + 6, top + 6, panelW - 12, panelH - 12, 9); ctx.stroke();

  const ui = clamp(Math.min(width / 1200, height / 680), 0.74, 1);
  const titleY = top + panelH * 0.28;
  fittedText(ctx, 'SCORE', margin + 18, titleY, panelW * 0.16, 12 * ui, '#72523b', 'Arial', 800);
  fittedText(ctx, String(Math.floor(game.score)).padStart(5, '0'), margin + 18, top + panelH * 0.65, panelW * 0.17, 25 * ui, '#2d3334', 'Georgia', 700);

  const progressX = margin + panelW * 0.215;
  const progressW = panelW * 0.46;
  const progressY = top + panelH * 0.49;
  const progress = clamp(game.distance / DISTANCE_TO_ESCAPE, 0, 1);
  ctx.fillStyle = '#77634d'; ctx.fillRect(progressX, progressY, progressW, 8 * ui);
  ctx.fillStyle = '#d87349'; ctx.fillRect(progressX, progressY, progressW * progress, 8 * ui);
  ctx.strokeStyle = '#403a32'; ctx.lineWidth = 1.4; ctx.strokeRect(progressX, progressY, progressW, 8 * ui);
  for (let i = 0; i < CHAPTERS.length; i += 1) {
    const chapter = CHAPTERS[i];
    const x = progressX + progressW * (chapter.end / DISTANCE_TO_ESCAPE);
    ctx.fillStyle = game.distance >= chapter.start ? '#8c4839' : '#796b59';
    ctx.beginPath(); ctx.arc(x, progressY + 4 * ui, 4.5 * ui, 0, Math.PI * 2); ctx.fill();
    const startX = progressX + progressW * (chapter.start / DISTANCE_TO_ESCAPE);
    const segmentW = progressW * ((chapter.end - chapter.start) / DISTANCE_TO_ESCAPE);
    fittedText(ctx, chapter.id === 'orchard' ? 'ORCHARD' : chapter.id === 'barn' ? 'BARN' : 'KITCHEN EXIT', startX + segmentW / 2, top + panelH * 0.78, segmentW - 4, 10.5 * ui, '#554d40', 'Arial', 800, 'center');
  }
  fittedText(ctx, `${Math.floor(game.distance)} m`, progressX + progressW / 2, top + panelH * 0.22, progressW, 17 * ui, '#353733', 'Georgia', 700, 'center');

  const pressureX = margin + panelW * 0.71;
  fittedText(ctx, 'FARMER MOSS', pressureX, titleY, panelW * 0.17, 11.5 * ui, '#72523b', 'Arial', 800);
  const pressureW = panelW * 0.14;
  roundedBox(ctx, pressureX, top + panelH * 0.54, pressureW, 9 * ui, 4, '#66564a');
  roundedBox(ctx, pressureX + 1, top + panelH * 0.54 + 1, Math.max(0, (pressureW - 2) * game.pressure / 100), 7 * ui, 3, game.pressure > 72 ? '#bd5041' : '#7e8b63');
  fittedText(ctx, game.pressure > 72 ? 'CLOSING!' : 'CHASING', pressureX, top + panelH * 0.82, pressureW, 10 * ui, game.pressure > 72 ? '#a74037' : '#5e624d', 'Arial', 800);

  const featherX = margin + panelW * 0.88;
  fittedText(ctx, 'FEATHERS', featherX, titleY, panelW * 0.1, 11.5 * ui, '#72523b', 'Arial', 800);
  for (let i = 0; i < 3; i += 1) drawFeather(ctx, featherX + 10 + i * 20 * ui, top + panelH * 0.67, 17 * ui, i < game.feathers);

  const buttonSize = Math.max(36, 44 * ui);
  const pauseX = width - margin - buttonSize - 5;
  const pauseY = top + 7;
  roundedBox(ctx, pauseX, pauseY, buttonSize, buttonSize, 22, '#293744', '#39352f', 1.4);
  ctx.fillStyle = '#f4e8cf';
  ctx.fillRect(pauseX + buttonSize * 0.35, pauseY + buttonSize * 0.28, buttonSize * 0.09, buttonSize * 0.44);
  ctx.fillRect(pauseX + buttonSize * 0.56, pauseY + buttonSize * 0.28, buttonSize * 0.09, buttonSize * 0.44);
  ctx.beginPath(); ctx.arc(pauseX + buttonSize / 2, pauseY + buttonSize / 2, buttonSize / 2, 0, Math.PI * 2); ctx.strokeStyle = '#3b3933'; ctx.lineWidth = 1; ctx.stroke();

  ctx.fillStyle = 'rgba(32,43,54,.83)';
  roundedBox(ctx, margin + 5, height - 38, Math.min(width - margin * 2 - 10, 590), 26, 8, 'rgba(32,43,54,.78)');
  fittedText(ctx, '← → CHANGE TRACK     SPACE HOP     ↓ DUCK     SHIFT WING-BURST', margin + 17, height - 25, Math.min(width - margin * 2 - 36, 560), 12 * ui, '#f1e5c9', 'Arial', 700);

  if (game.boostCooldown > 0) {
    const ringX = width - margin - buttonSize * 0.55;
    const ringY = height * 0.67;
    ctx.strokeStyle = '#e8bd69'; ctx.lineWidth = 4;
    ctx.beginPath(); ctx.arc(ringX, ringY, 15, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * (1 - game.boostCooldown / 4.2)); ctx.stroke();
    fittedText(ctx, 'SHIFT', ringX, ringY + 25, 70, 10, '#f1e5c9', 'Arial', 800, 'center');
  }

  drawSoundIcon(ctx, width - margin - buttonSize - 62 * ui, pauseY + buttonSize * 0.5, muted, ui);
}

export function drawSoundIcon(ctx, x, y, muted, scale = 1) {
  ctx.save(); ctx.translate(x, y); ctx.scale(scale, scale);
  roundedBox(ctx, -18, -18, 36, 36, 18, '#293744', '#39352f', 1.3);
  ctx.fillStyle = '#f1e5c9';
  ctx.beginPath(); ctx.moveTo(-9, -5); ctx.lineTo(-4, -5); ctx.lineTo(2, -10); ctx.lineTo(2, 10); ctx.lineTo(-4, 5); ctx.lineTo(-9, 5); ctx.closePath(); ctx.fill();
  ctx.strokeStyle = '#f1e5c9'; ctx.lineWidth = 1.8;
  if (muted) { ctx.beginPath(); ctx.moveTo(6, -5); ctx.lineTo(12, 5); ctx.moveTo(12, -5); ctx.lineTo(6, 5); ctx.stroke(); }
  else { ctx.beginPath(); ctx.arc(0, 0, 10, -0.8, 0.8); ctx.stroke(); }
  ctx.restore();
}

function drawButton(ctx, x, y, width, height, label, primary, ui) {
  roundedBox(ctx, x, y + 4, width, height, height * 0.22, '#47372d');
  roundedBox(ctx, x, y, width, height, height * 0.22, primary ? '#e3ad58' : '#f1e5c9', '#40372e', 2);
  ctx.strokeStyle = primary ? '#f7d48c' : '#ab946f'; ctx.lineWidth = 1;
  ctx.beginPath(); ctx.roundRect(x + 5, y + 5, width - 10, height - 10, height * 0.16); ctx.stroke();
  fittedText(ctx, label, x + width / 2, y + height / 2, width - 20, 17 * ui, '#332f2a', 'Arial', 900, 'center');
}

export function drawTitleScreen(ctx, game, width, height, muted) {
  ctx.fillStyle = 'rgba(26,31,36,.18)'; ctx.fillRect(0, 0, width, height);
  const scale = clamp(Math.min(width / 1280, height / 720), 0.72, 1.08);
  const x = width * 0.055; const y = height * 0.14; const panelW = Math.min(width * 0.61, 735 * scale); const panelH = Math.min(height * 0.70, 504 * scale);
  roundedBox(ctx, x, y, panelW, panelH, 18 * scale, 'rgba(38,42,39,.94)', '#e0bd7a', 3 * scale);
  ctx.strokeStyle = 'rgba(241,222,181,.56)'; ctx.lineWidth = 1.3 * scale;
  ctx.beginPath(); ctx.roundRect(x + 9 * scale, y + 9 * scale, panelW - 18 * scale, panelH - 18 * scale, 13 * scale); ctx.stroke();

  fittedText(ctx, 'A VERY FAST BIRD’S VERY LAST ERRAND', x + 28 * scale, y + 36 * scale, panelW - 56 * scale, 13 * scale, '#e6bd73', 'Arial', 800);
  const titleSize = clamp(Math.min(width * 0.055, height * 0.102), 34, 72);
  fittedText(ctx, 'NOT ON', x + 28 * scale, y + 104 * scale, panelW - 56 * scale, titleSize, '#f5ead3', 'Georgia', 700);
  fittedText(ctx, 'THE MENU', x + 28 * scale, y + 172 * scale, panelW - 56 * scale, titleSize, '#e6ae61', 'Georgia', 700);
  ctx.strokeStyle = '#a85843'; ctx.lineWidth = 4 * scale;
  ctx.beginPath(); ctx.moveTo(x + 29 * scale, y + 208 * scale); ctx.lineTo(x + panelW - 30 * scale, y + 208 * scale); ctx.stroke();
  fittedText(ctx, 'Marmalade wants out. Farmer Moss wants dinner.', x + 30 * scale, y + 239 * scale, panelW - 60 * scale, 17 * scale, '#f0e3c6', 'Georgia', 400);
  fittedText(ctx, 'Three feathers. One open window. No reservations.', x + 30 * scale, y + 267 * scale, panelW - 60 * scale, 15 * scale, '#c9c1a8', 'Georgia', 400);

  const buttonY = y + panelH - 113 * scale;
  drawButton(ctx, x + 28 * scale, buttonY, Math.min(panelW - 56 * scale, 278 * scale), 51 * scale, 'START THE ESCAPE', true, scale);
  fittedText(ctx, 'ARROWS / A D  CHANGE LANES     SPACE  HOP     ↓  DUCK     SHIFT  BURST', x + 30 * scale, y + panelH - 29 * scale, panelW - 60 * scale, 10.5 * scale, '#d8c9a9', 'Arial', 700);
  drawSoundIcon(ctx, width - 39, 40, muted, 1);

  ctx.textAlign = 'right'; ctx.textBaseline = 'alphabetic';
  ctx.fillStyle = 'rgba(31,38,38,.9)'; ctx.font = `700 ${Math.max(13, 15 * scale)}px Georgia`;
  ctx.fillText('AN AUTUMN CHASE IN THREE ACTS', width - 35, height - 27);
  ctx.textAlign = 'left';
}

export function drawToast(ctx, game, width, height) {
  if (game.toastTime <= 0 || !game.toast) return;
  const alpha = clamp(Math.min(game.toastTime * 3, 1), 0, 1);
  ctx.save(); ctx.globalAlpha = alpha;
  const boxW = Math.min(width * 0.74, 510);
  roundedBox(ctx, (width - boxW) / 2, height * 0.205, boxW, 38, 9, 'rgba(38,43,43,.88)', '#e6bd73', 1.4);
  fittedText(ctx, game.toast, width / 2, height * 0.205 + 19, boxW - 26, 14, '#f4e6c8', 'Arial', 800, 'center');
  ctx.restore();
}

export function drawPauseScreen(ctx, width, height) {
  const panelW = Math.min(width * 0.76, 470); const panelH = 238;
  ctx.fillStyle = 'rgba(24,30,34,.54)'; ctx.fillRect(0, 0, width, height);
  roundedBox(ctx, (width - panelW) / 2, height * 0.36, panelW, panelH, 15, '#f0e2c4', '#3a3530', 3);
  fittedText(ctx, 'CATCH YOUR BREATH', width / 2, height * 0.36 + 50, panelW - 30, 28, '#333632', 'Georgia', 700, 'center');
  fittedText(ctx, 'Farmer Moss is still looking.', width / 2, height * 0.36 + 92, panelW - 40, 16, '#71563f', 'Georgia', 400, 'center');
  roundedBox(ctx, width / 2 - 127, height * 0.36 + 132, 254, 48, 9, '#e3ad58', '#40372e', 2);
  fittedText(ctx, 'RESUME   [ ESC ]', width / 2, height * 0.36 + 156, 220, 16, '#332f2a', 'Arial', 900, 'center');
}

export function drawEndScreen(ctx, game, width, height) {
  const escaped = game.outcome === 'escaped';
  const accent = escaped ? '#73875f' : '#a4483d';
  ctx.fillStyle = 'rgba(26,30,31,.33)'; ctx.fillRect(0, 0, width, height);
  const panelW = Math.min(width * 0.78, 565); const panelH = 332;
  const panelX = (width - panelW) / 2; const panelY = Math.max(96, (height - panelH) / 2 + 22);
  roundedBox(ctx, panelX, panelY, panelW, panelH, 17, '#f2e6cd', '#393631', 3);
  roundedBox(ctx, panelX + 9, panelY + 9, panelW - 18, panelH - 18, 12, 'rgba(0,0,0,0)', '#bf9d67', 1.5);
  ctx.fillStyle = accent; ctx.fillRect(panelX + 22, panelY + 22, panelW - 44, 7);
  fittedText(ctx, escaped ? 'A FEATHERED GETAWAY' : 'DINNER IS DELAYED', width / 2, panelY + 77, panelW - 55, 31, escaped ? '#526447' : '#8d4138', 'Georgia', 700, 'center');
  fittedText(ctx, escaped ? 'Marmalade found the moonlit window.' : 'Farmer Moss got a little too close.', width / 2, panelY + 119, panelW - 50, 17, '#51483d', 'Georgia', 400, 'center');
  fittedText(ctx, escaped ? 'The table can wait.' : 'The bird gets one more try.', width / 2, panelY + 147, panelW - 50, 15, '#766550', 'Georgia', 400, 'center');

  ctx.strokeStyle = '#c7b28f'; ctx.lineWidth = 1;
  ctx.beginPath(); ctx.moveTo(panelX + 56, panelY + 177); ctx.lineTo(panelX + panelW - 56, panelY + 177); ctx.stroke();
  fittedText(ctx, 'DISTANCE', width / 2 - 80, panelY + 201, 135, 11, '#7d6b55', 'Arial', 800, 'center');
  fittedText(ctx, `${Math.floor(game.distance)} m`, width / 2 - 80, panelY + 228, 135, 21, '#303536', 'Georgia', 700, 'center');
  fittedText(ctx, 'SCORE', width / 2 + 80, panelY + 201, 135, 11, '#7d6b55', 'Arial', 800, 'center');
  fittedText(ctx, String(Math.floor(game.score)).padStart(5, '0'), width / 2 + 80, panelY + 228, 135, 21, '#303536', 'Georgia', 700, 'center');

  roundedBox(ctx, width / 2 - 142, panelY + 259, 284, 48, 9, '#e3ad58', '#40372e', 2);
  fittedText(ctx, 'RUN IT BACK   [ R ]', width / 2, panelY + 283, 250, 16, '#332f2a', 'Arial', 900, 'center');
  fittedText(ctx, 'CLICK OR PRESS ENTER TO RESTART', width / 2, panelY + 320, panelW - 40, 10.5, '#6b614f', 'Arial', 800, 'center');
}
