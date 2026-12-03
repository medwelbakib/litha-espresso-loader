/**
 * Ambiance sonore synthétisée avec la Web Audio API (aucun fichier audio à charger).
 * Le contexte audio n'est créé qu'au premier besoin, donc jamais si le son reste coupé.
 */
export class CoffeeSound {
  constructor() {
    this.ctx = null;
    this.pour = null;
  }

  _context() {
    if (!this.ctx) {
      const AC = typeof window !== 'undefined' && (window.AudioContext || window.webkitAudioContext);
      if (!AC) return null;
      this.ctx = new AC();
    }
    if (this.ctx.state === 'suspended') this.ctx.resume().catch(() => {});
    return this.ctx;
  }

  /** Bruit d'écoulement : bruit brun filtré, modulé pour imiter le glouglou. */
  startPour() {
    const ctx = this._context();
    if (!ctx || this.pour) return;
    const length = ctx.sampleRate * 2;
    const buffer = ctx.createBuffer(1, length, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    let last = 0;
    for (let i = 0; i < length; i++) {
      last = (last + 0.02 * (Math.random() * 2 - 1)) / 1.02;
      data[i] = last * 3.5;
    }
    const src = ctx.createBufferSource();
    src.buffer = buffer;
    src.loop = true;

    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.value = 700;
    filter.Q.value = 0.9;

    const lfo = ctx.createOscillator();
    lfo.frequency.value = 4;
    const lfoGain = ctx.createGain();
    lfoGain.gain.value = 250;
    lfo.connect(lfoGain).connect(filter.frequency);

    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0, ctx.currentTime);
    gain.gain.linearRampToValueAtTime(0.12, ctx.currentTime + 0.4);

    src.connect(filter).connect(gain).connect(ctx.destination);
    src.start();
    lfo.start();
    this.pour = { src, lfo, gain };
  }

  stopPour() {
    if (!this.pour || !this.ctx) return;
    const { src, lfo, gain } = this.pour;
    const t = this.ctx.currentTime;
    gain.gain.cancelScheduledValues(t);
    gain.gain.setValueAtTime(gain.gain.value, t);
    gain.gain.linearRampToValueAtTime(0, t + 0.3);
    src.stop(t + 0.35);
    lfo.stop(t + 0.35);
    this.pour = null;
  }

  /** Petit « ding » quand le café est prêt. */
  ding() {
    const ctx = this._context();
    if (!ctx) return;
    const t = ctx.currentTime;
    [
      [880, 0.18],
      [1320, 0.08]
    ].forEach(([freq, vol]) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.value = freq;
      gain.gain.setValueAtTime(vol, t);
      gain.gain.exponentialRampToValueAtTime(0.0001, t + 1.2);
      osc.connect(gain).connect(ctx.destination);
      osc.start(t);
      osc.stop(t + 1.25);
    });
  }

  dispose() {
    this.stopPour();
    if (this.ctx) this.ctx.close().catch(() => {});
    this.ctx = null;
  }
}
