import { EscapeGame } from './game.js';
import { FowlAudio } from './audio.js';
import { InputController } from './input.js';
import { drawGame } from './render.js';

const canvas = document.querySelector('#game');
const status = document.querySelector('#announcement');
const context = canvas.getContext('2d', { alpha: false, desynchronized: true });
const query = new URLSearchParams(location.search);
const initialSeed = Number(query.get('seed')) || 41;
const game = new EscapeGame(initialSeed);
const audio = new FowlAudio();
const input = new InputController(canvas, game, audio, (message) => { status.textContent = message; });

let width = 0;
let height = 0;
let pixelRatio = 1;
let reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
let previousTime = 0;
let frameCount = 0;
let fps = 0;
let frameTime = 0;
let fpsWindowStart = performance.now();
let lastAnnouncedMode = '';
let previousOutcome = game.outcome;

function resizeCanvas() {
  const rect = canvas.getBoundingClientRect();
  width = Math.max(1, rect.width);
  height = Math.max(1, rect.height);
  pixelRatio = Math.min(window.devicePixelRatio || 1, matchMedia('(pointer: coarse)').matches ? 1.25 : 1.5);
  canvas.width = Math.round(width * pixelRatio);
  canvas.height = Math.round(height * pixelRatio);
  context.setTransform(pixelRatio, 0, 0, pixelRatio, 0, 0);
}

const resizeObserver = new ResizeObserver(resizeCanvas);
resizeObserver.observe(canvas);
window.addEventListener('resize', resizeCanvas, { passive: true });
resizeCanvas();

function announceMode() {
  if (lastAnnouncedMode === game.mode && previousOutcome === game.outcome) return;
  lastAnnouncedMode = game.mode;
  previousOutcome = game.outcome;
  if (game.mode === 'running') status.textContent = `Run started. ${game.chapter}. ${Math.floor(game.distance)} metres.`;
  else if (game.mode === 'paused') status.textContent = 'Paused. Press Escape or Enter to resume.';
  else if (game.mode === 'ended') status.textContent = game.outcome === 'escaped' ? 'Escaped! Press R or Enter to run again.' : 'Caught. Press R or Enter to try again.';
}

function frame(now) {
  const delta = previousTime === 0 ? 0 : Math.min((now - previousTime) / 1000, 0.05);
  previousTime = now;
  frameCount += 1;
  if (now - fpsWindowStart >= 1000) {
    const elapsed = now - fpsWindowStart;
    fps = Math.round(frameCount * 1000 / elapsed);
    frameTime = Math.round(elapsed / frameCount * 100) / 100;
    frameCount = 0;
    fpsWindowStart = now;
  }

  const feathersBefore = game.feathers;
  const cornBefore = game.corn;
  const outcomeBefore = game.outcome;
  game.update(delta);
  if (game.feathers < feathersBefore) audio.play('hit');
  if (game.corn > cornBefore) audio.play('corn');
  if (game.outcome === 'escaped' && outcomeBefore !== 'escaped') audio.play('escaped');

  drawGame(context, game, width, height, audio.muted, reducedMotion);
  announceMode();
  previousOutcome = game.outcome;
  window.requestAnimationFrame(frame);
}

window.requestAnimationFrame(frame);

function setState(name, seed = initialSeed) {
  game.setState(name, seed);
  previousTime = 0;
  lastAnnouncedMode = '';
  return { state: name, ...game.getDiagnostics() };
}

window.__TURKEY_TEST_HOOKS__ = {
  seed(value) { game.setSeed(value); return Number(value) >>> 0; },
  async setState(name) { return setState(name, initialSeed); },
  setPausedForScreenshot(paused) { game.frozen = Boolean(paused); },
  setReducedMotion(value) { reducedMotion = Boolean(value); return reducedMotion; },
  hideDebugUi() { return true; },
};

window.__TURKEY_DIAGNOSTICS__ = {
  get state() { return game.getDiagnostics(); },
  get performance() { return { fps, frameTimeMs: frameTime, dpr: pixelRatio, canvasPixels: canvas.width * canvas.height, reducedMotion }; },
  get renderer() { return { type: 'CanvasRenderingContext2D', calls: 1, dynamicEntities: game.obstacles.length, effects: game.effects.length }; },
};

const requestedShot = query.get('shot');
if (requestedShot) {
  const states = { title: 'title', orchard: 'farm-run', kitchen: 'kitchen-run', escaped: 'end-escaped', caught: 'end-caught' };
  if (states[requestedShot]) setState(states[requestedShot], initialSeed);
}

window.addEventListener('pagehide', () => {
  input.destroy();
  resizeObserver.disconnect();
  audio.context?.close();
}, { once: true });
