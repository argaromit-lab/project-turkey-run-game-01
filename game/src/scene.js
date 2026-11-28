import { chapterAt, clamp, PALETTE } from './constants.js';

let grainPattern = null;

function getGrainPattern(ctx) {
  if (grainPattern) return grainPattern;
  const paper = document.createElement('canvas');
  paper.width = 128;
  paper.height = 128;
  const texture = paper.getContext('2d');
  let seed = 717;
  const next = () => {
    seed = (seed * 1664525 + 1013904223) >>> 0;
    return seed / 4294967296;
  };
  texture.fillStyle = '#fff3d9';
  texture.fillRect(0, 0, 128, 128);
  for (let i = 0; i < 340; i += 1) {
    const alpha = 0.025 + next() * 0.085;
    texture.fillStyle = `rgba(37,35,29,${alpha})`;
    texture.fillRect(next() * 128, next() * 128, 0.5 + next() * 1.5, 0.5 + next() * 1.5);
  }
  grainPattern = ctx.createPattern(paper, 'repeat');
  return grainPattern;
}

function polygon(ctx, points, fill, stroke = null, width = 1) {
  ctx.beginPath();
  ctx.moveTo(points[0][0], points[0][1]);
  for (let i = 1; i < points.length; i += 1) ctx.lineTo(points[i][0], points[i][1]);
  ctx.closePath();
  ctx.fillStyle = fill;
  ctx.fill();
  if (stroke) { ctx.strokeStyle = stroke; ctx.lineWidth = width; ctx.stroke(); }
}

