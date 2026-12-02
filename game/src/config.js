// SUNPETAL VALLEY constants and data

export const CANVAS_W = 1280;
export const CANVAS_H = 480;

export const SEASONS = ['Spring', 'Summer', 'Autumn', 'Winter'];
export const DAYS_PER_SEASON = 7;
export const DAY_LENGTH = 30; // seconds real time per in-game day
export const TARGET_COINS = 500;

export const TOOLS = { HOE: 0, SEEDS: 1, WATER: 2, BASKET: 3 };
export const TOOL_NAMES = ['Hoe', 'Seeds', 'Watering Can', 'Basket'];

export const PLANTS = {
  sunpetal:   { name: 'Sunpetal',   growDays: 2, sell: 8,  seedCost: 5,  favorite: 'Spring', color: '#ffd84a' },
  tomato:     { name: 'Tomato',     growDays: 3, sell: 12, seedCost: 6,  favorite: 'Summer', color: '#e84a3a' },
  carrot:     { name: 'Carrot',     growDays: 2, sell: 7,  seedCost: 4,  favorite: 'Autumn', color: '#ff8a3d' },
  pumpkin:    { name: 'Pumpkin',    growDays: 5, sell: 30, seedCost: 12, favorite: 'Autumn', color: '#ff7a1a' },
  strawberry: { name: 'Strawberry', growDays: 3, sell: 15, seedCost: 8,  favorite: 'Spring', color: '#ff3d6b' },
};

export const PLANT_KEYS = Object.keys(PLANTS);

export const STAGE_NAMES = ['seed', 'sprout', 'growing', 'budding', 'ripe'];
export const STAGE_THRESH = [0, 0.2, 0.45, 0.75, 1.0];

export const GROWTH_MULT_BASE = { Spring: 1.0, Summer: 1.05, Autumn: 0.95, Winter: 0.6 };
export const FAVORITE_BONUS = 0.35;

export const MOISTURE_DECAY = 0.12; // per day
export const WATER_FULL = 1.0;

export const GRID_COLS = 4;
export const GRID_ROWS = 3;
export const BED_SIZE = 96;
export const BED_GAP = 16;
export const GRID_X = 300;
export const GRID_Y = 110;

export const GARDENER_SPEED = 180;

export const SEED_SHOP = [
  { key: 'sunpetal', cost: 5 },
  { key: 'tomato', cost: 6 },
  { key: 'carrot', cost: 4 },
  { key: 'pumpkin', cost: 12 },
  { key: 'strawberry', cost: 8 },
];

export const QUESTS = [
  { id: 'tomato3', desc: 'Harvest 3 tomatoes', target: 'tomato', count: 3, reward: 25 },
  { id: 'carrot4', desc: 'Harvest 4 carrots', target: 'carrot', count: 4, reward: 20 },
  { id: 'pumpkin1', desc: 'Harvest 1 pumpkin', target: 'pumpkin', count: 1, reward: 40 },
  { id: 'strawberry2', desc: 'Harvest 2 strawberries', target: 'strawberry', count: 2, reward: 22 },
  { id: 'sunpetal5', desc: 'Harvest 5 sunpetals', target: 'sunpetal', count: 5, reward: 30 },
];

export const RAIN_CHANCE = 0.0004; // per frame approx
export const MUTE_KEY = 'm';