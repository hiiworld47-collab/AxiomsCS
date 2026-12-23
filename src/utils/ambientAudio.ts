// Ultra-light synthesized ambient study pad using the Web Audio API (zero external audio URLs).

class AmbientSoundEngine {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private oscillators: OscillatorNode[] = [];
  private active = false;

  start(volume = 0.055) {
    if (this.active) return;
    const AudioCtx =
      window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return;

    const ctx = new AudioCtx();
    const master = ctx.createGain();
    master.gain.setValueAtTime(0.0001, ctx.currentTime);
    master.gain.exponentialRampToValueAtTime(volume, ctx.currentTime + 1.8);

    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(420, ctx.currentTime);
    filter.Q.setValueAtTime(0.7, ctx.currentTime);

    filter.connect(master);
    master.connect(ctx.destination);

    // Warm, calm open fifth chord pad (C3, G3, D4, A3 slightly detuned)
    const freqs = [130.81, 196.0, 220.0, 293.66];
    const oscs: OscillatorNode[] = [];

    for (let i = 0; i < freqs.length; i++) {
      const osc = ctx.createOscillator();
      const oscGain = ctx.createGain();
      osc.type = i % 2 === 0 ? 'sine' : 'triangle';
      osc.frequency.setValueAtTime(freqs[i], ctx.currentTime);
      osc.detune.setValueAtTime((i - 1.5) * 3.5, ctx.currentTime);
      oscGain.gain.setValueAtTime(i === 0 ? 0.35 : 0.2, ctx.currentTime);

      osc.connect(oscGain);
      oscGain.connect(filter);
      osc.start();
      oscs.push(osc);
    }

    this.ctx = ctx;
    this.masterGain = master;
    this.oscillators = oscs;
    this.active = true;
  }

  stop() {
    if (!this.active || !this.ctx || !this.masterGain) return;
    const ctx = this.ctx;
    const gain = this.masterGain;
    const oscs = this.oscillators;
    this.active = false;

    try {
      gain.gain.cancelScheduledValues(ctx.currentTime);
      gain.gain.setValueAtTime(Math.max(gain.gain.value, 0.0001), ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + 0.8);
      window.setTimeout(() => {
        oscs.forEach((o) => {
          try {
            o.stop();
          } catch {
            // already stopped
          }
        });
        ctx.close().catch(() => {});
      }, 900);
    } catch {
      ctx.close().catch(() => {});
    }

    this.ctx = null;
    this.masterGain = null;
    this.oscillators = [];
  }

  isRunning() {
    return this.active;
  }
}

export const ambientEngine = new AmbientSoundEngine();
