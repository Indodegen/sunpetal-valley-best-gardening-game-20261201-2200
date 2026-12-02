import { DAY_LENGTH, BED_SIZE } from './config.js';
import { createWorld, updateWorld } from './world.js';

function clickBed(input, bed) {
  input.click = { x: bed.x + BED_SIZE / 2, y: bed.y + BED_SIZE / 2 };
}

function runSteps(w, input, n, dt = 0.25) {
  for (let i = 0; i < n; i++) {
    updateWorld(w, dt, input);
    input.keysPressed.clear();
    input.click = null;
  }
}

const TYPES = ['sunpetal', 'tomato', 'carrot', 'pumpkin', 'strawberry'];
const PROG = [0, 0.25, 0.55, 0.82, 1.0];

function fillGarden(w, ripeBoost = false) {
  for (let i = 0; i < w.beds.length; i++) {
    const bed = w.beds[i];
    bed.tilled = true;
    bed.moisture = 0.9;
    bed.sparkles = [];
    let type = TYPES[i % TYPES.length];
    let stage = i % 5; // 0..4 distinct across beds
    if (ripeBoost && (i % 2 === 0)) stage = 4;
    if (ripeBoost) {
      // vary ripe fruits prominently
      const ripeTypes = ['pumpkin', 'tomato', 'sunpetal', 'strawberry', 'tomato', 'pumpkin'];
      type = ripeTypes[i % ripeTypes.length];
    }
    bed.plant = { type, stage, progress: PROG[stage], wateredDays: 1 };
  }
}

export function stageWorld(shot, seed = 1) {
  const w = createWorld(seed);
  const input = { keys: new Set(), keysPressed: new Set(), mouse: { x: w.gardener.x, y: w.gardener.y, down: false }, click: null, clearPressed() { this.keysPressed.clear(); }, audio: null };
  w.input = input;
  w.shot = shot;
  w.dusk = false;

  if (shot === 'cover') {
    fillGarden(w);
    w.gardener.x = 640; w.gardener.y = 290;
    w.gardener.tool = 2;
    w.seasonIndex = 0; w.day = 2; w.timeOfDay = DAY_LENGTH * 0.35;
  } else if (shot === 'water') {
    fillGarden(w);
    const bed = w.beds[1];
    bed.moisture = 1.0;
    for (let i = 0; i < 6; i++) bed.sparkles.push({ x: (i * 13) % BED_SIZE, y: (i * 7) % BED_SIZE, life: 1 });
    w.gardener.tool = 2;
    w.gardener.x = bed.x + BED_SIZE / 2;
    w.gardener.y = bed.y + BED_SIZE / 2;
    w.seasonIndex = 0; w.day = 2; w.timeOfDay = DAY_LENGTH * 0.35;
  } else if (shot === 'harvest') {
    fillGarden(w, true);
    // ensure ripe fruits visible; set several beds ripe explicitly
    for (const idx of [0, 2, 4, 6, 8, 10]) {
      const bed = w.beds[idx];
      bed.plant.stage = 4;
      bed.plant.progress = 1.0;
      bed.moisture = 0.9;
    }
    w.harvestInv['sunpetal'] = 2;
    w.harvestInv['tomato'] = 3;
    w.harvestInv['pumpkin'] = 1;
    w.coins = 20 + 95;
    w.gardener.tool = 3;
    w.gardener.x = 640; w.gardener.y = 300;
    w.seasonIndex = 1; w.day = 4; w.timeOfDay = DAY_LENGTH * 0.4;
  } else if (shot === 'season') {
    fillGarden(w);
    w.seasonIndex = 2;
    w.day = 3;
    w.timeOfDay = DAY_LENGTH * 0.82;
    w.dusk = true;
    for (let i = 0; i < 100; i++) {
      w.particles.push({ x: w.rng.next() * 1280, y: w.rng.next() * 480, vx: (w.rng.next() - 0.5) * 30, vy: 20 + w.rng.next() * 40, life: 6, type: 'leaf', phase: w.rng.next() * Math.PI * 2 });
    }
    w.gardener.x = 640; w.gardener.y = 290;
    w.gardener.tool = 2;
  }
  w.muted = false;
  return { world: w, input };
}