function drawOrchard(ctx, w, h, time) {
  const horizon = h * 0.285;
  polygon(ctx, [[0, horizon + 82], [w * 0.13, horizon + 16], [w * 0.29, horizon + 95], [w * 0.48, horizon + 10], [w * 0.68, horizon + 89], [w * 0.88, horizon + 22], [w, horizon + 76], [w, h], [0, h]], '#59654e');
  polygon(ctx, [[0, horizon + 133], [w * 0.2, horizon + 70], [w * 0.37, horizon + 142], [w * 0.58, horizon + 64], [w * 0.82, horizon + 149], [w, horizon + 86], [w, h], [0, h]], '#4c594a');

  const barnX = w * 0.09;
  const barnY = horizon + 13;
  const barnW = Math.min(w * 0.22, h * 0.33);
  const barnH = h * 0.28;
  polygon(ctx, [[barnX - 8, barnY + 36], [barnX + barnW * 0.49, barnY - 18], [barnX + barnW + 9, barnY + 34], [barnX + barnW, barnY + barnH], [barnX, barnY + barnH]], '#9b4d3c', '#352f2b', 4);
  ctx.fillStyle = '#d8b779';
  ctx.fillRect(barnX + barnW * 0.34, barnY + barnH * 0.53, barnW * 0.34, barnH * 0.47);
  ctx.strokeStyle = '#5a4037'; ctx.lineWidth = 3;
  ctx.strokeRect(barnX + barnW * 0.34, barnY + barnH * 0.53, barnW * 0.34, barnH * 0.47);
  ctx.beginPath(); ctx.moveTo(barnX + barnW * 0.34, barnY + barnH); ctx.lineTo(barnX + barnW * 0.68, barnY + barnH * 0.53); ctx.moveTo(barnX + barnW * 0.68, barnY + barnH); ctx.lineTo(barnX + barnW * 0.34, barnY + barnH * 0.53); ctx.stroke();

  for (let i = 0; i < 7; i += 1) {
    const x = w * (0.53 + i * 0.077);
    const bob = Math.sin(time * 0.55 + i * 3) * 3;
    ctx.fillStyle = '#40382f';
    ctx.fillRect(x - 4, horizon + 58, 8, h * 0.13);
    ctx.fillStyle = i % 2 ? '#c37a48' : '#b56940';
    ctx.beginPath(); ctx.ellipse(x, horizon + 48 + bob, w * 0.035, h * 0.055, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#db9b5a';
    for (let dot = 0; dot < 3; dot += 1) {
      ctx.beginPath(); ctx.arc(x - 9 + dot * 9, horizon + 42 + bob + (dot % 2) * 8, 2.2, 0, Math.PI * 2); ctx.fill();
    }
  }
  ctx.strokeStyle = '#b89b68'; ctx.lineWidth = 3;
  for (let rail = 0; rail < 2; rail += 1) {
    const y = horizon + 110 + rail * 18;
    ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(w * 0.1, y - 11); ctx.lineTo(w, y + 6); ctx.stroke();
  }
  for (let x = 0; x < w; x += w * 0.09) {
    ctx.fillStyle = '#d4b374';
    ctx.fillRect(x, horizon + 94, 5, 60);
  }
}

function drawBarn(ctx, w, h, time) {
  const wall = ctx.createLinearGradient(0, 0, w, 0);
  wall.addColorStop(0, '#503a35'); wall.addColorStop(0.5, '#755146'); wall.addColorStop(1, '#493832');
  ctx.fillStyle = wall;
  ctx.fillRect(0, 0, w, h * 0.62);
  ctx.strokeStyle = 'rgba(32,26,25,.27)'; ctx.lineWidth = 2;
  for (let x = 0; x < w; x += w * 0.075) {
    ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, h * 0.64); ctx.stroke();
  }
  ctx.strokeStyle = '#ad7e57'; ctx.lineWidth = 8;
  ctx.beginPath(); ctx.moveTo(0, h * 0.17); ctx.lineTo(w, h * 0.17); ctx.moveTo(w * 0.5, 0); ctx.lineTo(w * 0.5, h * 0.54); ctx.stroke();
  ctx.strokeStyle = 'rgba(238,190,112,.5)'; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.moveTo(w * 0.5, 0); ctx.lineTo(w * 0.18, h * 0.44); ctx.moveTo(w * 0.5, 0); ctx.lineTo(w * 0.83, h * 0.44); ctx.stroke();

  for (let i = 0; i < 5; i += 1) {
    const x = w * (0.14 + i * 0.18);
    const sway = Math.sin(time * 1.2 + i) * 2;
    ctx.strokeStyle = '#352e2a'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x + sway, h * 0.17); ctx.stroke();
    ctx.fillStyle = '#e8b85f';
    ctx.beginPath(); ctx.ellipse(x + sway, h * 0.19, 8, 13, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = 'rgba(244,184,91,.12)';
    ctx.beginPath(); ctx.ellipse(x + sway, h * 0.28, 28, 38, 0, 0, Math.PI * 2); ctx.fill();
  }
  // Hayloft bundles and a little round window give the barn a readable silhouette.
  ctx.fillStyle = '#d5ae69';
  for (let i = 0; i < 4; i += 1) {
    ctx.beginPath(); ctx.ellipse(w * (0.2 + i * 0.18), h * 0.47, w * 0.055, h * 0.042, 0, 0, Math.PI * 2); ctx.fill();
  }
  ctx.fillStyle = '#efbd67';
  ctx.beginPath(); ctx.arc(w * 0.5, h * 0.27, Math.min(w, h) * 0.052, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = '#3a302d'; ctx.lineWidth = 5; ctx.stroke();
  ctx.fillStyle = '#e2b85e'; ctx.fillRect(0, h * 0.55, w, h * 0.09);
}

function drawKitchen(ctx, w, h, time) {
  const tileH = h * 0.52;
  const kitchenWall = ctx.createLinearGradient(0, 0, w, tileH);
  kitchenWall.addColorStop(0, '#c69b70'); kitchenWall.addColorStop(0.55, '#d1aa78'); kitchenWall.addColorStop(1, '#b88161');
  ctx.fillStyle = kitchenWall; ctx.fillRect(0, 0, w, tileH);
  ctx.strokeStyle = 'rgba(73,65,56,.25)'; ctx.lineWidth = 2;
  for (let x = 0; x < w; x += w * 0.075) {
    ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, tileH); ctx.stroke();
  }
  for (let y = h * 0.1; y < tileH; y += h * 0.11) {
    ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(w, y); ctx.stroke();
  }
  // Checkered curtain and a blue-hour window: the route back outside is visible.
  const wx = w * 0.69; const wy = h * 0.12; const ww = w * 0.22; const wh = h * 0.28;
  ctx.fillStyle = '#354852'; ctx.fillRect(wx - 5, wy - 5, ww + 10, wh + 10);
  const windowSky = ctx.createLinearGradient(0, wy, 0, wy + wh);
  windowSky.addColorStop(0, '#526c75'); windowSky.addColorStop(1, '#e49b67');
  ctx.fillStyle = windowSky; ctx.fillRect(wx, wy, ww, wh);
  ctx.fillStyle = '#e2bc7f';
  for (let i = 0; i < 3; i += 1) {
    const sx = wx + ww * (0.2 + i * 0.31);
    ctx.beginPath(); ctx.moveTo(sx, wy); ctx.lineTo(sx + Math.sin(time + i) * 4, wy + wh * 0.26); ctx.lineTo(sx + ww * 0.14, wy + wh * 0.26); ctx.lineTo(sx + ww * 0.12, wy); ctx.fill();
  }
  ctx.strokeStyle = '#e2c995'; ctx.lineWidth = 8;
  ctx.beginPath(); ctx.moveTo(wx + ww * 0.5, wy); ctx.lineTo(wx + ww * 0.5, wy + wh); ctx.moveTo(wx, wy + wh * 0.55); ctx.lineTo(wx + ww, wy + wh * 0.55); ctx.stroke();

  // Copper cookware and cupboards frame the track without obscuring its hazards.
  for (let i = 0; i < 4; i += 1) {
    const x = w * (0.05 + i * 0.17);
    ctx.fillStyle = '#805844'; ctx.fillRect(x, h * 0.11, w * 0.12, h * 0.28);
    ctx.strokeStyle = '#d1a76a'; ctx.lineWidth = 3; ctx.strokeRect(x + 4, h * 0.12 + 4, w * 0.12 - 8, h * 0.26 - 8);
    ctx.fillStyle = '#dbb66f'; ctx.beginPath(); ctx.arc(x + w * 0.06, h * 0.27, 3, 0, Math.PI * 2); ctx.fill();
  }

  const ovenX = w * 0.055; const ovenY = h * 0.315; const ovenW = Math.min(w * 0.16, h * 0.26); const ovenH = h * 0.24;
  ctx.fillStyle = '#33383a'; ctx.fillRect(ovenX - 7, ovenY - 8, ovenW + 14, ovenH + 15);
  ctx.fillStyle = '#61463b'; ctx.fillRect(ovenX, ovenY, ovenW, ovenH);
  ctx.strokeStyle = '#d39b55'; ctx.lineWidth = 4; ctx.strokeRect(ovenX + 7, ovenY + 8, ovenW - 14, ovenH - 14);
  const fire = ctx.createRadialGradient(ovenX + ovenW * 0.5, ovenY + ovenH * 0.75, 2, ovenX + ovenW * 0.5, ovenY + ovenH * 0.75, ovenW * 0.6);
  fire.addColorStop(0, '#ffcf69'); fire.addColorStop(0.55, '#dd7040'); fire.addColorStop(1, 'rgba(144,65,46,0)');
  ctx.fillStyle = fire; ctx.fillRect(ovenX + 9, ovenY + 13, ovenW - 18, ovenH - 22);
  ctx.fillStyle = '#e4b45e'; ctx.fillRect(ovenX + ovenW * 0.28, ovenY + 5, ovenW * 0.44, 6);
  ctx.fillStyle = 'rgba(242,167,90,.22)';
  ctx.beginPath(); ctx.ellipse(ovenX + ovenW * 0.5, ovenY + ovenH, ovenW * 0.95, h * 0.04 + Math.sin(time * 2) * 2, 0, 0, Math.PI * 2); ctx.fill();
  // A stitched red-and-cream counter runner makes the kitchen chapter instantly distinct.
  ctx.fillStyle = '#8d453e'; ctx.fillRect(0, h * 0.54, w, h * 0.11);
  for (let row = 0; row < 2; row += 1) for (let column = 0; column < 18; column += 1) {
    ctx.fillStyle = (row + column) % 2 ? '#f1d6a4' : '#b6604b';
    ctx.fillRect(column * w / 18, h * 0.54 + row * h * 0.055, w / 18 + 1, h * 0.055 + 1);
  }
  ctx.fillStyle = 'rgba(247,215,151,.34)';
  for (let i = 0; i < 3; i += 1) {
    const x = w * (0.12 + i * 0.075);
    ctx.beginPath(); ctx.moveTo(x, h * 0.31); ctx.bezierCurveTo(x - 8, h * 0.27, x + 9, h * 0.23, x, h * 0.19); ctx.strokeStyle = 'rgba(247,215,151,.5)'; ctx.lineWidth = 2; ctx.stroke();
  }
}

