// Synthesized Web Audio API thriller soundscape:
// pink-noise storm rain with wind LFO, distant rolling thunder,
// muffled cinematic heartbeat, warm low string pad, and rich reveal sting.

class SuspenseAudioEngine {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private activeNodes: AudioNode[] = [];
  private stoppables: { stop: () => void }[] = [];
  private timers: number[] = [];
  private running = false;
  private sessionId = 0;

  private createPinkNoiseBuffer(ctx: AudioContext, seconds: number): AudioBuffer {
    const length = Math.floor(ctx.sampleRate * seconds);
    const buffer = ctx.createBuffer(2, length, ctx.sampleRate);

    for (let ch = 0; ch < 2; ch++) {
      const output = buffer.getChannelData(ch);
      let b0 = 0;
      let b1 = 0;
      let b2 = 0;
      let b3 = 0;
      let b4 = 0;
      let b5 = 0;
      let b6 = 0;
      for (let i = 0; i < length; i++) {
        const white = Math.random() * 2 - 1;
        b0 = 0.99886 * b0 + white * 0.0555179;
        b1 = 0.99332 * b1 + white * 0.0750759;
        b2 = 0.96900 * b2 + white * 0.1538520;
        b3 = 0.86650 * b3 + white * 0.3104856;
        b4 = 0.55000 * b4 + white * 0.5329522;
        b5 = -0.7616 * b5 - white * 0.0168980;
        output[i] = (b0 + b1 + b2 + b3 + b4 + b5 + b6 + white * 0.5362) * 0.08;
        b6 = white * 0.115926;
      }
    }
    return buffer;
  }

  private createBrownNoiseBuffer(ctx: AudioContext, seconds: number): AudioBuffer {
    const length = Math.floor(ctx.sampleRate * seconds);
    const buffer = ctx.createBuffer(1, length, ctx.sampleRate);
    const output = buffer.getChannelData(0);
    let lastOut = 0;
    for (let i = 0; i < length; i++) {
      const white = Math.random() * 2 - 1;
      output[i] = (lastOut + 0.02 * white) / 1.02;
      lastOut = output[i];
      output[i] *= 2.8;
    }
    return buffer;
  }

  private triggerHeartbeat(ctx: AudioContext, dest: AudioNode): void {
    const playBeat = (offset: number, startFreq: number, peakGain: number) => {
      const t = ctx.currentTime + offset;
      const osc = ctx.createOscillator();
      const filter = ctx.createBiquadFilter();
      const gain = ctx.createGain();

      osc.type = "sine";
      osc.frequency.setValueAtTime(startFreq, t);
      osc.frequency.exponentialRampToValueAtTime(32, t + 0.16);

      filter.type = "lowpass";
      filter.frequency.setValueAtTime(135, t);

      gain.gain.setValueAtTime(0.0001, t);
      gain.gain.exponentialRampToValueAtTime(peakGain, t + 0.022);
      gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.24);

      osc.connect(filter).connect(gain).connect(dest);
      osc.start(t);
      osc.stop(t + 0.26);
    };

