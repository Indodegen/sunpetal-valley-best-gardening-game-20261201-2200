// Seeded deterministic RNG (mulberry32)

export class RNG {
  constructor(seed = 1) {
    this.seed = (seed >>> 0) || 1;
    this.state = this.seed;
  }
  next() {
    let t = (this.state += 0x6d2b79f5);
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  }
  int(min, max) { return Math.floor(this.next() * (max - min + 1)) + min; }
  pick(arr) { return arr[this.int(0, arr.length - 1)]; }
  reset(seed) { this.seed = (seed >>> 0) || 1; this.state = this.seed; }
}

export function seedFromUrl() {
  try {
    const params = new URLSearchParams(location.search);
    const s = params.get('seed');
    if (s !== null) return parseInt(s, 10) || 1;
  } catch (e) {}
  return 1;
}