export function perspective(z, height) {
  const progress = clamp(1 - z / 24, 0, 1);
  const eased = progress * progress * (3 - 2 * progress);
  return { progress, eased, y: height * (0.285 + eased * 0.61), scale: 0.22 + eased * 0.95 };
}

export function laneScreenX(lane, z, width, height) {
  const { eased } = perspective(z, height);
  const spread = width * (0.085 + eased * 0.255);
  return width * 0.5 + lane * spread;
}

export function drawWorld(ctx, game, width, height, visualTime = game.visualTime) {
  const chapter = chapterAt(game.distance);
  const bg = ctx.createLinearGradient(0, 0, 0, height);
  bg.addColorStop(0, chapter.sky); bg.addColorStop(0.29, '#d99a6c'); bg.addColorStop(0.47, '#dec18a'); bg.addColorStop(1, chapter.ground);
  ctx.fillStyle = bg; ctx.fillRect(0, 0, width, height);

  const sunX = width * (chapter.id === 'kitchen' ? 0.82 : 0.77);
  ctx.fillStyle = 'rgba(255,223,160,.62)';
  ctx.beginPath(); ctx.arc(sunX, height * 0.2, Math.min(width, height) * 0.057, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = 'rgba(255,236,189,.18)';
  ctx.beginPath(); ctx.arc(sunX, height * 0.2, Math.min(width, height) * 0.093, 0, Math.PI * 2); ctx.fill();

  if (chapter.id === 'orchard') drawOrchard(ctx, width, height, visualTime);
  else if (chapter.id === 'barn') drawBarn(ctx, width, height, visualTime);
  else drawKitchen(ctx, width, height, visualTime);

  const horizon = height * 0.285;
  const roadBottom = height * 0.94;
  const roadGradient = ctx.createLinearGradient(0, horizon, 0, roadBottom);
  roadGradient.addColorStop(0, '#8f7c68');
  roadGradient.addColorStop(0.48, chapter.road);
  roadGradient.addColorStop(1, '#5e5148');
  polygon(ctx, [
    [width * 0.42, horizon], [width * 0.58, horizon], [width * 0.96, roadBottom], [width * 0.04, roadBottom],
  ], roadGradient, '#332f2b', Math.max(2, width * 0.003));

  // Edge strips and the two converging seams keep all three paths easy to read.
  ctx.strokeStyle = '#dabd88'; ctx.lineWidth = Math.max(2, width * 0.004);
  ctx.beginPath();
  ctx.moveTo(width * 0.42, horizon); ctx.lineTo(width * 0.04, roadBottom);
  ctx.moveTo(width * 0.58, horizon); ctx.lineTo(width * 0.96, roadBottom);
  ctx.stroke();
  ctx.strokeStyle = 'rgba(245,224,187,.37)'; ctx.lineWidth = Math.max(1, width * 0.0018);
  for (const lane of [-1, 1]) {
    ctx.beginPath(); ctx.moveTo(width * (0.5 + lane * 0.053), horizon); ctx.lineTo(width * (0.5 + lane * 0.29), roadBottom); ctx.stroke();
  }

  // Broken lane marks drift toward the player; no geometry is created per frame.
  const dashOffset = (game.distance * 0.42) % 100;
  ctx.fillStyle = 'rgba(243,222,182,.28)';
  for (let i = -1; i < 7; i += 1) {
    const y = horizon + ((i * 100 + dashOffset) % (roadBottom - horizon));
    const t = (y - horizon) / (roadBottom - horizon);
    const dashWidth = width * (0.003 + t * 0.005);
    const dashHeight = height * (0.006 + t * 0.012);
    for (const lane of [-1, 1]) ctx.fillRect(width * 0.5 + lane * (width * (0.055 + t * 0.28)) - dashWidth / 2, y, dashWidth, dashHeight);
  }

  if (chapter.id !== 'kitchen') {
    for (let side = -1; side <= 1; side += 2) {
      const railX = side < 0 ? width * 0.035 : width * 0.965;
      ctx.strokeStyle = '#c6a275'; ctx.lineWidth = Math.max(2, width * 0.003);
      ctx.beginPath(); ctx.moveTo(width * (side < 0 ? 0.12 : 0.88), height * 0.66); ctx.lineTo(railX, height * 0.95); ctx.stroke();
      for (let i = 0; i < 6; i += 1) {
        const y = height * (0.68 + i * 0.048);
        const x = width * (side < 0 ? 0.12 - i * 0.013 : 0.88 + i * 0.013);
        ctx.fillStyle = '#8d684b'; ctx.fillRect(x - width * 0.004, y, width * 0.008, height * 0.055);
      }
    }
  } else {
    ctx.strokeStyle = 'rgba(56,48,43,.18)'; ctx.lineWidth = 2;
    for (let y = height * 0.67; y < height; y += height * 0.055) {
      ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(width, y); ctx.stroke();
    }
  }

  const pattern = getGrainPattern(ctx);
  if (pattern) {
    ctx.save(); ctx.globalAlpha = 0.15; ctx.fillStyle = pattern; ctx.fillRect(0, 0, width, height); ctx.restore();
  }
}
