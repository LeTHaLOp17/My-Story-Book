// Scene-reactive Web Audio API thriller soundscape.
// Dynamically adapts rain, thunder, fireplace crackle, violin bow,
// liquid-nitrogen cryo hiss, blast-door slam, sirens, watch ticks, and phone buzz per page.

export type StorySceneId =
  | "cover"
  | "brief"
  | "chapter-1"
  | "chapter-2"
  | "chapter-3"
  | "chapter-4"
  | "chapter-5"
  | "solver"
  | "workbook"
  | "backcover";

export const SCENE_AUDIO_LABELS: Record<StorySceneId, string> = {
  cover: "Storm & Thunder",
  brief: "Thunder & Watch",
  "chapter-1": "Thunder & Sirens",
  "chapter-2": "Fireplace & Violin",
  "chapter-3": "Cryo Trap & Alarm",
  "chapter-4": "Dock Rain & Sirens",
  "chapter-5": "Climax & Ping",
  solver: "Cipher Focus",
  workbook: "Night Study Rain",
  backcover: "Midnight Mist",
};

class SuspenseAudioEngine {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private compressor: DynamicsCompressorNode | null = null;
  private rainLowpass: BiquadFilterNode | null = null;
  private rainGain: GainNode | null = null;
  private padGain: GainNode | null = null;
  private pinkBuffer: AudioBuffer | null = null;
  private whiteBuffer: AudioBuffer | null = null;
  private brownBuffer: AudioBuffer | null = null;

  private activeNodes: AudioNode[] = [];
  private stoppables: { stop: () => void }[] = [];
  private baseTimers: number[] = [];
  private sceneTimers: number[] = [];
  private running = false;
  private sessionId = 0;
  private currentScene: StorySceneId = "cover";
  private sceneListeners = new Set<(scene: StorySceneId) => void>();

  subscribeScene(fn: (scene: StorySceneId) => void): () => void {
    this.sceneListeners.add(fn);
    return () => {
      this.sceneListeners.delete(fn);
    };
  }

  getScene(): StorySceneId {
    return this.currentScene;
  }

  private ensureBuffers(ctx: AudioContext): void {
    if (!this.pinkBuffer) {
      const length = Math.floor(ctx.sampleRate * 4);
      const buffer = ctx.createBuffer(2, length, ctx.sampleRate);
      for (let ch = 0; ch < 2; ch++) {
        const out = buffer.getChannelData(ch);
        let b0 = 0, b1 = 0, b2 = 0, b3 = 0, b4 = 0, b5 = 0, b6 = 0;
        for (let i = 0; i < length; i++) {
          const w = Math.random() * 2 - 1;
          b0 = 0.99886 * b0 + w * 0.0555179;
          b1 = 0.99332 * b1 + w * 0.0750759;
          b2 = 0.96900 * b2 + w * 0.153852;
          b3 = 0.86650 * b3 + w * 0.3104856;
          b4 = 0.55000 * b4 + w * 0.5329522;
          b5 = -0.7616 * b5 - w * 0.016898;
          out[i] = Math.max(-0.95, Math.min(0.95, (b0 + b1 + b2 + b3 + b4 + b5 + b6 + w * 0.5362) * 0.28));
          b6 = w * 0.115926;
        }
      }
      this.pinkBuffer = buffer;
    }

    if (!this.whiteBuffer) {
      const length = Math.floor(ctx.sampleRate * 2);
      const buffer = ctx.createBuffer(2, length, ctx.sampleRate);
      for (let ch = 0; ch < 2; ch++) {
        const out = buffer.getChannelData(ch);
        for (let i = 0; i < length; i++) {
          out[i] = (Math.random() * 2 - 1) * 0.55;
        }
      }
      this.whiteBuffer = buffer;
    }

    if (!this.brownBuffer) {
      const length = Math.floor(ctx.sampleRate * 4.5);
      const buffer = ctx.createBuffer(1, length, ctx.sampleRate);
      const out = buffer.getChannelData(0);
      let lastOut = 0;
      for (let i = 0; i < length; i++) {
        const w = Math.random() * 2 - 1;
        out[i] = ((lastOut + 0.02 * w) / 1.02) * 3.2;
        lastOut = out[i] / 3.2;
      }
      this.brownBuffer = buffer;
    }
  }

