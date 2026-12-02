import { CANVAS_W, CANVAS_H, SEASONS, DAYS_PER_SEASON, DAY_LENGTH, TARGET_COINS,
  PLANTS, PLANT_KEYS, STAGE_NAMES, STAGE_THRESH, GROWTH_MULT_BASE, FAVORITE_BONUS,
  MOISTURE_DECAY, WATER_FULL, GRID_COLS, GRID_ROWS, BED_SIZE, BED_GAP, GRID_X, GRID_Y,
  GARDENER_SPEED, SEED_SHOP, QUESTS, RAIN_CHANCE } from './config.js';
import { RNG } from './random.js';

export function createWorld(seed = 1) {
  const rng = new RNG(seed);
  const beds = [];
  for (let r = 0; r < GRID_ROWS; r++) {
    for (let c = 0; c < GRID_COLS; c++) {
      beds.push({
        r, c,
        x: GRID_X + c * (BED_SIZE + BED_GAP),
        y: GRID_Y + r * (BED_SIZE + BED_GAP),
        tilled: false,
        moisture: 0,
        plant: null,
        sparkles: [],
      });
    }
  }
  const world = {
    seed,
    rng,
    beds,
    gardener: { x: CANVAS_W / 2, y: CANVAS_H / 2 + 40, dir: 0, tool: 0, selectedSeed: PLANT_KEYS[0] },
    seasonIndex: 0,
    day: 1, // 1..7 within season
    timeOfDay: 0, // seconds into day
    totalDays: 0,
    coins: 20,
    seedInv: { sunpetal: 3, tomato: 2, carrot: 2, pumpkin: 1, strawberry: 2 },
    harvestInv: {},
    quest: null,
    questProgress: 0,
    gameOver: false,
    won: false,
    stats: { harvested: {}, coinsEarned: 0, daysSurvived: 0 },
    particles: [],
    insects: [],
    rain: 0, // 0..1 intensity
    marketStall: { x: 1080, y: 300, w: 80, h: 60 },
    shop: { x: 150, y: 300, w: 80, h: 60 },
    orderBoard: { x: 600, y: 110, w: 120, h: 40 },
    // input state attached later
    input: null,
    audio: null,
    muted: false,
    messages: [],
    floatingTexts: [],
  };
  // insects
  for (let i = 0; i < 6; i++) {
    world.insects.push({
      x: rng.next() * CANVAS_W,
      y: rng.next() * CANVAS_H * 0.6 + 40,
      vx: (rng.next() - 0.5) * 40,
      vy: (rng.next() - 0.5) * 20,
      type: rng.next() > 0.5 ? 'bee' : 'butterfly',
      phase: rng.next() * Math.PI * 2,
    });
  }
  world.quest = pickQuest(world);
  return world;
}

function pickQuest(world) {
  const q = world.rng.pick(QUESTS);
  return { ...q, progress: 0, completed: false };
}

export function seasonName(w) { return SEASONS[w.seasonIndex]; }

export function growthMultiplier(w, plantKey) {
  const base = GROWTH_MULT_BASE[seasonName(w)] ?? 1;
  const bonus = (PLANTS[plantKey].favorite === seasonName(w)) ? FAVORITE_BONUS : 0;
  return base + bonus;
}

export function bedAt(w, x, y) {
  for (const b of w.beds) {
    if (x >= b.x && x <= b.x + BED_SIZE && y >= b.y && y <= b.y + BED_SIZE) return b;
  }
  return null;
}

export function near(w, obj, dist = 70) {
  const cx = obj.x + (obj.w || 0) / 2;
  const cy = obj.y + (obj.h || 0) / 2;
  const dx = w.gardener.x - cx;
  const dy = w.gardener.y - cy;
  return Math.hypot(dx, dy) < dist;
}

export function tillBed(bed) {
  if (bed.plant) return false;
  bed.tilled = true;
  bed.moisture = 0;
  return true;
}

export function plantSeed(w, bed, type) {
  if (!bed.tilled || bed.plant) return false;
  if ((w.seedInv[type] || 0) <= 0) return false;
  bed.plant = { type, stage: 0, progress: 0, wateredDays: 0 };
  w.seedInv[type]--;
  return true;
}

export function waterBed(w, bed) {
  if (!bed.tilled) return false;
  bed.moisture = WATER_FULL;
  // sparkle
  for (let i = 0; i < 6; i++) {
    bed.sparkles.push({ x: w.rng.next() * BED_SIZE, y: w.rng.next() * BED_SIZE, life: 1 });
  }
  return true;
}

