// Synthesized Web Audio API thriller ambience (no external audio assets required).

class SuspenseAudioEngine {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private oscLow: OscillatorNode | null = null;
  private oscSub: OscillatorNode | null = null;
  private noiseSource: AudioBufferSourceNode | null = null;
  private running = false;

  start(): void {
    if (this.running || typeof window === "undefined") return;
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext })
        .webkitAudioContext;
    if (!AudioCtx) return;

    const ctx = this.ctx ?? new AudioCtx();
    this.ctx = ctx;
    if (ctx.state === "suspended") {
      void ctx.resume();
    }

    const master = ctx.createGain();
    master.gain.setValueAtTime(0.001, ctx.currentTime);
    master.gain.exponentialRampToValueAtTime(0.14, ctx.currentTime + 1.2);
    master.connect(ctx.destination);
    this.masterGain = master;

    // Deep moody thriller drone (D2 + A2 minor tension)
    const oscLow = ctx.createOscillator();
    oscLow.type = "sine";
    oscLow.frequency.value = 73.42; // D2
    const droneGain = ctx.createGain();
    droneGain.gain.value = 0.28;
    oscLow.connect(droneGain).connect(master);
    oscLow.start();
    this.oscLow = oscLow;

    const oscSub = ctx.createOscillator();
    oscSub.type = "triangle";
    oscSub.frequency.value = 110.0; // A2
    const subFilter = ctx.createBiquadFilter();
    subFilter.type = "lowpass";
    subFilter.frequency.value = 190;
    const subGain = ctx.createGain();
    subGain.gain.value = 0.14;
    oscSub.connect(subFilter).connect(subGain).connect(master);
    oscSub.start();
    this.oscSub = oscSub;

    // Soft Lake Geneva rain texture via filtered white noise
    const bufferSize = ctx.sampleRate * 2;
    const noiseBuffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
    const data = noiseBuffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      data[i] = Math.random() * 2 - 1;
    }
    const noise = ctx.createBufferSource();
    noise.buffer = noiseBuffer;
    noise.loop = true;

    const rainFilter = ctx.createBiquadFilter();
    rainFilter.type = "bandpass";
    rainFilter.frequency.value = 650;
    rainFilter.Q.value = 0.7;

    const rainGain = ctx.createGain();
    rainGain.gain.value = 0.16;

    noise.connect(rainFilter).connect(rainGain).connect(master);
    noise.start();
    this.noiseSource = noise;
    this.running = true;
  }

  stop(): void {
    if (!this.running || !this.ctx || !this.masterGain) return;
    const now = this.ctx.currentTime;
    this.masterGain.gain.cancelScheduledValues(now);
    this.masterGain.gain.setValueAtTime(
      Math.max(0.001, this.masterGain.gain.value),
      now
    );
    this.masterGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.35);

    const low = this.oscLow;
    const sub = this.oscSub;
    const noise = this.noiseSource;
    setTimeout(() => {
      try {
        low?.stop();
        sub?.stop();
        noise?.stop();
      } catch {
        // Ignore already-stopped oscillators
      }
    }, 380);

    this.oscLow = null;
    this.oscSub = null;
    this.noiseSource = null;
    this.running = false;
  }

  playRevealSting(): void {
    if (!this.running || !this.ctx) return;
    const ctx = this.ctx;
    const notes = [293.66, 349.23, 440.0, 587.33]; // D minor -> dramatic octave lift
    notes.forEach((freq, idx) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = "triangle";
      osc.frequency.value = freq;
      const t = ctx.currentTime + idx * 0.11;
      gain.gain.setValueAtTime(0.0001, t);
      gain.gain.exponentialRampToValueAtTime(0.09, t + 0.04);
      gain.gain.exponentialRampToValueAtTime(0.0001, t + 1.1);
      osc.connect(gain).connect(ctx.destination);
      osc.start(t);
      osc.stop(t + 1.15);
    });
  }
}

export const suspenseAudio = new SuspenseAudioEngine();