  private clearSceneTimers(): void {
    this.sceneTimers.forEach((id) => {
      window.clearInterval(id);
      window.clearTimeout(id);
    });
    this.sceneTimers = [];
  }

  private playThunderclap(heavy = true): void {
    if (!this.running || !this.ctx || !this.masterGain || !this.brownBuffer || !this.pinkBuffer) return;
    const ctx = this.ctx;
    const t = ctx.currentTime;

    // Sharp lightning crack transient
    if (heavy) {
      const crack = ctx.createBufferSource();
      crack.buffer = this.pinkBuffer;
      const crackFilter = ctx.createBiquadFilter();
      crackFilter.type = "bandpass";
      crackFilter.frequency.setValueAtTime(1600, t);
      crackFilter.Q.value = 0.9;
      const crackGain = ctx.createGain();
      crackGain.gain.setValueAtTime(0.0001, t);
      crackGain.gain.exponentialRampToValueAtTime(0.32, t + 0.02);
      crackGain.gain.exponentialRampToValueAtTime(0.0001, t + 0.35);
      crack.connect(crackFilter).connect(crackGain).connect(this.masterGain);
      crack.start(t);
      crack.stop(t + 0.38);
    }

    // Deep rolling thunder rumble
    const rumble = ctx.createBufferSource();
    rumble.buffer = this.brownBuffer;
    const filter = ctx.createBiquadFilter();
    filter.type = "lowpass";
    filter.frequency.setValueAtTime(heavy ? 185 : 130, t);
    filter.frequency.exponentialRampToValueAtTime(42, t + 4.2);

    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.0001, t);
    gain.gain.exponentialRampToValueAtTime(heavy ? 0.42 : 0.25, t + 0.22);
    gain.gain.exponentialRampToValueAtTime(0.14, t + 1.6);
    gain.gain.exponentialRampToValueAtTime(0.0001, t + 4.3);