export function harvestBed(w, bed) {
  if (!bed.plant || bed.plant.stage < 4) return false;
  const type = bed.plant.type;
  w.harvestInv[type] = (w.harvestInv[type] || 0) + 1;
  w.stats.harvested[type] = (w.stats.harvested[type] || 0) + 1;
  bed.plant = null;
  bed.tilled = true;
  bed.moisture = Math.max(bed.moisture, 0.3);
  // quest progress
  if (w.quest && !w.quest.completed && w.quest.target === type) {
    w.quest.progress++;
    if (w.quest.progress >= w.quest.count) {
      w.quest.completed = true;
      w.coins += w.quest.reward;
      w.stats.coinsEarned += w.quest.reward;
      w.floatingTexts.push({ x: bed.x + BED_SIZE/2, y: bed.y, text: `+${w.quest.reward} quest`, life: 2, color: '#ffd84a' });
      // new quest next day? generate new
      setTimeout(() => {}, 0);
      w.quest = pickQuest(w);
    }
  }
  return true;
}

export function sellHarvest(w) {
  let total = 0;
  for (const k of Object.keys(w.harvestInv)) {
    const n = w.harvestInv[k] || 0;
    if (n > 0) {
      total += n * PLANTS[k].sell;
      w.harvestInv[k] = 0;
    }
  }
  if (total > 0) {
    w.coins += total;
    w.stats.coinsEarned += total;
    w.floatingTexts.push({ x: w.marketStall.x, y: w.marketStall.y, text: `+${total} coins`, life: 2, color: '#ffd84a' });
  }
  return total;
}

export function buySeed(w, type) {
  const item = SEED_SHOP.find(s => s.key === type);
  if (!item) return false;
  if (w.coins < item.cost) return false;
  w.coins -= item.cost;
  w.seedInv[type] = (w.seedInv[type] || 0) + 1;
  return true;
}

function updatePlants(w, dt) {
  const season = seasonName(w);
  for (const bed of w.beds) {
    if (!bed.plant) continue;
    const p = bed.plant;
    const mult = growthMultiplier(w, p.type);
    // moisture decay
    bed.moisture = Math.max(0, bed.moisture - MOISTURE_DECAY * (dt / DAY_LENGTH));
    if (bed.moisture <= 0.01) continue; // dry stops growth
    const growDays = PLANTS[p.type].growDays;
    const progressPerSec = (1 / (growDays * DAY_LENGTH)) * mult * Math.min(1, bed.moisture + 0.3);
    p.progress = Math.min(1, p.progress + progressPerSec * dt);
    // stage
    let stage = 0;
    for (let i = 0; i < STAGE_THRESH.length; i++) {
      if (p.progress >= STAGE_THRESH[i]) stage = i;
    }
    p.stage = stage;
  }
  // sparkles decay
  for (const bed of w.beds) {
    for (const s of bed.sparkles) s.life -= dt * 0.8;
    bed.sparkles = bed.sparkles.filter(s => s.life > 0);
  }
}

function updateCalendar(w, dt) {
  w.timeOfDay += dt;
  if (w.timeOfDay >= DAY_LENGTH) {
    w.timeOfDay -= DAY_LENGTH;
    w.day++;
    w.stats.daysSurvived++;
    if (w.day > DAYS_PER_SEASON) {
      w.day = 1;
      w.seasonIndex++;
      if (w.seasonIndex >= SEASONS.length) w.seasonIndex = SEASONS.length - 1;
      // game over at end of summer (seasonIndex becomes 2)
      if (w.seasonIndex === 2 && /* just transitioned from summer */ true) {
        // We'll handle game over in main? Use flag when summer ended
      }
    }
  }
}

// We'll expose a function to check game over condition
export function checkGameOver(w) {
  if (w.gameOver) return;
  // win if coins target during summer or earlier
  if (w.coins >= TARGET_COINS && w.seasonIndex <= 1) {
    w.gameOver = true; w.won = true; return;
  }
  // lose if summer ended without target
  // detect: seasonIndex>=2 (autumn) and coins<TARGET
  if (w.seasonIndex >= 2 && w.coins < TARGET_COINS) {
    w.gameOver = true; w.won = false; return;
  }
}