    // Realistic "lub-dub" low-end suspense pulse
    playBeat(0, 62, 0.28);
    playBeat(0.27, 52, 0.17);
  }

  private triggerThunder(
    ctx: AudioContext,
    brownBuffer: AudioBuffer,
    dest: AudioNode
  ): void {
    const t = ctx.currentTime;
    const src = ctx.createBufferSource();
    src.buffer = brownBuffer;

    const filter = ctx.createBiquadFilter();
    filter.type = "lowpass";
    filter.frequency.setValueAtTime(95, t);
    filter.frequency.linearRampToValueAtTime(160, t + 0.45);
    filter.frequency.exponentialRampToValueAtTime(48, t + 4.2);

    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.0001, t);
    gain.gain.exponentialRampToValueAtTime(0.24, t + 0.38);
    gain.gain.exponentialRampToValueAtTime(0.11, t + 1.5);
    gain.gain.exponentialRampToValueAtTime(0.0001, t + 4.4);

    src.connect(filter).connect(gain).connect(dest);
    src.start(t);
    src.stop(t + 4.5);
  }

  private triggerRaindrop(ctx: AudioContext, dest: AudioNode): void {
    const t = ctx.currentTime;
    const osc = ctx.createOscillator();
    const filter = ctx.createBiquadFilter();
    const gain = ctx.createGain();

    const baseFreq = 900 + Math.random() * 1400;
    osc.type = "sine";
    osc.frequency.setValueAtTime(baseFreq, t);
    osc.frequency.exponentialRampToValueAtTime(baseFreq * 1.35, t + 0.035);

    filter.type = "bandpass";
    filter.frequency.setValueAtTime(baseFreq, t);
    filter.Q.value = 3.5;

    gain.gain.setValueAtTime(0.0001, t);
    gain.gain.exponentialRampToValueAtTime(0.014, t + 0.006);
    gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.05);

    osc.connect(filter).connect(gain).connect(dest);
    osc.start(t);
    osc.stop(t + 0.06);
  }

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

    const session = ++this.sessionId;
    const now = ctx.currentTime;

    const master = ctx.createGain();
    master.gain.setValueAtTime(0.0001, now);
    master.gain.exponentialRampToValueAtTime(0.45, now + 1.4);
    master.connect(ctx.destination);
    this.masterGain = master;

    // 1. Stereo Pink-Noise Storm Rain with slow wind-gust filter LFO
    const pinkBuffer = this.createPinkNoiseBuffer(ctx, 4);
    const rainSrc = ctx.createBufferSource();
    rainSrc.buffer = pinkBuffer;
    rainSrc.loop = true;

    const rainHighpass = ctx.createBiquadFilter();
    rainHighpass.type = "highpass";
    rainHighpass.frequency.value = 210;

    const rainLowpass = ctx.createBiquadFilter();
    rainLowpass.type = "lowpass";
    rainLowpass.frequency.value = 1450;
    rainLowpass.Q.value = 0.6;

    const rainGain = ctx.createGain();
    rainGain.gain.value = 0.38;

    const windLfo = ctx.createOscillator();
    windLfo.type = "sine";
    windLfo.frequency.value = 0.11; // ~9-second wind swell
    const windDepth = ctx.createGain();
    windDepth.gain.value = 520;
    windLfo.connect(windDepth).connect(rainLowpass.frequency);

    rainSrc.connect(rainHighpass).connect(rainLowpass).connect(rainGain).connect(master);
    rainSrc.start(now);
    windLfo.start(now);
    this.stoppables.push(rainSrc, windLfo);
    this.activeNodes.push(rainSrc, rainHighpass, rainLowpass, rainGain, windLfo, windDepth);

    // 2. Warm Cinematic Dark Cello/Sub String Pad (detuned low-passed voices)
    const padFilter = ctx.createBiquadFilter();
    padFilter.type = "lowpass";
    padFilter.frequency.value = 185;
    padFilter.Q.value = 1.2;

    const padLfo = ctx.createOscillator();
    padLfo.type = "sine";
    padLfo.frequency.value = 0.065;
    const padLfoGain = ctx.createGain();
    padLfoGain.gain.value = 65;
    padLfo.connect(padLfoGain).connect(padFilter.frequency);

    const padGain = ctx.createGain();
    padGain.gain.value = 0.075;
    padFilter.connect(padGain).connect(master);

    const padFreqs = [55.0, 55.35, 82.41]; // A1 detuned pair + E2 fifth
    padFreqs.forEach((freq) => {
      const osc = ctx.createOscillator();
      osc.type = "sawtooth";
      osc.frequency.value = freq;
      osc.connect(padFilter);
      osc.start(now);
      this.stoppables.push(osc);
      this.activeNodes.push(osc);
    });
    padLfo.start(now);
    this.stoppables.push(padLfo);
    this.activeNodes.push(padFilter, padLfo, padLfoGain, padGain);

    // 3. Periodic Muffled Heartbeat Pulse (~56 BPM)
    this.triggerHeartbeat(ctx, master);
    const hbTimer = window.setInterval(() => {
      if (this.running && this.sessionId === session && this.masterGain) {
        this.triggerHeartbeat(ctx, this.masterGain);
      }
    }, 2150);
    this.timers.push(hbTimer);

    // 4. Distant Lake Geneva Thunder Rumbles
    const brownBuffer = this.createBrownNoiseBuffer(ctx, 4.6);
    const initialThunder = window.setTimeout(() => {
      if (this.running && this.sessionId === session && this.masterGain) {
        this.triggerThunder(ctx, brownBuffer, this.masterGain);
      }
    }, 1800);
    const thunderTimer = window.setInterval(() => {
      if (this.running && this.sessionId === session && this.masterGain) {
        this.triggerThunder(ctx, brownBuffer, this.masterGain);
      }
    }, 14500);
    this.timers.push(initialThunder, thunderTimer);

    // 5. Subtle Irregular Raindrop Plinks on Glass
    const dropTimer = window.setInterval(() => {
      if (
        this.running &&
        this.sessionId === session &&
        this.masterGain &&
        Math.random() > 0.45
      ) {
        this.triggerRaindrop(ctx, this.masterGain);
      }
    }, 340);
    this.timers.push(dropTimer);

    this.running = true;
  }

  stop(): void {
    this.sessionId++;
    this.timers.forEach((id) => {
      window.clearInterval(id);
      window.clearTimeout(id);
    });
    this.timers = [];

    if (!this.running || !this.ctx || !this.masterGain) {
      this.running = false;
      return;
    }

    const master = this.masterGain;
    const stoppables = this.stoppables;
    const nodes = this.activeNodes;
    this.masterGain = null;
    this.stoppables = [];
    this.activeNodes = [];
    this.running = false;

    const now = this.ctx.currentTime;
    master.gain.cancelScheduledValues(now);
    master.gain.setValueAtTime(Math.max(0.0001, master.gain.value), now);
    master.gain.exponentialRampToValueAtTime(0.0001, now + 0.45);

    window.setTimeout(() => {
      stoppables.forEach((node) => {
        try {
          node.stop();
        } catch {
          // Ignore already-stopped nodes
        }
      });
      nodes.forEach((node) => {
        try {
          node.disconnect();
        } catch {
          // Ignore disconnect errors
        }
      });
      try {
        master.disconnect();
      } catch {
        // Ignore disconnect errors
      }
    }, 480);
  }

  playRevealSting(): void {
    if (!this.running || !this.ctx) return;
    const ctx = this.ctx;

    // Warm cinematic D-minor-9 suspense chord swell with gentle echo tail
    const chord = [146.83, 220.0, 261.63, 329.63, 440.0];
    chord.forEach((freq, idx) => {
      const osc = ctx.createOscillator();
      const filter = ctx.createBiquadFilter();
      const gain = ctx.createGain();

      osc.type = idx < 2 ? "sawtooth" : "triangle";
      osc.frequency.value = freq;

      filter.type = "lowpass";
      const t = ctx.currentTime + idx * 0.08;
      filter.frequency.setValueAtTime(350, t);
      filter.frequency.exponentialRampToValueAtTime(1600, t + 0.25);
      filter.frequency.exponentialRampToValueAtTime(420, t + 2.2);

      gain.gain.setValueAtTime(0.0001, t);
      gain.gain.exponentialRampToValueAtTime(0.055, t + 0.09);
      gain.gain.exponentialRampToValueAtTime(0.0001, t + 2.4);

      osc.connect(filter).connect(gain).connect(ctx.destination);
      osc.start(t);
      osc.stop(t + 2.5);
    });
  }
}

export const suspenseAudio = new SuspenseAudioEngine();