    rumble.connect(filter).connect(gain).connect(this.masterGain);
    rumble.start(t);
    rumble.stop(t + 4.4);
  }

  private playHeartbeat(fast = false): void {
    if (!this.running || !this.ctx || !this.masterGain) return;
    const ctx = this.ctx;
    const dest = this.masterGain;
    const beat = (offset: number, startFreq: number, peak: number) => {
      const t = ctx.currentTime + offset;
      const osc = ctx.createOscillator();
      const filter = ctx.createBiquadFilter();
      const gain = ctx.createGain();
      osc.type = "sine";
      osc.frequency.setValueAtTime(startFreq, t);
      osc.frequency.exponentialRampToValueAtTime(32, t + 0.15);
      filter.type = "lowpass";
      filter.frequency.setValueAtTime(140, t);
      gain.gain.setValueAtTime(0.0001, t);
      gain.gain.exponentialRampToValueAtTime(peak, t + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.22);
      osc.connect(filter).connect(gain).connect(dest);
      osc.start(t);
      osc.stop(t + 0.24);
    };
    beat(0, fast ? 68 : 60, fast ? 0.34 : 0.25);
    beat(fast ? 0.21 : 0.27, fast ? 56 : 50, fast ? 0.21 : 0.15);
  }

  private playWatchTick(): void {
    if (!this.running || !this.ctx || !this.masterGain) return;
    const ctx = this.ctx;
    const t = ctx.currentTime;
    const osc = ctx.createOscillator();
    const filter = ctx.createBiquadFilter();
    const gain = ctx.createGain();
    osc.type = "triangle";
    osc.frequency.setValueAtTime(2200, t);
    osc.frequency.exponentialRampToValueAtTime(700, t + 0.018);
    filter.type = "highpass";
    filter.frequency.value = 1200;
    gain.gain.setValueAtTime(0.0001, t);
    gain.gain.exponentialRampToValueAtTime(0.05, t + 0.003);
    gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.025);
    osc.connect(filter).connect(gain).connect(this.masterGain);
    osc.start(t);
    osc.stop(t + 0.03);
  }

  private playDistantSiren(): void {
    if (!this.running || !this.ctx || !this.masterGain) return;
    const ctx = this.ctx;
    const t = ctx.currentTime;
    const osc = ctx.createOscillator();
    const filter = ctx.createBiquadFilter();
    const gain = ctx.createGain();

    osc.type = "sine";
    osc.frequency.setValueAtTime(520, t);
    osc.frequency.linearRampToValueAtTime(760, t + 0.9);
    osc.frequency.linearRampToValueAtTime(490, t + 1.8);

    filter.type = "lowpass";
    filter.frequency.value = 900;

    gain.gain.setValueAtTime(0.0001, t);
    gain.gain.exponentialRampToValueAtTime(0.045, t + 0.35);
    gain.gain.exponentialRampToValueAtTime(0.0001, t + 1.9);

    osc.connect(filter).connect(gain).connect(this.masterGain);
    osc.start(t);
    osc.stop(t + 2.0);
  }

  private playFireplaceCrackle(): void {
    if (!this.running || !this.ctx || !this.masterGain || !this.pinkBuffer) return;
    const ctx = this.ctx;
    const t = ctx.currentTime;
    const src = ctx.createBufferSource();
    src.buffer = this.pinkBuffer;
    const filter = ctx.createBiquadFilter();
    filter.type = "bandpass";
    filter.frequency.value = 1800 + Math.random() * 2200;
    filter.Q.value = 4;
    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.0001, t);
    gain.gain.exponentialRampToValueAtTime(0.045, t + 0.004);
    gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.045);
    src.connect(filter).connect(gain).connect(this.masterGain);
    src.start(t, Math.random() * 2, 0.05);
  }

  private playViolinSuspense(): void {
    if (!this.running || !this.ctx || !this.masterGain) return;
    const ctx = this.ctx;
    const t = ctx.currentTime;
    const osc = ctx.createOscillator();
    const filter = ctx.createBiquadFilter();
    const gain = ctx.createGain();
    osc.type = "sawtooth";
    osc.frequency.setValueAtTime(440, t);
    osc.frequency.linearRampToValueAtTime(466.16, t + 1.6); // eerie A4 -> Bb4 bend
    filter.type = "bandpass";
    filter.frequency.value = 1100;
    filter.Q.value = 2.2;
    gain.gain.setValueAtTime(0.0001, t);
    gain.gain.exponentialRampToValueAtTime(0.032, t + 0.45);
    gain.gain.exponentialRampToValueAtTime(0.0001, t + 2.2);
    osc.connect(filter).connect(gain).connect(this.masterGain);
    osc.start(t);
    osc.stop(t + 2.3);
  }

  private playBlastDoorSlamAndCryo(): void {
    if (!this.running || !this.ctx || !this.masterGain || !this.pinkBuffer) return;
    const ctx = this.ctx;
    const t = ctx.currentTime;

    // Metallic door thud
    const thud = ctx.createOscillator();
    const thudGain = ctx.createGain();
    thud.type = "triangle";
    thud.frequency.setValueAtTime(125, t);
    thud.frequency.exponentialRampToValueAtTime(28, t + 0.35);
    thudGain.gain.setValueAtTime(0.0001, t);
    thudGain.gain.exponentialRampToValueAtTime(0.45, t + 0.012);
    thudGain.gain.exponentialRampToValueAtTime(0.0001, t + 0.45);
    thud.connect(thudGain).connect(this.masterGain);
    thud.start(t);
    thud.stop(t + 0.5);

    // Liquid nitrogen steam hiss
    const hiss = ctx.createBufferSource();
    hiss.buffer = this.pinkBuffer;
    const hissFilter = ctx.createBiquadFilter();
    hissFilter.type = "highpass";
    hissFilter.frequency.value = 2600;
    const hissGain = ctx.createGain();
    hissGain.gain.setValueAtTime(0.0001, t + 0.1);
    hissGain.gain.exponentialRampToValueAtTime(0.14, t + 0.35);
    hissGain.gain.exponentialRampToValueAtTime(0.0001, t + 2.3);
    hiss.connect(hissFilter).connect(hissGain).connect(this.masterGain);
    hiss.start(t + 0.1, 0, 2.3);
  }

  private playAlarmPing(): void {
    if (!this.running || !this.ctx || !this.masterGain) return;
    const ctx = this.ctx;
    const t = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = "sine";
    osc.frequency.setValueAtTime(880, t);
    gain.gain.setValueAtTime(0.0001, t);
    gain.gain.exponentialRampToValueAtTime(0.04, t + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.25);
    osc.connect(gain).connect(this.masterGain);
    osc.start(t);
    osc.stop(t + 0.27);
  }

  private playPhoneBuzz(): void {
    if (!this.running || !this.ctx || !this.masterGain) return;
    const ctx = this.ctx;
    [0, 0.22].forEach((offset) => {
      const t = ctx.currentTime + offset;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = "sawtooth";
      osc.frequency.value = 155;
      gain.gain.setValueAtTime(0.0001, t);
      gain.gain.exponentialRampToValueAtTime(0.075, t + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.14);
      osc.connect(gain).connect(this.masterGain!);
      osc.start(t);
      osc.stop(t + 0.16);
    });
  }

  private configureSceneLoops(scene: StorySceneId, session: number): void {
    this.clearSceneTimers();
    if (!this.running || !this.ctx || !this.rainLowpass || !this.rainGain || !this.padGain) {
      return;
    }

    const now = this.ctx.currentTime;

    // Shape ambient rain & dark pad intensity for each scene
    if (scene === "cover" || scene === "brief") {
      this.rainLowpass.frequency.setTargetAtTime(1650, now, 0.5);
      this.rainGain.gain.setTargetAtTime(0.42, now, 0.5);
      this.padGain.gain.setTargetAtTime(0.08, now, 0.5);
      this.playThunderclap(true);
      this.sceneTimers.push(
        window.setInterval(() => {
          if (this.sessionId === session) this.playThunderclap(true);
        }, 10500),
        window.setInterval(() => {
          if (this.sessionId === session) this.playWatchTick();
        }, 1000)
      );
    } else if (scene === "chapter-1") {
      this.rainLowpass.frequency.setTargetAtTime(1850, now, 0.5);
      this.rainGain.gain.setTargetAtTime(0.46, now, 0.5);
      this.padGain.gain.setTargetAtTime(0.09, now, 0.5);
      this.playThunderclap(true);
      window.setTimeout(() => {
        if (this.sessionId === session) this.playDistantSiren();
      }, 1400);
      this.sceneTimers.push(
        window.setInterval(() => {
          if (this.sessionId === session) this.playThunderclap(false);
        }, 11000),
        window.setInterval(() => {
          if (this.sessionId === session) this.playWatchTick();
        }, 1000)
      );
    } else if (scene === "chapter-2") {
      // Indoors: muffled rain outside + warm fireplace crackles + Mahek's violin tension
      this.rainLowpass.frequency.setTargetAtTime(620, now, 0.5);
      this.rainGain.gain.setTargetAtTime(0.22, now, 0.5);
      this.padGain.gain.setTargetAtTime(0.08, now, 0.5);
      this.playViolinSuspense();
      this.sceneTimers.push(
        window.setInterval(() => {
          if (this.sessionId === session && Math.random() > 0.35) {
            this.playFireplaceCrackle();
          }
        }, 280),
        window.setInterval(() => {
          if (this.sessionId === session) this.playViolinSuspense();
        }, 9000)
      );
    } else if (scene === "chapter-3") {
      // Cryo shaft: heavy blast door slam, nitrogen steam, rapid heartbeat & purge countdown ping
      this.rainLowpass.frequency.setTargetAtTime(2400, now, 0.4);
      this.rainGain.gain.setTargetAtTime(0.28, now, 0.4);
      this.padGain.gain.setTargetAtTime(0.11, now, 0.4);
      this.playBlastDoorSlamAndCryo();
      this.sceneTimers.push(
        window.setInterval(() => {
          if (this.sessionId === session) this.playHeartbeat(true);
        }, 1350),
        window.setInterval(() => {
          if (this.sessionId === session) this.playAlarmPing();
        }, 2700)
      );
    } else if (scene === "chapter-4") {
      // Geneva Dock Four: driving rain, pier storm + police cruisers arriving
      this.rainLowpass.frequency.setTargetAtTime(1900, now, 0.5);
      this.rainGain.gain.setTargetAtTime(0.48, now, 0.5);
      this.padGain.gain.setTargetAtTime(0.08, now, 0.5);
      this.playDistantSiren();
      this.sceneTimers.push(
        window.setInterval(() => {
          if (this.sessionId === session) this.playThunderclap(false);
        }, 12500),
        window.setInterval(() => {
          if (this.sessionId === session) this.playDistantSiren();
        }, 9500)
      );
    } else if (scene === "chapter-5") {
      // Final library takedown + Mahek's encrypted phone ping
      this.rainLowpass.frequency.setTargetAtTime(750, now, 0.5);
      this.rainGain.gain.setTargetAtTime(0.2, now, 0.5);
      this.padGain.gain.setTargetAtTime(0.09, now, 0.5);
      this.playPhoneBuzz();
      this.sceneTimers.push(
        window.setInterval(() => {
          if (this.sessionId === session) this.playWatchTick();
        }, 1000),
        window.setInterval(() => {
          if (this.sessionId === session) this.playPhoneBuzz();
        }, 10000)
      );
    } else if (scene === "backcover") {
      // Quiet midnight silver mist after solving the case
      this.rainLowpass.frequency.setTargetAtTime(750, now, 0.7);
      this.rainGain.gain.setTargetAtTime(0.14, now, 0.7);
      this.padGain.gain.setTargetAtTime(0.035, now, 0.7);
    } else {
      // Solver & Workbook: calm rain + soft ambient heartbeat
      this.rainLowpass.frequency.setTargetAtTime(1150, now, 0.5);
      this.rainGain.gain.setTargetAtTime(0.2, now, 0.5);
      this.padGain.gain.setTargetAtTime(0.055, now, 0.5);
      this.sceneTimers.push(
        window.setInterval(() => {
          if (this.sessionId === session) this.playHeartbeat(false);
        }, 2400)
      );
    }
  }

  setScene(scene: StorySceneId): void {
    if (this.currentScene === scene) return;
    this.currentScene = scene;
    this.sceneListeners.forEach((fn) => fn(scene));
    if (this.running) {
      this.configureSceneLoops(scene, this.sessionId);
    }
  }

  start(scene?: StorySceneId): void {
    if (scene) {
      this.currentScene = scene;
      this.sceneListeners.forEach((fn) => fn(scene));
    }
    if (this.running) {
      if (scene) this.configureSceneLoops(scene, this.sessionId);
      return;
    }
    if (typeof window === "undefined") return;

    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext })
        .webkitAudioContext;
    if (!AudioCtx) return;

    const ctx = this.ctx ?? new AudioCtx();
    this.ctx = ctx;

    const bootAudio = () => {
      if (this.running) {
        if (scene) this.configureSceneLoops(scene, this.sessionId);
        return;
      }
      this.ensureBuffers(ctx);
      const session = ++this.sessionId;
      const now = ctx.currentTime;

      const compressor = ctx.createDynamicsCompressor();
      compressor.threshold.value = -16;
      compressor.knee.value = 18;
      compressor.ratio.value = 4;
      compressor.attack.value = 0.01;
      compressor.release.value = 0.2;
      compressor.connect(ctx.destination);
      this.compressor = compressor;

      const master = ctx.createGain();
      master.gain.setValueAtTime(0.0001, now);
      master.gain.exponentialRampToValueAtTime(0.62, now + 0.85);
      master.connect(compressor);
      this.masterGain = master;

      // 1. Stereo Pink-Noise Storm Rain with slow wind-gust filter LFO
      const rainSrc = ctx.createBufferSource();
      rainSrc.buffer = this.pinkBuffer;
      rainSrc.loop = true;

      const rainHighpass = ctx.createBiquadFilter();
      rainHighpass.type = "highpass";
      rainHighpass.frequency.value = 210;

      const rainLowpass = ctx.createBiquadFilter();
      rainLowpass.type = "lowpass";
      rainLowpass.frequency.value = 1450;
      rainLowpass.Q.value = 0.6;
      this.rainLowpass = rainLowpass;

      const rainGain = ctx.createGain();
      rainGain.gain.value = 0.24;
      this.rainGain = rainGain;

      const windLfo = ctx.createOscillator();
      windLfo.type = "sine";
      windLfo.frequency.value = 0.11;
      const windDepth = ctx.createGain();
      windDepth.gain.value = 380;
      windLfo.connect(windDepth).connect(rainLowpass.frequency);

      rainSrc.connect(rainHighpass).connect(rainLowpass).connect(rainGain).connect(master);
      rainSrc.start(now);
      windLfo.start(now);
      this.stoppables.push(rainSrc, windLfo);
      this.activeNodes.push(rainSrc, rainHighpass, rainLowpass, rainGain, windLfo, windDepth);

      // 2. Warm Cinematic Dark Cello/Sub String Pad
      const padFilter = ctx.createBiquadFilter();
      padFilter.type = "lowpass";
      padFilter.frequency.value = 195;
      padFilter.Q.value = 1.2;

      const padLfo = ctx.createOscillator();
      padLfo.type = "sine";
      padLfo.frequency.value = 0.065;
      const padLfoGain = ctx.createGain();
      padLfoGain.gain.value = 60;
      padLfo.connect(padLfoGain).connect(padFilter.frequency);

      const padGain = ctx.createGain();
      padGain.gain.value = 0.09;
      this.padGain = padGain;
      padFilter.connect(padGain).connect(master);

      [55.0, 55.35, 82.41].forEach((freq) => {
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
      this.activeNodes.push(padFilter, padLfo, padLfoGain, padGain, compressor);

      // Subtle baseline heartbeat in non-cryo/non-backcover scenes
      const baseHb = window.setInterval(() => {
        if (
          this.running &&
          this.sessionId === session &&
          this.currentScene !== "chapter-3" &&
          this.currentScene !== "backcover"
        ) {
          this.playHeartbeat(false);
        }
      }, 2400);
      this.baseTimers.push(baseHb);

      this.running = true;
      this.configureSceneLoops(this.currentScene, session);
    };

    if (ctx.state === "suspended") {
      void ctx.resume().then(bootAudio);
    } else {
      bootAudio();
    }
  }

  stop(): void {
    this.sessionId++;
    this.clearSceneTimers();
    this.baseTimers.forEach((id) => {
      window.clearInterval(id);
      window.clearTimeout(id);
    });
    this.baseTimers = [];

    if (!this.running || !this.ctx || !this.masterGain) {
      this.running = false;
      return;
    }

    const master = this.masterGain;
    const comp = this.compressor;
    const stoppables = this.stoppables;
    const nodes = this.activeNodes;
    this.masterGain = null;
    this.compressor = null;
    this.rainLowpass = null;
    this.rainGain = null;
    this.padGain = null;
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
          // Ignore
        }
      });
      nodes.forEach((node) => {
        try {
          node.disconnect();
        } catch {
          // Ignore
        }
      });
      try {
        master.disconnect();
        comp?.disconnect();
      } catch {
        // Ignore
      }
    }, 480);
  }

  playBookCoverFlip(action: "open" | "close" = "open"): void {
    if (typeof window === "undefined") return;
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext })
        .webkitAudioContext;
    if (!AudioCtx) return;

    const ctx = this.ctx ?? new AudioCtx();
    this.ctx = ctx;

    const trigger = () => {
      this.ensureBuffers(ctx);
      if (!this.whiteBuffer) return;
      const t = ctx.currentTime;

      // Deep hardcover leather board sweep
      const whoosh = ctx.createBufferSource();
      whoosh.buffer = this.whiteBuffer;
      const filter = ctx.createBiquadFilter();
      filter.type = "bandpass";
      filter.Q.value = 1.1;
      filter.frequency.setValueAtTime(action === "open" ? 420 : 950, t);
      filter.frequency.exponentialRampToValueAtTime(action === "open" ? 1350 : 320, t + 0.34);

      const gain = ctx.createGain();
      gain.gain.setValueAtTime(0.0001, t);
      gain.gain.exponentialRampToValueAtTime(0.32, t + 0.14);
      gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.44);
      whoosh.connect(filter).connect(gain).connect(ctx.destination);
      whoosh.start(t, Math.random() * 0.5, 0.46);

      // Weighted hardcover thud when resting onto desk or closing shut
      const thudTime = t + (action === "open" ? 0.36 : 0.32);
      const thud = ctx.createOscillator();
      const thudGain = ctx.createGain();
      thud.type = "triangle";
      thud.frequency.setValueAtTime(action === "close" ? 120 : 95, thudTime);
      thud.frequency.exponentialRampToValueAtTime(36, thudTime + 0.14);
      thudGain.gain.setValueAtTime(0.0001, thudTime);
      thudGain.gain.exponentialRampToValueAtTime(action === "close" ? 0.26 : 0.18, thudTime + 0.015);
      thudGain.gain.exponentialRampToValueAtTime(0.0001, thudTime + 0.18);
      thud.connect(thudGain).connect(ctx.destination);
      thud.start(thudTime);
      thud.stop(thudTime + 0.2);
    };

    if (ctx.state === "suspended") {
      void ctx.resume().then(trigger);
    } else {
      trigger();
    }
  }

  playPageTurn(direction: "next" | "prev" = "next"): void {
    if (typeof window === "undefined") return;
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext })
        .webkitAudioContext;
    if (!AudioCtx) return;

    const ctx = this.ctx ?? new AudioCtx();
    this.ctx = ctx;

    const trigger = () => {
      this.ensureBuffers(ctx);
      if (!this.whiteBuffer || !this.pinkBuffer) return;

      const t = ctx.currentTime;

      // 1. Crisp finger flick on paper corner
      const flick = ctx.createBufferSource();
      flick.buffer = this.whiteBuffer;
      const flickFilter = ctx.createBiquadFilter();
      flickFilter.type = "highpass";
      flickFilter.frequency.value = 2400;
      const flickGain = ctx.createGain();
      flickGain.gain.setValueAtTime(0.0001, t);
      flickGain.gain.exponentialRampToValueAtTime(0.24, t + 0.012);
      flickGain.gain.exponentialRampToValueAtTime(0.0001, t + 0.075);
      flick.connect(flickFilter).connect(flickGain).connect(ctx.destination);
      flick.start(t, Math.random() * 0.6, 0.09);

      // 2. Crisp paper arc swoosh across the spine
      const swoosh = ctx.createBufferSource();
      swoosh.buffer = this.pinkBuffer;
      const swooshFilter = ctx.createBiquadFilter();
      swooshFilter.type = "bandpass";
      swooshFilter.Q.value = 1.25;
      const startFreq = direction === "next" ? 900 : 1200;
      const peakFreq = direction === "next" ? 2800 : 2200;
      swooshFilter.frequency.setValueAtTime(startFreq, t + 0.03);
      swooshFilter.frequency.exponentialRampToValueAtTime(peakFreq, t + 0.22);
      swooshFilter.frequency.exponentialRampToValueAtTime(650, t + 0.44);

      const swooshGain = ctx.createGain();
      swooshGain.gain.setValueAtTime(0.0001, t + 0.025);
      swooshGain.gain.exponentialRampToValueAtTime(0.45, t + 0.17);
      swooshGain.gain.exponentialRampToValueAtTime(0.0001, t + 0.46);

      swoosh.connect(swooshFilter).connect(swooshGain).connect(ctx.destination);
      swoosh.start(t + 0.025, Math.random() * 1.2, 0.48);

      // 3. Soft paper settle tap on the opposite page
      const settle = ctx.createOscillator();
      const settleGain = ctx.createGain();
      settle.type = "sine";
      settle.frequency.setValueAtTime(105, t + 0.38);
      settle.frequency.exponentialRampToValueAtTime(42, t + 0.48);
      settleGain.gain.setValueAtTime(0.0001, t + 0.38);
      settleGain.gain.exponentialRampToValueAtTime(0.11, t + 0.4);
      settleGain.gain.exponentialRampToValueAtTime(0.0001, t + 0.5);
      settle.connect(settleGain).connect(ctx.destination);
      settle.start(t + 0.38);
      settle.stop(t + 0.52);
    };

    if (ctx.state === "suspended") {
      void ctx.resume().then(trigger);
    } else {
      trigger();
    }
  }

  playRevealSting(): void {
    if (!this.running || !this.ctx) return;
    const ctx = this.ctx;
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
