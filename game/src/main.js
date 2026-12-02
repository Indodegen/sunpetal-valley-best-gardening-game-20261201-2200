import { CANVAS_W, CANVAS_H } from './config.js';
import { createWorld, resetWorld, updateWorld } from './world.js';
import { createInput } from './input.js';
import { AudioEngine } from './audio.js';
import { render } from './render.js';
import { stageWorld } from './shots.js';
import { seedFromUrl } from './random.js';

const canvas = document.getElementById('game');
canvas.width = CANVAS_W;
canvas.height = CANVAS_H;
const ctx = canvas.getContext('2d');

const params = new URLSearchParams(location.search);
const seed = parseInt(params.get('seed') || '1', 10) || 1;
const shot = params.get('shot');

let world, input, audio;
const audioEngine = new AudioEngine();

if (shot) {
  const staged = stageWorld(shot, seed);
  world = staged.world;
  input = staged.input;
  // freeze gameplay for stable screenshot
  world._frozen = true;
} else {
  world = createWorld(seed);
  input = createInput(canvas);
  world.input = input;
  audio = audioEngine;
  input.audio = audio;
  world.audio = audio;
}

// expose for debugging
window.world = world;

let last = performance.now();
function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000);
  last = now;

  if (!world._frozen) {
    // attach audio if not
    if (!input.audio) { input.audio = audioEngine; }
    world.muted = audioEngine.muted;
    updateWorld(world, dt, input);
    input.clearPressed();
  } else {
    world.muted = false;
  }

  // mute toggle
  if (input.keysPressed && input.keysPressed.has('m')) {
    audioEngine.toggleMute();
    if (world) world.muted = audioEngine.muted;
  }
  // restart
  if (world.gameOver && input.keysPressed && input.keysPressed.has('r')) {
    resetWorld(world, seed);
    world.input = input;
    world._frozen = false;
  }

  render(ctx, world);
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);

// click to unlock audio
window.addEventListener('click', () => audioEngine.ensure(), { once: true });
window.addEventListener('keydown', () => audioEngine.ensure(), { once: true });
