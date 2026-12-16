// Scene-reactive Web Audio API thriller soundscape.
// Uses frequency separation, stereo panning, and call-and-response timing so
// both paired sounds in every scene are equally clear and balanced without clipping or masking.

export type StorySceneId =
  | "cover"
  | "brief"
  | "cast"
  | "diagrams"
  | "chapter-1"
  | "chapter-2"
  | "chapter-3"
  | "chapter-4"
  | "chapter-5"
  | "solver"
  | "workbook"
  | "backcover";

export const SCENE_AUDIO_LABELS: Record<StorySceneId, string> = {
  cover: "Storm & Brass Bell",
  brief: "Thunder & Watch",
  cast: "Heartbeat & Piano",
  diagrams: "Sonar & Vault Hum",
  "chapter-1": "Thunder & Speedboat",
  "chapter-2": "Fireplace & Violin",
  "chapter-3": "Cryo Hiss & Alarm",
  "chapter-4": "Foghorn & Sirens",
  "chapter-5": "Piano & Secret Ping",
  solver: "Cipher Clicks & Hum",
  workbook: "Rain & Study Piano",
  backcover: "Midnight Epilogue",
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
  private sceneBus: GainNode | null = null;
  private sceneStoppables: { stop: () => void }[] = [];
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
          out[i] = Math.max(
            -0.85,
            Math.min(0.85, (b0 + b1 + b2 + b3 + b4 + b5 + b6 + w * 0.5362) * 0.22)
          );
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
          out[i] = (Math.random() * 2 - 1) * 0.5;
        }
      }
      this.whiteBuffer = buffer;
    }

    if (!this.brownBuffer) {
      const length = Math.floor(ctx.sampleRate * 4);
      const buffer = ctx.createBuffer(1, length, ctx.sampleRate);
      const out = buffer.getChannelData(0);
      let lastOut = 0;
      for (let i = 0; i < length; i++) {
        const w = Math.random() * 2 - 1;
        lastOut = (lastOut + 0.02 * w) / 1.02;
        out[i] = Math.max(-0.85, Math.min(0.85, lastOut * 2.2));
      }
      this.brownBuffer = buffer;
    }
  }

  private clearSceneTimersAndNodes(): void {
    this.sceneTimers.forEach((id) => {
      window.clearInterval(id);
      window.clearTimeout(id);
    });
    this.sceneTimers = [];

    if (this.sceneBus && this.ctx) {
      const oldBus = this.sceneBus;
      const oldNodes = this.sceneStoppables;
      this.sceneBus = null;
      this.sceneStoppables = [];
      const t = this.ctx.currentTime;
      try {
        oldBus.gain.cancelScheduledValues(t);
        oldBus.gain.setValueAtTime(Math.max(0.0001, oldBus.gain.value), t);
        oldBus.gain.exponentialRampToValueAtTime(0.0001, t + 0.14);
      } catch {
        // Ignore
      }
      window.setTimeout(() => {
        oldNodes.forEach((n) => {
          try {
            n.stop();
          } catch {
            // Ignore
          }
        });
        try {
          oldBus.disconnect();
        } catch {
          // Ignore
        }
      }, 170);
    }
  }

  private scheduleTimeout(fn: () => void, ms: number): void {
    const id = window.setTimeout(fn, ms);
    this.sceneTimers.push(id);
  }

  private scheduleInterval(fn: () => void, ms: number): void {
    const id = window.setInterval(fn, ms);
    this.sceneTimers.push(id);
  }

  private connectWithPan(node: AudioNode, pan = 0): void {
    if (!this.ctx || !this.sceneBus) return;
    if (typeof this.ctx.createStereoPanner === "function" && pan !== 0) {
      const panner = this.ctx.createStereoPanner();
      panner.pan.value = pan;
      node.connect(panner).connect(this.sceneBus);
    } else {
      node.connect(this.sceneBus);
    }
  }

  private playThunderclap(heavy = true, pan = -0.25): void {
    if (!this.running || !this.ctx || !this.sceneBus || !this.brownBuffer || !this.whiteBuffer) return;
    const ctx = this.ctx;
    const t = ctx.currentTime;

    if (heavy) {
      const crack = ctx.createBufferSource();
      crack.buffer = this.whiteBuffer;
      const crackFilter = ctx.createBiquadFilter();
      crackFilter.type = "bandpass";
      crackFilter.frequency.setValueAtTime(1400, t);
      crackFilter.Q.value = 0.9;
      const crackGain = ctx.createGain();
      crackGain.gain.setValueAtTime(0.0001, t);
      crackGain.gain.exponentialRampToValueAtTime(0.18, t + 0.018);
      crackGain.gain.exponentialRampToValueAtTime(0.0001, t + 0.34);
      crack.connect(crackFilter).connect(crackGain);
      this.connectWithPan(crackGain, pan);
      crack.start(t);
      crack.stop(t + 0.38);
      this.sceneStoppables.push(crack);
    }

    const rumble = ctx.createBufferSource();
    rumble.buffer = this.brownBuffer;
    const filter = ctx.createBiquadFilter();
    filter.type = "lowpass";
    filter.frequency.setValueAtTime(heavy ? 150 : 105, t);
    filter.frequency.exponentialRampToValueAtTime(38, t + 2.2);

    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.0001, t);
    gain.gain.exponentialRampToValueAtTime(heavy ? 0.2 : 0.14, t + 0.15);
    gain.gain.exponentialRampToValueAtTime(0.06, t + 0.95);
    gain.gain.exponentialRampToValueAtTime(0.0001, t + 2.3);

    rumble.connect(filter).connect(gain);
    this.connectWithPan(gain, pan);
    rumble.start(t);
    rumble.stop(t + 2.4);
    this.sceneStoppables.push(rumble);
  }

  private playBrassBell(pan = 0.25): void {
    if (!this.running || !this.ctx || !this.sceneBus) return;
    const ctx = this.ctx;
    const t = ctx.currentTime;
    // Resonant Geneva clock-tower bell partials
    [
      { freq: 293.66, amp: 0.14, dur: 2.1 },
      { freq: 587.33, amp: 0.09, dur: 1.4 },
      { freq: 880.0, amp: 0.045, dur: 0.9 },
    ].forEach(({ freq, amp, dur }) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = "sine";
      osc.frequency.value = freq;
      gain.gain.setValueAtTime(0.0001, t);
      gain.gain.exponentialRampToValueAtTime(amp, t + 0.015);
      gain.gain.exponentialRampToValueAtTime(0.0001, t + dur);
      osc.connect(gain);
      this.connectWithPan(gain, pan);
      osc.start(t);
      osc.stop(t + dur + 0.05);
      this.sceneStoppables.push(osc);
    });
  }

  private playWatchTick(high = true, pan = 0.28): void {
    if (!this.running || !this.ctx || !this.sceneBus) return;
    const ctx = this.ctx;
    const t = ctx.currentTime;
    const osc = ctx.createOscillator();
    const filter = ctx.createBiquadFilter();
    const gain = ctx.createGain();
    osc.type = "triangle";
    osc.frequency.setValueAtTime(high ? 2600 : 1950, t);
    osc.frequency.exponentialRampToValueAtTime(750, t + 0.02);
    filter.type = "highpass";
    filter.frequency.value = 1300;
    gain.gain.setValueAtTime(0.0001, t);
    gain.gain.exponentialRampToValueAtTime(0.16, t + 0.003);
    gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.032);
    osc.connect(filter).connect(gain);
    this.connectWithPan(gain, pan);
    osc.start(t);
    osc.stop(t + 0.04);
    this.sceneStoppables.push(osc);
  }

  private playHeartbeat(fast = false, pan = -0.2): void {
    if (!this.running || !this.ctx || !this.sceneBus) return;
    const ctx = this.ctx;
    const beat = (offset: number, startFreq: number, peak: number) => {
      const t = ctx.currentTime + offset;
      const osc = ctx.createOscillator();
      const filter = ctx.createBiquadFilter();
      const gain = ctx.createGain();
      osc.type = "sine";
      osc.frequency.setValueAtTime(startFreq, t);
      osc.frequency.exponentialRampToValueAtTime(34, t + 0.15);
      filter.type = "lowpass";
      filter.frequency.setValueAtTime(140, t);
      gain.gain.setValueAtTime(0.0001, t);
      gain.gain.exponentialRampToValueAtTime(peak, t + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.2);
      osc.connect(filter).connect(gain);
      this.connectWithPan(gain, pan);
      osc.start(t);
      osc.stop(t + 0.22);
      this.sceneStoppables.push(osc);
    };
    beat(0, fast ? 70 : 62, fast ? 0.26 : 0.22);
    beat(fast ? 0.2 : 0.28, fast ? 56 : 50, fast ? 0.17 : 0.14);
  }

  private playSonarPing(freq = 1280, pan = 0): void {
    if (!this.running || !this.ctx || !this.sceneBus) return;
    const ctx = this.ctx;
    const t = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = "sine";
    osc.frequency.setValueAtTime(freq, t);
    osc.frequency.exponentialRampToValueAtTime(freq * 0.985, t + 0.5);
    gain.gain.setValueAtTime(0.0001, t);
    gain.gain.exponentialRampToValueAtTime(0.14, t + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.58);
    osc.connect(gain);
    this.connectWithPan(gain, pan);
    osc.start(t);
    osc.stop(t + 0.62);
    this.sceneStoppables.push(osc);
  }

  private playSpeedboatPulse(pan = 0.28): void {
    if (!this.running || !this.ctx || !this.sceneBus || !this.pinkBuffer) return;
    const ctx = this.ctx;
    const t = ctx.currentTime;

    // Rhythmic twin-cylinder outboard motor purr in low-mids (distinct from thunder sub!)
    const motor = ctx.createOscillator();
    const filter = ctx.createBiquadFilter();
    const gain = ctx.createGain();
    motor.type = "sawtooth";
    motor.frequency.setValueAtTime(92, t);
    motor.frequency.linearRampToValueAtTime(112, t + 0.55);
    motor.frequency.linearRampToValueAtTime(86, t + 1.25);
    filter.type = "bandpass";
    filter.frequency.value = 260;
    filter.Q.value = 1.4;
    gain.gain.setValueAtTime(0.0001, t);
    gain.gain.exponentialRampToValueAtTime(0.18, t + 0.18);
    gain.gain.exponentialRampToValueAtTime(0.0001, t + 1.3);
    motor.connect(filter).connect(gain);
    this.connectWithPan(gain, pan);
    motor.start(t);
    motor.stop(t + 1.35);
    this.sceneStoppables.push(motor);

    // Bow wave water wake splash
    const splash = ctx.createBufferSource();
    splash.buffer = this.pinkBuffer;
    const sFilter = ctx.createBiquadFilter();
    sFilter.type = "bandpass";
    sFilter.frequency.setValueAtTime(1100, t);
    sFilter.frequency.exponentialRampToValueAtTime(480, t + 0.9);
    const sGain = ctx.createGain();
    sGain.gain.setValueAtTime(0.0001, t);
    sGain.gain.exponentialRampToValueAtTime(0.14, t + 0.2);
    sGain.gain.exponentialRampToValueAtTime(0.0001, t + 0.95);
    splash.connect(sFilter).connect(sGain);
    this.connectWithPan(sGain, pan);
    splash.start(t, Math.random() * 1.2, 1.0);
    this.sceneStoppables.push(splash);
  }

  private playFireplaceCrackle(pan = -0.32): void {
    if (!this.running || !this.ctx || !this.sceneBus || !this.whiteBuffer) return;
    const ctx = this.ctx;
    const t = ctx.currentTime;
    const src = ctx.createBufferSource();
    src.buffer = this.whiteBuffer;
    const filter = ctx.createBiquadFilter();
    filter.type = "bandpass";
    filter.frequency.value = 2200 + Math.random() * 2000;
    filter.Q.value = 3.0;
    const gain = ctx.createGain();
    const popGain = 0.12 + Math.random() * 0.08;
    gain.gain.setValueAtTime(0.0001, t);
    gain.gain.exponentialRampToValueAtTime(popGain, t + 0.004);
    gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.055);
    src.connect(filter).connect(gain);
    this.connectWithPan(gain, pan);
    src.start(t, Math.random() * 1.3, 0.065);
    this.sceneStoppables.push(src);
  }

  private playViolinPhrase(pan = 0.28): void {
    if (!this.running || !this.ctx || !this.sceneBus) return;
    const ctx = this.ctx;
    const notes = [440, 466.16, 440, 349.23, 329.63]; // A4 -> Bb4 -> A4 -> F4 -> E4
    notes.forEach((freq, i) => {
      const t = ctx.currentTime + i * 0.62;
      const osc = ctx.createOscillator();
      const filter = ctx.createBiquadFilter();
      const gain = ctx.createGain();
      osc.type = "sawtooth";
      osc.frequency.setValueAtTime(freq * 0.992, t);
      osc.frequency.linearRampToValueAtTime(freq, t + 0.14);
      filter.type = "bandpass";
      filter.frequency.value = 1200;
      filter.Q.value = 1.9;
      gain.gain.setValueAtTime(0.0001, t);
      gain.gain.exponentialRampToValueAtTime(0.14, t + 0.16);
      gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.58);
      osc.connect(filter).connect(gain);
      this.connectWithPan(gain, pan);
      osc.start(t);
      osc.stop(t + 0.6);
      this.sceneStoppables.push(osc);
    });
  }

  private playBlastDoorSlamAndCryo(): void {
    if (!this.running || !this.ctx || !this.sceneBus || !this.whiteBuffer) return;
    const ctx = this.ctx;
    const t = ctx.currentTime;

    // Quick metallic door thud (clears quickly in 350ms)
    const thud = ctx.createOscillator();
    const thudGain = ctx.createGain();
    thud.type = "triangle";
    thud.frequency.setValueAtTime(130, t);
    thud.frequency.exponentialRampToValueAtTime(32, t + 0.28);
    thudGain.gain.setValueAtTime(0.0001, t);
    thudGain.gain.exponentialRampToValueAtTime(0.24, t + 0.015);
    thudGain.gain.exponentialRampToValueAtTime(0.0001, t + 0.34);
    thud.connect(thudGain);
    this.connectWithPan(thudGain, 0);
    thud.start(t);
    thud.stop(t + 0.36);
    this.sceneStoppables.push(thud);

    // Controlled liquid-nitrogen burst panned left so alarm panned right stays crystal clear
    this.playCryoHissBurst(-0.35);
  }

  private playCryoHissBurst(pan = -0.35): void {
    if (!this.running || !this.ctx || !this.sceneBus || !this.whiteBuffer) return;
    const ctx = this.ctx;
    const t = ctx.currentTime;
    const hiss = ctx.createBufferSource();
    hiss.buffer = this.whiteBuffer;
    const filter = ctx.createBiquadFilter();
    filter.type = "bandpass";
    filter.frequency.value = 3400;
    filter.Q.value = 1.6;
    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.0001, t);
    gain.gain.exponentialRampToValueAtTime(0.14, t + 0.14);
    gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.95);
    hiss.connect(filter).connect(gain);
    this.connectWithPan(gain, pan);
    hiss.start(t, Math.random() * 0.5, 1.0);
    this.sceneStoppables.push(hiss);
  }

  private playCryoCountdownBeep(high = false, pan = 0.32): void {
    if (!this.running || !this.ctx || !this.sceneBus) return;
    const ctx = this.ctx;
    const t = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = "sine";
    osc.frequency.setValueAtTime(high ? 1174.66 : 880, t);
    gain.gain.setValueAtTime(0.0001, t);
    gain.gain.exponentialRampToValueAtTime(0.15, t + 0.012);
    gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.18);
    osc.connect(gain);
    this.connectWithPan(gain, pan);
    osc.start(t);
    osc.stop(t + 0.2);
    this.sceneStoppables.push(osc);
  }

  private playDockFoghorn(pan = -0.35): void {
    if (!this.running || !this.ctx || !this.sceneBus) return;
    const ctx = this.ctx;
    const t = ctx.currentTime;
    const horn = ctx.createOscillator();
    const hornFilter = ctx.createBiquadFilter();
    const hornGain = ctx.createGain();
    horn.type = "sawtooth";
    horn.frequency.setValueAtTime(104, t);
    horn.frequency.linearRampToValueAtTime(98, t + 1.15);
    hornFilter.type = "lowpass";
    hornFilter.frequency.value = 260;
    hornGain.gain.setValueAtTime(0.0001, t);
    hornGain.gain.exponentialRampToValueAtTime(0.16, t + 0.22);
    hornGain.gain.exponentialRampToValueAtTime(0.0001, t + 1.25);
    horn.connect(hornFilter).connect(hornGain);
    this.connectWithPan(hornGain, pan);
    horn.start(t);
    horn.stop(t + 1.3);
    this.sceneStoppables.push(horn);
  }

  private playPoliceSiren(pan = 0.35): void {
    if (!this.running || !this.ctx || !this.sceneBus) return;
    const ctx = this.ctx;
    const t = ctx.currentTime;
    // Crisp European hi-lo police cruiser siren cleanly alternating after the foghorn
    [740, 555, 740, 555].forEach((freq, idx) => {
      const st = t + idx * 0.38;
      const siren = ctx.createOscillator();
      const sFilter = ctx.createBiquadFilter();
      const sGain = ctx.createGain();
      siren.type = "triangle";
      siren.frequency.value = freq;
      sFilter.type = "lowpass";
      sFilter.frequency.value = 1400;
      sGain.gain.setValueAtTime(0.0001, st);
      sGain.gain.exponentialRampToValueAtTime(0.15, st + 0.05);
      sGain.gain.exponentialRampToValueAtTime(0.0001, st + 0.35);
      siren.connect(sFilter).connect(sGain);
      this.connectWithPan(sGain, pan);
      siren.start(st);
      siren.stop(st + 0.37);
      this.sceneStoppables.push(siren);
    });
  }

  private playPianoMotif(
    freqs: number[],
    step = 0.32,
    volume = 0.14,
    pan = 0
  ): void {
    if (!this.running || !this.ctx || !this.sceneBus) return;
    const ctx = this.ctx;
    freqs.forEach((freq, idx) => {
      const t = ctx.currentTime + idx * step;
      const osc = ctx.createOscillator();
      const filter = ctx.createBiquadFilter();
      const gain = ctx.createGain();
      osc.type = "triangle";
      osc.frequency.value = freq;
      filter.type = "lowpass";
      filter.frequency.setValueAtTime(2200, t);
      filter.frequency.exponentialRampToValueAtTime(600, t + 1.0);
      gain.gain.setValueAtTime(0.0001, t);
      gain.gain.exponentialRampToValueAtTime(volume, t + 0.018);
      gain.gain.exponentialRampToValueAtTime(0.0001, t + 1.15);
      osc.connect(filter).connect(gain);
      this.connectWithPan(gain, pan);
      osc.start(t);
      osc.stop(t + 1.2);
      this.sceneStoppables.push(osc);
    });
  }

  private playPhoneChime(pan = 0.32): void {
    if (!this.running || !this.ctx || !this.sceneBus) return;
    const ctx = this.ctx;
    [783.99, 1174.66, 1567.98].forEach((freq, idx) => {
      const t = ctx.currentTime + idx * 0.11;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = "sine";
      osc.frequency.value = freq;
      gain.gain.setValueAtTime(0.0001, t);
      gain.gain.exponentialRampToValueAtTime(0.14, t + 0.014);
      gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.45);
      osc.connect(gain);
      this.connectWithPan(gain, pan);
      osc.start(t);
      osc.stop(t + 0.48);
      this.sceneStoppables.push(osc);
    });
  }

  private playCipherLockClick(pan = 0.25): void {
    if (!this.running || !this.ctx || !this.sceneBus) return;
    const ctx = this.ctx;
    const t = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = "square";
    osc.frequency.setValueAtTime(1600, t);
    osc.frequency.exponentialRampToValueAtTime(580, t + 0.02);
    gain.gain.setValueAtTime(0.0001, t);
    gain.gain.exponentialRampToValueAtTime(0.12, t + 0.003);
    gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.028);
    osc.connect(gain);
    this.connectWithPan(gain, pan);
    osc.start(t);
    osc.stop(t + 0.032);
    this.sceneStoppables.push(osc);
  }

  private configureSceneLoops(scene: StorySceneId, session: number): void {
    this.clearSceneTimersAndNodes();
    if (!this.running || !this.ctx || !this.masterGain || !this.rainLowpass || !this.rainGain || !this.padGain) {
      return;
    }

    const bus = this.ctx.createGain();
    bus.gain.value = 1;
    bus.connect(this.masterGain);
    this.sceneBus = bus;

    const now = this.ctx.currentTime;
    let tickToggle = true;

    if (scene === "cover") {
      // Storm wind/thunder (left) + Resonant Brass Bell (right, staggered so both sing!)
      this.rainLowpass.frequency.setTargetAtTime(1050, now, 0.3);
      this.rainGain.gain.setTargetAtTime(0.07, now, 0.3);
      this.padGain.gain.setTargetAtTime(0.025, now, 0.3);
      this.playThunderclap(true, -0.25);
      this.scheduleTimeout(() => {
        if (this.sessionId === session) this.playBrassBell(0.28);
      }, 650);
      this.scheduleInterval(() => {
        if (this.sessionId === session) {
          this.playThunderclap(false, -0.25);
          this.scheduleTimeout(() => {
            if (this.sessionId === session) this.playBrassBell(0.28);
          }, 900);
        }
      }, 7500);
    } else if (scene === "brief") {
      // Low Thunder (<110Hz left) + Crisp High Swiss Watch Ticks (>1800Hz right)
      this.rainLowpass.frequency.setTargetAtTime(420, now, 0.3);
      this.rainGain.gain.setTargetAtTime(0.03, now, 0.3);
      this.padGain.gain.setTargetAtTime(0.02, now, 0.3);
      this.playThunderclap(false, -0.3);
      this.playWatchTick(true, 0.3);
      this.scheduleInterval(() => {
        if (this.sessionId === session) {
          this.playWatchTick(tickToggle, 0.3);
          tickToggle = !tickToggle;
        }
      }, 500);
      this.scheduleInterval(() => {
        if (this.sessionId === session) this.playThunderclap(false, -0.3);
      }, 6500);
    } else if (scene === "cast") {
      // Deep Low Heartbeat (left) + High Expressive Piano Motif (right)
      this.rainLowpass.frequency.setTargetAtTime(360, now, 0.3);
      this.rainGain.gain.setTargetAtTime(0.015, now, 0.3);
      this.padGain.gain.setTargetAtTime(0.025, now, 0.3);
      this.playHeartbeat(false, -0.25);
      this.scheduleTimeout(() => {
        if (this.sessionId === session) {
          this.playPianoMotif([440, 523.25, 493.88], 0.42, 0.14, 0.25);
        }
      }, 550);
      this.scheduleInterval(() => {
        if (this.sessionId === session) this.playHeartbeat(false, -0.25);
      }, 2200);
      this.scheduleInterval(() => {
        if (this.sessionId === session) {
          this.playPianoMotif([440, 523.25, 493.88], 0.42, 0.14, 0.25);
        }
      }, 5200);
    } else if (scene === "diagrams") {
      // Alternating Left/Right Vault Sonar Pings + Quiet Lab Hum
      this.rainLowpass.frequency.setTargetAtTime(480, now, 0.3);
      this.rainGain.gain.setTargetAtTime(0.015, now, 0.3);
      this.padGain.gain.setTargetAtTime(0.04, now, 0.3);
      this.playSonarPing(1320, -0.3);
      this.scheduleInterval(() => {
        if (this.sessionId === session) {
          this.playSonarPing(tickToggle ? 1320 : 987.77, tickToggle ? -0.3 : 0.3);
          tickToggle = !tickToggle;
        }
      }, 1500);
    } else if (scene === "chapter-1") {
      // Balanced Call-and-Response: Lightning/Thunder (left) & Speedboat Motor + Wake (right)
      this.rainLowpass.frequency.setTargetAtTime(1250, now, 0.3);
      this.rainGain.gain.setTargetAtTime(0.075, now, 0.3);
      this.padGain.gain.setTargetAtTime(0.02, now, 0.3);
      this.playThunderclap(true, -0.32);
      this.scheduleTimeout(() => {
        if (this.sessionId === session) this.playSpeedboatPulse(0.32);
      }, 750);
      this.scheduleInterval(() => {
        if (this.sessionId === session) this.playSpeedboatPulse(0.32);
      }, 2800);
      this.scheduleInterval(() => {
        if (this.sessionId === session) this.playThunderclap(false, -0.32);
      }, 5600);
    } else if (scene === "chapter-2") {
      // Cozy Crackling Hearth Embers (left) + Haunted Bowed Violin Phrase (right)
      this.rainLowpass.frequency.setTargetAtTime(380, now, 0.3);
      this.rainGain.gain.setTargetAtTime(0.01, now, 0.3);
      this.padGain.gain.setTargetAtTime(0.02, now, 0.3);
      this.playFireplaceCrackle(-0.35);
      this.scheduleTimeout(() => {
        if (this.sessionId === session) this.playViolinPhrase(0.3);
      }, 450);
      this.scheduleInterval(() => {
        if (this.sessionId === session && Math.random() > 0.25) {
          this.playFireplaceCrackle(-0.35);
        }
      }, 220);
      this.scheduleInterval(() => {
        if (this.sessionId === session) this.playViolinPhrase(0.3);
      }, 4800);
    } else if (scene === "chapter-3") {
      // Blast Door Slam + Pulsed Nitrogen Cryo Hiss (left) + Crisp Dual Countdown Alarm (right)
      this.rainLowpass.frequency.setTargetAtTime(1600, now, 0.25);
      this.rainGain.gain.setTargetAtTime(0.005, now, 0.25);
      this.padGain.gain.setTargetAtTime(0.035, now, 0.25);
      this.playBlastDoorSlamAndCryo();
      this.scheduleTimeout(() => {
        if (this.sessionId === session) this.playCryoCountdownBeep(true, 0.32);
      }, 500);
      this.scheduleInterval(() => {
        if (this.sessionId === session) {
          this.playCryoCountdownBeep(tickToggle, 0.32);
          tickToggle = !tickToggle;
        }
      }, 1150);
      this.scheduleInterval(() => {
        if (this.sessionId === session) this.playCryoHissBurst(-0.35);
      }, 2300);
    } else if (scene === "chapter-4") {
      // Alternating Harbor Foghorn (left, 0s) -> European 2-Tone Police Sirens (right, 1.35s) + Soft Pier Rain
      this.rainLowpass.frequency.setTargetAtTime(1350, now, 0.3);
      this.rainGain.gain.setTargetAtTime(0.09, now, 0.3);
      this.padGain.gain.setTargetAtTime(0.02, now, 0.3);
      this.playDockFoghorn(-0.35);
      this.scheduleTimeout(() => {
        if (this.sessionId === session) this.playPoliceSiren(0.35);
      }, 1350);
      this.scheduleInterval(() => {
        if (this.sessionId === session) {
          this.playDockFoghorn(-0.35);
          this.scheduleTimeout(() => {
            if (this.sessionId === session) this.playPoliceSiren(0.35);
          }, 1350);
        }
      }, 4200);
    } else if (scene === "chapter-5") {
      // Emotional Noir Piano (left) + Encrypted Jasmine Message Ping (right)
      this.rainLowpass.frequency.setTargetAtTime(460, now, 0.3);
      this.rainGain.gain.setTargetAtTime(0.015, now, 0.3);
      this.padGain.gain.setTargetAtTime(0.025, now, 0.3);
      this.playPianoMotif([220, 261.63, 329.63, 349.23, 329.63], 0.32, 0.14, -0.2);
      this.scheduleTimeout(() => {
        if (this.sessionId === session) this.playPhoneChime(0.35);
      }, 1750);
      this.scheduleInterval(() => {
        if (this.sessionId === session) {
          this.playPianoMotif([220, 261.63, 329.63, 349.23, 329.63], 0.32, 0.14, -0.2);
          this.scheduleTimeout(() => {
            if (this.sessionId === session) this.playPhoneChime(0.35);
          }, 1850);
        }
      }, 5200);
    } else if (scene === "solver") {
      // Brass Cipher Lock Clicks (right) + Focused Investigation Synth (left)
      this.rainLowpass.frequency.setTargetAtTime(420, now, 0.3);
      this.rainGain.gain.setTargetAtTime(0.01, now, 0.3);
      this.padGain.gain.setTargetAtTime(0.02, now, 0.3);
      this.playPianoMotif([293.66, 349.23, 440], 0.35, 0.11, -0.25);
      this.playCipherLockClick(0.28);
      this.scheduleInterval(() => {
        if (this.sessionId === session && Math.random() > 0.3) {
          this.playCipherLockClick(0.28);
        }
      }, 700);
      this.scheduleInterval(() => {
        if (this.sessionId === session) {
          this.playPianoMotif([293.66, 349.23, 440], 0.35, 0.11, -0.25);
        }
      }, 4800);
    } else if (scene === "workbook") {
      // Soft Night Study Window Rain + Warm Calm Piano Progression
      this.rainLowpass.frequency.setTargetAtTime(750, now, 0.35);
      this.rainGain.gain.setTargetAtTime(0.065, now, 0.35);
      this.padGain.gain.setTargetAtTime(0.02, now, 0.35);
      this.playPianoMotif([261.63, 329.63, 392.0, 493.88], 0.4, 0.13, 0.15);
      this.scheduleInterval(() => {
        if (this.sessionId === session) {
          this.playPianoMotif([261.63, 329.63, 392.0, 493.88], 0.4, 0.13, 0.15);
        }
      }, 5500);
    } else {
      // Closing Epilogue sustain
      this.rainLowpass.frequency.setTargetAtTime(520, now, 0.45);
      this.rainGain.gain.setTargetAtTime(0.04, now, 0.45);
      this.padGain.gain.setTargetAtTime(0.02, now, 0.45);
      this.playPianoMotif([220, 293.66, 329.63, 440], 0.45, 0.13, 0);
    }
  }

  setScene(scene: StorySceneId): void {
    const changed = this.currentScene !== scene;
    this.currentScene = scene;
    if (changed) {
      this.sceneListeners.forEach((fn) => fn(scene));
    }
    if (this.running && changed) {
      this.configureSceneLoops(scene, this.sessionId);
    }
  }

  start(scene?: StorySceneId): void {
    if (scene) {
      this.currentScene = scene;
      this.sceneListeners.forEach((fn) => fn(scene));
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

      // Soft peak limiter only (-6dB threshold) so loud hits never duck the second sound layer!
      const compressor = ctx.createDynamicsCompressor();
      compressor.threshold.value = -6;
      compressor.knee.value = 12;
      compressor.ratio.value = 3;
      compressor.attack.value = 0.008;
      compressor.release.value = 0.15;
      compressor.connect(ctx.destination);
      this.compressor = compressor;

      const master = ctx.createGain();
      master.gain.setValueAtTime(0.0001, now);
      master.gain.exponentialRampToValueAtTime(0.75, now + 0.45);
      master.connect(compressor);
      this.masterGain = master;

      const rainSrc = ctx.createBufferSource();
      rainSrc.buffer = this.pinkBuffer;
      rainSrc.loop = true;

      const rainHighpass = ctx.createBiquadFilter();
      rainHighpass.type = "highpass";
      rainHighpass.frequency.value = 240;

      const rainLowpass = ctx.createBiquadFilter();
      rainLowpass.type = "lowpass";
      rainLowpass.frequency.value = 950;
      rainLowpass.Q.value = 0.5;
      this.rainLowpass = rainLowpass;

      const rainGain = ctx.createGain();
      rainGain.gain.value = 0.04;
      this.rainGain = rainGain;

      const windLfo = ctx.createOscillator();
      windLfo.type = "sine";
      windLfo.frequency.value = 0.12;
      const windDepth = ctx.createGain();
      windDepth.gain.value = 220;
      windLfo.connect(windDepth).connect(rainLowpass.frequency);

      rainSrc.connect(rainHighpass).connect(rainLowpass).connect(rainGain).connect(master);
      rainSrc.start(now);
      windLfo.start(now);
      this.stoppables.push(rainSrc, windLfo);
      this.activeNodes.push(rainSrc, rainHighpass, rainLowpass, rainGain, windLfo, windDepth);

      const padFilter = ctx.createBiquadFilter();
      padFilter.type = "lowpass";
      padFilter.frequency.value = 150;
      padFilter.Q.value = 0.8;

      const padGain = ctx.createGain();
      padGain.gain.value = 0.025;
      this.padGain = padGain;
      padFilter.connect(padGain).connect(master);

      [55.0, 82.41].forEach((freq) => {
        const osc = ctx.createOscillator();
        osc.type = "triangle";
        osc.frequency.value = freq;
        osc.connect(padFilter);
        osc.start(now);
        this.stoppables.push(osc);
        this.activeNodes.push(osc);
      });
      this.activeNodes.push(padFilter, padGain, compressor);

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
    this.clearSceneTimersAndNodes();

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
    master.gain.exponentialRampToValueAtTime(0.0001, now + 0.35);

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
    }, 380);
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
      if (!this.whiteBuffer || !this.brownBuffer) return;
      const t = ctx.currentTime;

      // 1. Matte linen/leather board friction lift
      const rub = ctx.createBufferSource();
      rub.buffer = this.whiteBuffer;
      const rubFilter = ctx.createBiquadFilter();
      rubFilter.type = "bandpass";
      rubFilter.frequency.setValueAtTime(action === "open" ? 540 : 880, t);
      rubFilter.frequency.exponentialRampToValueAtTime(action === "open" ? 1150 : 380, t + 0.24);
      rubFilter.Q.value = 0.85;
      const rubGain = ctx.createGain();
      rubGain.gain.setValueAtTime(0.0001, t);
      rubGain.gain.exponentialRampToValueAtTime(0.16, t + 0.08);
      rubGain.gain.exponentialRampToValueAtTime(0.0001, t + 0.28);
      rub.connect(rubFilter).connect(rubGain).connect(ctx.destination);
      rub.start(t, Math.random() * 0.4, 0.3);

      // 2. Dry inner paper sheaf rustle right as cover opens/settles
      const sheaf = ctx.createBufferSource();
      sheaf.buffer = this.whiteBuffer;
      const sheafFilter = ctx.createBiquadFilter();
      sheafFilter.type = "highpass";
      sheafFilter.frequency.value = 2100;
      const sheafGain = ctx.createGain();
      sheafGain.gain.setValueAtTime(0.0001, t + 0.06);
      sheafGain.gain.exponentialRampToValueAtTime(0.09, t + 0.14);
      sheafGain.gain.exponentialRampToValueAtTime(0.0001, t + 0.28);
      sheaf.connect(sheafFilter).connect(sheafGain).connect(ctx.destination);
      sheaf.start(t + 0.06, Math.random() * 0.5, 0.25);

      // 3. Organic damped cardboard-on-wood thud (noise transient, zero synthetic sine beep!)
      const thudTime = t + (action === "open" ? 0.28 : 0.24);
      const thud = ctx.createBufferSource();
      thud.buffer = this.brownBuffer;
      const thudFilter = ctx.createBiquadFilter();
      thudFilter.type = "lowpass";
      thudFilter.frequency.setValueAtTime(action === "close" ? 210 : 165, thudTime);
      thudFilter.frequency.exponentialRampToValueAtTime(65, thudTime + 0.08);
      const thudGain = ctx.createGain();
      thudGain.gain.setValueAtTime(0.0001, thudTime);
      thudGain.gain.exponentialRampToValueAtTime(action === "close" ? 0.42 : 0.28, thudTime + 0.008);
      thudGain.gain.exponentialRampToValueAtTime(0.0001, thudTime + 0.095);
      thud.connect(thudFilter).connect(thudGain).connect(ctx.destination);
      thud.start(thudTime, Math.random() * 0.8, 0.11);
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
      if (!this.whiteBuffer || !this.brownBuffer) return;

      // Build granular organic paper-crinkle buffer per turn for hyper-natural acoustic paper realism
      const dur = 0.42;
      const sampleRate = ctx.sampleRate;
      const len = Math.floor(sampleRate * dur);
      const paperBuf = ctx.createBuffer(1, len, sampleRate);
      const ch = paperBuf.getChannelData(0);

      for (let i = 0; i < len; i++) {
        const u = i / len; // 0..1 progress
        // Natural 3-phase paper envelope: quick corner flick -> soft airy slide -> matte rest
        const phase1 = Math.exp(-Math.pow((u - 0.06) / 0.035, 2)) * 0.72;
        const phase2 = Math.exp(-Math.pow((u - 0.48) / 0.24, 2)) * (0.82 + 0.18 * Math.sin(u * 48));
        const phase3 = Math.exp(-Math.pow((u - 0.86) / 0.06, 2)) * 0.48;
        const env = phase1 + phase2 + phase3;

        // Granular paper fiber crinkles (sporadic crisp micro-impulses over dry noise)
        const grain = Math.random() < 0.045 ? (Math.random() * 2 - 1) * 1.45 : (Math.random() * 2 - 1) * 0.52;
        ch[i] = Math.max(-0.95, Math.min(0.95, grain * env * 0.65));
      }

      const t = ctx.currentTime;

      // Band 1: Dry crisp paper edge sheen (2.2kHz -> 4.6kHz)
      const edgeSrc = ctx.createBufferSource();
      edgeSrc.buffer = paperBuf;
      const edgeFilter = ctx.createBiquadFilter();
      edgeFilter.type = "bandpass";
      edgeFilter.Q.value = 0.9;
      edgeFilter.frequency.setValueAtTime(direction === "next" ? 2600 : 3100, t);
      edgeFilter.frequency.linearRampToValueAtTime(direction === "next" ? 3900 : 2800, t + 0.22);
      edgeFilter.frequency.linearRampToValueAtTime(1900, t + dur);
      const edgeGain = ctx.createGain();
      edgeGain.gain.value = 0.62;
      edgeSrc.connect(edgeFilter).connect(edgeGain).connect(ctx.destination);
      edgeSrc.start(t);

      // Band 2: Warm papery mid-body (950Hz -> 1300Hz, NO tonal resonance!)
      const bodySrc = ctx.createBufferSource();
      bodySrc.buffer = paperBuf;
      const bodyFilter = ctx.createBiquadFilter();
      bodyFilter.type = "bandpass";
      bodyFilter.Q.value = 0.65;
      bodyFilter.frequency.setValueAtTime(950, t);
      bodyFilter.frequency.linearRampToValueAtTime(1350, t + 0.2);
      bodyFilter.frequency.linearRampToValueAtTime(720, t + dur);
      const bodyGain = ctx.createGain();
      bodyGain.gain.value = 0.48;
      bodySrc.connect(bodyFilter).connect(bodyGain).connect(ctx.destination);
      bodySrc.start(t);

      // Band 3: Whisper-soft matte page settle tap (filtered noise, NOT an oscillator!)
      const settleTime = t + 0.31;
      const settle = ctx.createBufferSource();
      settle.buffer = this.brownBuffer;
      const settleFilter = ctx.createBiquadFilter();
      settleFilter.type = "lowpass";
      settleFilter.frequency.value = 260;
      const settleGain = ctx.createGain();
      settleGain.gain.setValueAtTime(0.0001, settleTime);
      settleGain.gain.exponentialRampToValueAtTime(0.18, settleTime + 0.012);
      settleGain.gain.exponentialRampToValueAtTime(0.0001, settleTime + 0.065);
      settle.connect(settleFilter).connect(settleGain).connect(ctx.destination);
      settle.start(settleTime, Math.random() * 1.1, 0.075);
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
      gain.gain.exponentialRampToValueAtTime(0.08, t + 0.09);
      gain.gain.exponentialRampToValueAtTime(0.0001, t + 2.4);
      osc.connect(filter).connect(gain).connect(ctx.destination);
      osc.start(t);
      osc.stop(t + 2.5);
    });
  }
}

export const suspenseAudio = new SuspenseAudioEngine();