export function updateWorld(w, dt, input) {
  if (w.gameOver) return;
  // movement
  const g = w.gardener;
  let mx = 0, my = 0;
  if (input) {
    if (input.keys.has('w') || input.keys.has('arrowup')) my -= 1;
    if (input.keys.has('s') || input.keys.has('arrowdown')) my += 1;
    if (input.keys.has('a') || input.keys.has('arrowleft')) mx -= 1;
    if (input.keys.has('d') || input.keys.has('arrowright')) mx += 1;
  }
  const len = Math.hypot(mx, my) || 1;
  g.x = Math.max(20, Math.min(CANVAS_W - 20, g.x + (mx / len) * GARDENER_SPEED * dt));
  g.y = Math.max(20, Math.min(CANVAS_H - 20, g.y + (my / len) * GARDENER_SPEED * dt));
  if (mx !== 0 || my !== 0) g.dir = Math.atan2(my, mx);

  // tool switch
  if (input) {
    for (let i = 0; i < 4; i++) {
      if (input.keysPressed.has(String(i + 1))) g.tool = i;
    }
    if (input.keysPressed.has('q')) {
      // cycle seed selection
      const idx = PLANT_KEYS.indexOf(g.selectedSeed);
      g.selectedSeed = PLANT_KEYS[(idx + 1) % PLANT_KEYS.length];
    }
  }

  // interactions on click
  if (input && input.click) {
    const { x, y } = input.click;
    const bed = bedAt(w, x, y);
    if (bed) {
      const tool = g.tool;
      let acted = false;
      if (tool === 0) acted = tillBed(bed);
      else if (tool === 1) acted = plantSeed(w, bed, g.selectedSeed);
      else if (tool === 2) acted = waterBed(w, bed);
      else if (tool === 3) acted = harvestBed(w, bed);
      if (acted) {
        if (input.audio) {
          if (tool === 0) input.audio.play('plant');
          if (tool === 1) input.audio.play('plant');
          if (tool === 2) input.audio.play('water');
          if (tool === 3) input.audio.play('harvest');
        }
      }
    }
    // shop/market interactions via E handled in keys
    input.click = null;
  }

  // E key
  if (input && input.keysPressed.has('e')) {
    if (near(w, w.marketStall)) {
      const t = sellHarvest(w);
      if (t > 0 && input.audio) input.audio.play('coin');
    } else if (near(w, w.shop)) {
      // buy selected seed
      if (buySeed(w, g.selectedSeed)) {
        if (input.audio) input.audio.play('coin');
        w.floatingTexts.push({ x: w.shop.x, y: w.shop.y, text: `+1 ${g.selectedSeed}`, life: 1.5, color: '#9cff9c' });
      }
    }
  }

  // rain
  if (w.rng.next() < RAIN_CHANCE) w.rain = Math.min(1, w.rain + 0.3);
  w.rain = Math.max(0, w.rain - dt * 0.05);
  if (w.rain > 0.2) {
    for (const bed of w.beds) {
      bed.moisture = Math.min(WATER_FULL, bed.moisture + dt * 0.05 * w.rain);
    }
  }

  updatePlants(w, dt);
  updateCalendar(w, dt);
  checkGameOver(w);

  // particles for rain
  if (w.rain > 0.2 && w.particles.length < 200) {
    w.particles.push({ x: w.rng.next() * CANVAS_W, y: -5, vy: 200 + w.rng.next() * 100, life: 1, type: 'rain' });
  }
  // update particles
  for (const p of w.particles) {
    p.y += (p.vy || 0) * dt;
    p.life -= dt * 0.5;
    if (p.type === 'bee') p.phase += dt * 2;
  }
  w.particles = w.particles.filter(p => p.life > 0 && p.y < CANVAS_H + 10);

  // insects
  for (const ins of w.insects) {
    ins.x += ins.vx * dt;
    ins.y += ins.vy * dt;
    ins.phase += dt * 3;
    if (ins.x < 0 || ins.x > CANVAS_W) ins.vx *= -1;
    if (ins.y < 40 || ins.y > CANVAS_H * 0.7) ins.vy *= -1;
  }

  // floating texts
  for (const ft of w.floatingTexts) {
    ft.y -= 20 * dt;
    ft.life -= dt;
  }
  w.floatingTexts = w.floatingTexts.filter(ft => ft.life > 0);

  // messages cleanup
  w.messages = w.messages.filter(m => (m.life -= dt) > 0);
}

export function resetWorld(w, seed) {
  const nw = createWorld(seed);
  // copy props
  Object.assign(w, nw);
}