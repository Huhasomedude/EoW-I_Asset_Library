/** Synthesised machinery sounds: no audio files, nothing borrowed. */
export interface Sfx { clank(g: number): void; hiss(d: number): void; rise(d: number): void; chord(): void; close(): void }

export function createAudio(): Sfx | null {
  const AC = window.AudioContext;
  if (!AC) return null;
  const ctx = new AC(), master = ctx.createGain();
  master.gain.value = 0.35;
  master.connect(ctx.destination);
  const noise = ctx.createBuffer(1, ctx.sampleRate * 2, ctx.sampleRate);
  const data = noise.getChannelData(0);
  for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;
  const env = (peak: number, d: number, attack = 0.005) => {
    const g = ctx.createGain(), t = ctx.currentTime;
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(peak, t + attack);
    g.gain.exponentialRampToValueAtTime(0.0001, t + d);
    g.connect(master);
    return g;
  };
  const burst = (freq: number, q: number, peak: number, d: number, attack?: number) => {
    const s = ctx.createBufferSource(), f = ctx.createBiquadFilter();
    s.buffer = noise; f.type = 'bandpass'; f.frequency.value = freq; f.Q.value = q;
    s.connect(f).connect(env(peak, d, attack));
    s.start(); s.stop(ctx.currentTime + d);
  };
  const tone = (type: OscillatorType, from: number, to: number, peak: number, d: number, attack?: number) => {
    const o = ctx.createOscillator(), t = ctx.currentTime;
    o.type = type;
    o.frequency.setValueAtTime(from, t);
    o.frequency.exponentialRampToValueAtTime(to, t + d);
    o.connect(env(peak, d, attack));
    o.start(); o.stop(t + d);
  };
  return {
    clank(g) { tone('sine', 110, 36, 0.9 * g, 0.7); burst(900, 2, 0.6 * g, 0.18); for (const f of [317, 523, 811, 1297]) tone('triangle', f, f * 0.99, 0.09 * g, 1.1); },
    hiss(d) { burst(4200, 0.6, 0.28, d, 0.05); },
    rise(d) { tone('sawtooth', 40, 190, 0.16, d, d * 0.8); burst(160, 1, 0.5, d, d * 0.8); },
    chord() { for (const f of [65.4, 98, 130.8, 196]) tone('sawtooth', f, f, 0.07, 2.8, 0.08); },
    close() { void ctx.close(); },
  };
}
