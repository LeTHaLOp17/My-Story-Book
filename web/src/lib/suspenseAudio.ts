// Scene-reactive Web Audio API thriller soundscape.
// Every page/chapter has an immediately distinct acoustic environment:
// Cover Wind & Bell -> Brief Watch Escapement -> Cast Tension -> Case Board Scan ->
// Ch.1 Storm Speedboat -> Ch.2 Library Fireplace & Violin -> Ch.3 Cryo Purge Alarm ->
// Ch.4 Dock Pier Foghorn & Sirens -> Ch.5 Climax Piano & Ping -> Solver Brass Lock -> Workbook Calm Study.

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
  brief: "Swiss Watch Ticks",
  cast: "Interrogation Pulse",
  diagrams: "Vault Sonar Scan",
  "chapter-1": "Thunder & Speedboat",
  "chapter-2": "Fireplace & Violin",
  "chapter-3": "Cryo Purge Alarm",
  "chapter-4": "Dock Foghorn & Sirens",
  "chapter-5": "Noir Piano & Ping",
  solver: "Brass Cipher Clicks",
  workbook: "Calm Study Piano",
  backcover: "Midnight Finale",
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
            -0.95,
            Math.min(0.95, (b0 + b1 + b2 + b3 + b4 + b5 + b6 + w * 0.5362) * 0.25)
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
          out[i] = (Math.random() * 2 - 1) * 0.6;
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

  private scheduleTimeout(fn: () => void, ms: number): void {
    const id = window.setTimeout(fn, ms);
    this.sceneTimers.push(id);
  }

  private scheduleInterval(fn: () => void, ms: number): void {
    const id = window.setInterval(fn, ms);
    this.sceneTimers.push(id);
  }

  private playThunderclap(heavy = true): void {
    if (!this.running || !this.ctx || !this.masterGain || !this.brownBuffer || !this.whiteBuffer) return;
    const ctx = this.ctx;
    const t = ctx.currentTime;

    if (heavy) {
      const crack = ctx.createBufferSource();
      crack.buffer = this.whiteBuffer;
      const crackFilter = ctx.createBiquadFilter();
      crackFilter.type = "bandpass";
      crackFilter.frequency.setValueAtTime(1750, t);
      crackFilter.Q.value = 0.8;
      const crackGain = ctx.createGain();
      crackGain.gain.setValueAtTime(0.0001, t);
      crackGain.gain.exponentialRampToValueAtTime(0.28, t + 0.02);
      crackGain.gain.exponentialRampToValueAtTime(0.0001, t + 0.42);
      crack.connect(crackFilter).connect(crackGain).connect(this.masterGain);
      crack.start(t);
      crack.stop(t + 0.45);
    }

    const rumble = ctx.createBufferSource();
    rumble.buffer = this.brownBuffer;
    const filter = ctx.createBiquadFilter();
    filter.type = "lowpass";
    filter.frequency.setValueAtTime(heavy ? 190 : 140, t);
    filter.frequency.exponentialRampToValueAtTime(42, t + 3.4);

    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.0001, t);
    gain.gain.exponentialRampToValueAtTime(heavy ? 0.36 : 0.22, t + 0.18);
    gain.gain.exponentialRampToValueAtTime(0.1, t + 1.4);
    gain.gain.exponentialRampToValueAtTime(0.0001, t + 3.5);

    rumble.connect(filter).connect(gain).connect(this.masterGain);
    rumble.start(t);
    rumble.stop(t + 3.6);
  }

  private playWatchTick(high = true): void {
    if (!this.running || !this.ctx || !this.masterGain) return;
    const ctx = this.ctx;
    const t = ctx.currentTime;
    const osc = ctx.createOscillator();
    const filter = ctx.createBiquadFilter();
    const gain = ctx.createGain();
    osc.type = "triangle";
    osc.frequency.setValueAtTime(high ? 2800 : 2100, t);
    osc.frequency.exponentialRampToValueAtTime(650, t + 0.022);
    filter.type = "highpass";
    filter.frequency.value = 1100;
    gain.gain.setValueAtTime(0.0001, t);
    gain.gain.exponentialRampToValueAtTime(0.16, t + 0.003);
    gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.032);
    osc.connect(filter).connect(gain).connect(this.masterGain);
    osc.start(t);
    osc.stop(t + 0.04);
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
      osc.frequency.exponentialRampToValueAtTime(34, t + 0.16);
      filter.type = "lowpass";
      filter.frequency.setValueAtTime(160, t);
      gain.gain.setValueAtTime(0.0001, t);
      gain.gain.exponentialRampToValueAtTime(peak, t + 0.022);
      gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.22);
      osc.connect(filter).connect(gain).connect(dest);
      osc.start(t);
      osc.stop(t + 0.25);
    };
    beat(0, fast ? 72 : 62, fast ? 0.34 : 0.24);
    beat(fast ? 0.2 : 0.28, fast ? 58 : 50, fast ? 0.22 : 0.14);
  }

  private playSonarPing(freq = 1280): void {
    if (!this.running || !this.ctx || !this.masterGain) return;
    const ctx = this.ctx;
    const t = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = "sine";
    osc.frequency.setValueAtTime(freq, t);
    osc.frequency.exponentialRampToValueAtTime(freq * 0.985, t + 0.55);
    gain.gain.setValueAtTime(0.0001, t);
    gain.gain.exponentialRampToValueAtTime(0.13, t + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.65);
    osc.connect(gain).connect(this.masterGain);
    osc.start(t);
    osc.stop(t + 0.7);
  }

  private playSpeedboatPulse(): void {
    if (!this.running || !this.ctx || !this.masterGain) return;
    const ctx = this.ctx;
    const t = ctx.currentTime;
    const osc = ctx.createOscillator();
    const filter = ctx.createBiquadFilter();
    const gain = ctx.createGain();
    osc.type = "sawtooth";
    osc.frequency.setValueAtTime(68, t);
    osc.frequency.linearRampToValueAtTime(84, t + 0.7);
    osc.frequency.linearRampToValueAtTime(64, t + 1.5);
    filter.type = "lowpass";
    filter.frequency.value = 180;
    gain.gain.setValueAtTime(0.0001, t);
    gain.gain.exponentialRampToValueAtTime(0.14, t + 0.25);
    gain.gain.exponentialRampToValueAtTime(0.0001, t + 1.6);
    osc.connect(filter).connect(gain).connect(this.masterGain);
    osc.start(t);
    osc.stop(t + 1.65);
  }

  private playFireplaceCrackle(): void {
    if (!this.running || !this.ctx || !this.masterGain || !this.whiteBuffer) return;
    const ctx = this.ctx;
    const t = ctx.currentTime;
    const src = ctx.createBufferSource();
    src.buffer = this.whiteBuffer;
    const filter = ctx.createBiquadFilter();
    filter.type = "bandpass";
    filter.frequency.value = 1500 + Math.random() * 2600;
    filter.Q.value = 3.2;
    const gain = ctx.createGain();
    const popGain = 0.08 + Math.random() * 0.1;
    gain.gain.setValueAtTime(0.0001, t);
    gain.gain.exponentialRampToValueAtTime(popGain, t + 0.004);
    gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.055);
    src.connect(filter).connect(gain).connect(this.masterGain);
    src.start(t, Math.random() * 1.4, 0.06);
  }

  private playViolinPhrase(): void {
    if (!this.running || !this.ctx || !this.masterGain) return;
    const ctx = this.ctx;
    const notes = [440, 466.16, 440, 349.23, 329.63]; // A4 -> Bb4 -> A4 -> F4 -> E4
    notes.forEach((freq, i) => {
      const t = ctx.currentTime + i * 0.65;
      const osc = ctx.createOscillator();
      const filter = ctx.createBiquadFilter();
      const gain = ctx.createGain();
      osc.type = "sawtooth";
      osc.frequency.setValueAtTime(freq * 0.99, t);
      osc.frequency.linearRampToValueAtTime(freq, t + 0.15);
      filter.type = "bandpass";
      filter.frequency.value = 1350;
      filter.Q.value = 2.1;
      gain.gain.setValueAtTime(0.0001, t);
      gain.gain.exponentialRampToValueAtTime(0.11, t + 0.18);
      gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.62);
      osc.connect(filter).connect(gain).connect(this.masterGain!);
      osc.start(t);
      osc.stop(t + 0.64);
    });
  }

  private playBlastDoorSlamAndCryo(): void {
    if (!this.running || !this.ctx || !this.masterGain || !this.whiteBuffer) return;
    const ctx = this.ctx;
    const t = ctx.currentTime;

    const thud = ctx.createOscillator();
    const thudGain = ctx.createGain();
    thud.type = "triangle";
    thud.frequency.setValueAtTime(135, t);
    thud.frequency.exponentialRampToValueAtTime(28, t + 0.35);
    thudGain.gain.setValueAtTime(0.0001, t);
    thudGain.gain.exponentialRampToValueAtTime(0.42, t + 0.015);
    thudGain.gain.exponentialRampToValueAtTime(0.0001, t + 0.45);
    thud.connect(thudGain).connect(this.masterGain);
    thud.start(t);
    thud.stop(t + 0.5);

    const hiss = ctx.createBufferSource();
    hiss.buffer = this.whiteBuffer;
    const hissFilter = ctx.createBiquadFilter();
    hissFilter.type = "highpass";
    hissFilter.frequency.value = 2800;
    const hissGain = ctx.createGain();
    hissGain.gain.setValueAtTime(0.0001, t + 0.08);
    hissGain.gain.exponentialRampToValueAtTime(0.18, t + 0.28);
    hissGain.gain.exponentialRampToValueAtTime(0.0001, t + 1.9);
    hiss.connect(hissFilter).connect(hissGain).connect(this.masterGain);
    hiss.start(t + 0.08, 0, 1.9);
  }

  private playCryoCountdownBeep(high = false): void {
    if (!this.running || !this.ctx || !this.masterGain) return;
    const ctx = this.ctx;
    const t = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = "sine";
    osc.frequency.setValueAtTime(high ? 1046.5 : 880, t);
    gain.gain.setValueAtTime(0.0001, t);
    gain.gain.exponentialRampToValueAtTime(0.13, t + 0.012);
    gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.18);
    osc.connect(gain).connect(this.masterGain);
    osc.start(t);
    osc.stop(t + 0.2);
  }

  private playDockFoghornAndSiren(): void {
    if (!this.running || !this.ctx || !this.masterGain) return;
    const ctx = this.ctx;
    const t = ctx.currentTime;

    // Deep lakeside foghorn
    const horn = ctx.createOscillator();
    const hornFilter = ctx.createBiquadFilter();
    const hornGain = ctx.createGain();
    horn.type = "sawtooth";
    horn.frequency.setValueAtTime(98, t);
    horn.frequency.linearRampToValueAtTime(92, t + 1.8);
    hornFilter.type = "lowpass";
    hornFilter.frequency.value = 260;
    hornGain.gain.setValueAtTime(0.0001, t);
    hornGain.gain.exponentialRampToValueAtTime(0.18, t + 0.35);
    hornGain.gain.exponentialRampToValueAtTime(0.0001, t + 1.9);
    horn.connect(hornFilter).connect(hornGain).connect(this.masterGain);
    horn.start(t);
    horn.stop(t + 2.0);

    // European two-tone police siren sweep
    [660, 495, 660, 495].forEach((freq, idx) => {
      const st = t + 0.7 + idx * 0.42;
      const siren = ctx.createOscillator();
      const sFilter = ctx.createBiquadFilter();
      const sGain = ctx.createGain();
      siren.type = "triangle";
      siren.frequency.value = freq;
      sFilter.type = "lowpass";
      sFilter.frequency.value = 1100;
      sGain.gain.setValueAtTime(0.0001, st);
      sGain.gain.exponentialRampToValueAtTime(0.095, st + 0.06);
      sGain.gain.exponentialRampToValueAtTime(0.0001, st + 0.38);
      siren.connect(sFilter).connect(sGain).connect(this.masterGain!);
      siren.start(st);
      siren.stop(st + 0.4);
    });
  }

  private playPianoMotif(freqs: number[], step = 0.28, volume = 0.14): void {
    if (!this.running || !this.ctx || !this.masterGain) return;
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
      filter.frequency.exponentialRampToValueAtTime(600, t + 1.1);
      gain.gain.setValueAtTime(0.0001, t);
      gain.gain.exponentialRampToValueAtTime(volume, t + 0.018);
      gain.gain.exponentialRampToValueAtTime(0.0001, t + 1.25);
      osc.connect(filter).connect(gain).connect(this.masterGain!);
      osc.start(t);
      osc.stop(t + 1.3);
    });
  }

  private playPhoneChime(): void {
    if (!this.running || !this.ctx || !this.masterGain) return;
    const ctx = this.ctx;
    [659.25, 987.77, 1318.5].forEach((freq, idx) => {
      const t = ctx.currentTime + idx * 0.1;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = "sine";
      osc.frequency.value = freq;
      gain.gain.setValueAtTime(0.0001, t);
      gain.gain.exponentialRampToValueAtTime(0.11, t + 0.015);
      gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.42);
      osc.connect(gain).connect(this.masterGain!);
      osc.start(t);
      osc.stop(t + 0.45);
    });
  }

  private playCipherLockClick(): void {
    if (!this.running || !this.ctx || !this.masterGain || !this.whiteBuffer) return;
    const ctx = this.ctx;
    const t = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = "square";
    osc.frequency.setValueAtTime(1450, t);
    osc.frequency.exponentialRampToValueAtTime(520, t + 0.018);
    gain.gain.setValueAtTime(0.0001, t);
    gain.gain.exponentialRampToValueAtTime(0.1, t + 0.003);
    gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.025);
    osc.connect(gain).connect(this.masterGain);
    osc.start(t);
    osc.stop(t + 0.03);
  }

  private configureSceneLoops(scene: StorySceneId, session: number): void {
    this.clearSceneTimers();
    if (!this.running || !this.ctx || !this.rainLowpass || !this.rainGain || !this.padGain) {
      return;
    }

    const now = this.ctx.currentTime;
    let tickToggle = true;

    if (scene === "cover") {
      this.rainLowpass.frequency.setTargetAtTime(1400, now, 0.4);
      this.rainGain.gain.setTargetAtTime(0.14, now, 0.4);
      this.padGain.gain.setTargetAtTime(0.07, now, 0.4);
      this.playThunderclap(true);
      this.scheduleTimeout(() => {
        if (this.sessionId === session) this.playPianoMotif([146.83, 220, 261.63, 329.63], 0.35, 0.13);
      }, 450);
      this.scheduleInterval(() => {
        if (this.sessionId === session) this.playThunderclap(false);
      }, 9000);
    } else if (scene === "brief") {
      // Muffled rain behind glass + prominent Watchmaker pocket-watch escapement
      this.rainLowpass.frequency.setTargetAtTime(480, now, 0.35);
      this.rainGain.gain.setTargetAtTime(0.05, now, 0.35);
      this.padGain.gain.setTargetAtTime(0.055, now, 0.35);
      this.playWatchTick(true);
      this.scheduleTimeout(() => {
        if (this.sessionId === session) this.playThunderclap(false);
      }, 650);
      this.scheduleInterval(() => {
        if (this.sessionId === session) {
          this.playWatchTick(tickToggle);
          tickToggle = !tickToggle;
        }
      }, 500);
    } else if (scene === "cast") {
      // Quiet interrogation tension: steady heartbeat + moody minor two-note motif
      this.rainLowpass.frequency.setTargetAtTime(380, now, 0.35);
      this.rainGain.gain.setTargetAtTime(0.02, now, 0.35);
      this.padGain.gain.setTargetAtTime(0.065, now, 0.35);
      this.playHeartbeat(false);
      this.playPianoMotif([220, 261.63, 246.94], 0.45, 0.11);
      this.scheduleInterval(() => {
        if (this.sessionId === session) this.playHeartbeat(false);
      }, 1900);
      this.scheduleInterval(() => {
        if (this.sessionId === session) this.playPianoMotif([220, 261.63, 246.94], 0.45, 0.1);
      }, 7500);
    } else if (scene === "diagrams") {
      // Forensic Vault Sonar Scan
      this.rainLowpass.frequency.setTargetAtTime(600, now, 0.35);
      this.rainGain.gain.setTargetAtTime(0.02, now, 0.35);
      this.padGain.gain.setTargetAtTime(0.045, now, 0.35);
      this.playSonarPing(1320);
      this.scheduleInterval(() => {
        if (this.sessionId === session) this.playSonarPing(tickToggle ? 1320 : 1046.5);
        tickToggle = !tickToggle;
      }, 1700);
    } else if (scene === "chapter-1") {
      // Speedboat storm crossing on Lake Geneva
      this.rainLowpass.frequency.setTargetAtTime(1750, now, 0.4);
      this.rainGain.gain.setTargetAtTime(0.18, now, 0.4);
      this.padGain.gain.setTargetAtTime(0.06, now, 0.4);
      this.playThunderclap(true);
      this.scheduleTimeout(() => {
        if (this.sessionId === session) this.playSpeedboatPulse();
      }, 500);
      this.scheduleInterval(() => {
        if (this.sessionId === session) this.playSpeedboatPulse();
      }, 2400);
      this.scheduleInterval(() => {
        if (this.sessionId === session) this.playThunderclap(false);
      }, 8500);
    } else if (scene === "chapter-2") {
      // Oak Mansion Library: warm crackling hearth + haunted solo violin (NO storm hiss)
      this.rainLowpass.frequency.setTargetAtTime(420, now, 0.4);
      this.rainGain.gain.setTargetAtTime(0.015, now, 0.4);
      this.padGain.gain.setTargetAtTime(0.045, now, 0.4);
      this.playViolinPhrase();
      this.scheduleInterval(() => {
        if (this.sessionId === session && Math.random() > 0.25) {
          this.playFireplaceCrackle();
        }
      }, 190);
      this.scheduleInterval(() => {
        if (this.sessionId === session) this.playViolinPhrase();
      }, 5800);
    } else if (scene === "chapter-3") {
      // Cryo shaft: heavy blast door slam + nitrogen hiss + oxygen countdown alarm + fast pulse
      this.rainLowpass.frequency.setTargetAtTime(2200, now, 0.3);
      this.rainGain.gain.setTargetAtTime(0.005, now, 0.3);
      this.padGain.gain.setTargetAtTime(0.085, now, 0.3);
      this.playBlastDoorSlamAndCryo();
      this.scheduleTimeout(() => {
        if (this.sessionId === session) this.playCryoCountdownBeep(true);
      }, 350);
      this.scheduleInterval(() => {
        if (this.sessionId === session) this.playHeartbeat(true);
      }, 1150);
      this.scheduleInterval(() => {
        if (this.sessionId === session) {
          this.playCryoCountdownBeep(tickToggle);
          tickToggle = !tickToggle;
        }
      }, 1300);
    } else if (scene === "chapter-4") {
      // Geneva Dock Four pier rain + foghorn + European two-tone police sirens
      this.rainLowpass.frequency.setTargetAtTime(1950, now, 0.4);
      this.rainGain.gain.setTargetAtTime(0.22, now, 0.4);
      this.padGain.gain.setTargetAtTime(0.055, now, 0.4);
      this.playDockFoghornAndSiren();
      this.scheduleInterval(() => {
        if (this.sessionId === session) this.playDockFoghornAndSiren();
      }, 5200);
    } else if (scene === "chapter-5") {
      // Finale library confrontation: detective piano progression + Mahek's jasmine chime
      this.rainLowpass.frequency.setTargetAtTime(520, now, 0.4);
      this.rainGain.gain.setTargetAtTime(0.03, now, 0.4);
      this.padGain.gain.setTargetAtTime(0.06, now, 0.4);
      this.playPhoneChime();
      this.scheduleTimeout(() => {
        if (this.sessionId === session) {
          this.playPianoMotif([220, 261.63, 329.63, 349.23, 329.63], 0.32, 0.14);
        }
      }, 500);
      this.scheduleInterval(() => {
        if (this.sessionId === session) this.playWatchTick(true);
      }, 900);
      this.scheduleInterval(() => {
        if (this.sessionId === session) {
          this.playPianoMotif([220, 261.63, 329.63, 349.23, 329.63], 0.32, 0.13);
        }
      }, 6500);
    } else if (scene === "solver") {
      // Brass cipher lock mechanical clicks + focus shimmer
      this.rainLowpass.frequency.setTargetAtTime(480, now, 0.35);
      this.rainGain.gain.setTargetAtTime(0.02, now, 0.35);
      this.padGain.gain.setTargetAtTime(0.04, now, 0.35);
      this.playCipherLockClick();
      this.scheduleInterval(() => {
        if (this.sessionId === session && Math.random() > 0.35) {
          this.playCipherLockClick();
        }
      }, 650);
    } else if (scene === "workbook") {
      // Calm nighttime study piano chords + soft hearth
      this.rainLowpass.frequency.setTargetAtTime(650, now, 0.45);
      this.rainGain.gain.setTargetAtTime(0.04, now, 0.45);
      this.padGain.gain.setTargetAtTime(0.03, now, 0.45);
      this.playPianoMotif([261.63, 329.63, 392.0, 493.88], 0.38, 0.11);
      this.scheduleInterval(() => {
        if (this.sessionId === session) {
          this.playPianoMotif([261.63, 329.63, 392.0, 493.88], 0.38, 0.1);
        }
      }, 6400);
    } else {
      // backcover: soft closing epilogue sustain
      this.rainLowpass.frequency.setTargetAtTime(520, now, 0.6);
      this.rainGain.gain.setTargetAtTime(0.03, now, 0.6);
      this.padGain.gain.setTargetAtTime(0.025, now, 0.6);
      this.playPianoMotif([220, 293.66, 329.63, 440], 0.42, 0.12);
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
      master.gain.exponentialRampToValueAtTime(0.72, now + 0.55);
      master.connect(compressor);
      this.masterGain = master;

      // Stereo pink-noise rain bed (now tuned subtly per scene instead of overpowering everything)
      const rainSrc = ctx.createBufferSource();
      rainSrc.buffer = this.pinkBuffer;
      rainSrc.loop = true;

      const rainHighpass = ctx.createBiquadFilter();
      rainHighpass.type = "highpass";
      rainHighpass.frequency.value = 210;

      const rainLowpass = ctx.createBiquadFilter();
      rainLowpass.type = "lowpass";
      rainLowpass.frequency.value = 1100;
      rainLowpass.Q.value = 0.6;
      this.rainLowpass = rainLowpass;

      const rainGain = ctx.createGain();
      rainGain.gain.value = 0.08;
      this.rainGain = rainGain;

      const windLfo = ctx.createOscillator();
      windLfo.type = "sine";
      windLfo.frequency.value = 0.11;
      const windDepth = ctx.createGain();
      windDepth.gain.value = 260;
      windLfo.connect(windDepth).connect(rainLowpass.frequency);

      rainSrc.connect(rainHighpass).connect(rainLowpass).connect(rainGain).connect(master);
      rainSrc.start(now);
      windLfo.start(now);
      this.stoppables.push(rainSrc, windLfo);
      this.activeNodes.push(rainSrc, rainHighpass, rainLowpass, rainGain, windLfo, windDepth);

      // Subtle low atmospheric room/cello bed
      const padFilter = ctx.createBiquadFilter();
      padFilter.type = "lowpass";
      padFilter.frequency.value = 160;
      padFilter.Q.value = 1.0;

      const padGain = ctx.createGain();
      padGain.gain.value = 0.05;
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
    this.clearSceneTimers();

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
      if (!this.whiteBuffer) return;
      const t = ctx.currentTime;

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
      swooshGain.gain.exponentialRampToValueAtTime(0.42, t + 0.17);
      swooshGain.gain.exponentialRampToValueAtTime(0.0001, t + 0.46);

      swoosh.connect(swooshFilter).connect(swooshGain).connect(ctx.destination);
      swoosh.start(t + 0.025, Math.random() * 1.2, 0.48);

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
      gain.gain.exponentialRampToValueAtTime(0.08, t + 0.09);
      gain.gain.exponentialRampToValueAtTime(0.0001, t + 2.4);
      osc.connect(filter).connect(gain).connect(ctx.destination);
      osc.start(t);
      osc.stop(t + 2.5);
    });
  }
}

export const suspenseAudio = new SuspenseAudioEngine();
