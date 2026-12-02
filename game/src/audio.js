export class AudioEngine {
  constructor() {
    this.ctx = null;
    this.muted = false;
    this.master = null;
  }
  ensure() {
    if (this.ctx) return;
    try {
      this.ctx = new (window.AudioContext || window.webkitAudioContext)();
      this.master = this.ctx.createGain();
      this.master.gain.value = 0.25;
      this.master.connect(this.ctx.destination);
    } catch (e) { this.ctx = null; }
  }
  toggleMute() { this.muted = !this.muted; if (this.master) this.master.gain.value = this.muted ? 0 : 0.25; }
  play(name) {
    if (this.muted) return;
    this.ensure();
    if (!this.ctx) return;
    const ctx = this.ctx;
    const now = ctx.currentTime;
    const g = this.ctx.createGain();
    g.connect(this.master);
    if (name === 'plant') {
      const o = ctx.createOscillator(); o.type = 'square'; o.frequency.value = 440;
      o.connect(g); g.gain.setValueAtTime(0.15, now); g.gain.exponentialRampToValueAtTime(0.001, now + 0.12);
      o.start(now); o.stop(now + 0.12);
    } else if (name === 'water') {
      const o = ctx.createOscillator(); o.type = 'sine'; o.frequency.value = 220;
      const lfo = ctx.createOscillator(); lfo.frequency.value = 8; const lg = ctx.createGain(); lg.gain.value = 60;
      lfo.connect(lg); lg.connect(o.frequency);
      o.connect(g); g.gain.setValueAtTime(0.12, now); g.gain.exponentialRampToValueAtTime(0.001, now + 0.25);
      o.start(now); lfo.start(now); o.stop(now + 0.25); lfo.stop(now + 0.25);
    } else if (name === 'harvest') {
      const o = ctx.createOscillator(); o.type = 'triangle'; o.frequency.value = 660;
      o.connect(g); g.gain.setValueAtTime(0.18, now); g.gain.exponentialRampToValueAtTime(0.001, now + 0.2);
      o.start(now); o.stop(now + 0.2);
      const o2 = ctx.createOscillator(); o2.type='triangle'; o2.frequency.value=880;
      const g2 = ctx.createGain(); g2.connect(this.master);
      o2.connect(g2); g2.gain.setValueAtTime(0.15, now+0.1); g2.gain.exponentialRampToValueAtTime(0.001, now+0.3);
      o2.start(now+0.1); o2.stop(now+0.3);
    } else if (name === 'coin') {
      const o = ctx.createOscillator(); o.type = 'sine'; o.frequency.value = 988;
      o.connect(g); g.gain.setValueAtTime(0.2, now); g.gain.exponentialRampToValueAtTime(0.001, now + 0.15);
      o.start(now); o.stop(now + 0.15);
    }
  }
}