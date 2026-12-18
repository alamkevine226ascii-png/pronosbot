import { SfxType } from './scriptData';

export class SfxEngine {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private streamDest: MediaStreamAudioDestinationNode | null = null;
  private buffers = new Map<SfxType, AudioBuffer>();
  private muted = false;

  ensureContext(): AudioContext {
    if (!this.ctx) {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      this.ctx = new AudioCtx();
      this.masterGain = this.ctx.createGain();
      this.masterGain.gain.value = this.muted ? 0 : 0.88;
      this.masterGain.connect(this.ctx.destination);

      this.streamDest = this.ctx.createMediaStreamDestination();
      this.masterGain.connect(this.streamDest);
      this.buildBuffers();
    }
    if (this.ctx.state === 'suspended') {
      void this.ctx.resume();
    }
    return this.ctx;
  }

  getStream(): MediaStream | null {
    this.ensureContext();
    return this.streamDest?.stream ?? null;
  }

  getMasterNode(): GainNode | null {
    this.ensureContext();
    return this.masterGain;
  }

  setMuted(muted: boolean): void {
    this.muted = muted;
    if (this.masterGain && this.ctx) {
      this.masterGain.gain.setValueAtTime(muted ? 0 : 0.88, this.ctx.currentTime);
    }
  }

  private buildBuffers(): void {
    if (!this.ctx) return;
    const sr = this.ctx.sampleRate;

    const makeBuf = (durSec: number, fn: (t: number, i: number) => number): AudioBuffer => {
      const len = Math.floor(sr * durSec);
      const buf = this.ctx!.createBuffer(1, len, sr);
      const data = buf.getChannelData(0);
      let lp = 0;
      for (let i = 0; i < len; i++) {
        const raw = fn(i / sr, i);
        // Gentle safety soft-clipper so bass impacts stay punchy without harsh clipping
        lp = lp * 0.12 + raw * 0.88;
        data[i] = Math.tanh(lp);
      }
      return buf;
    };

    // 1. subBoom: Heavy sub-bass drop (nouvelle image / mot-clé rouge / stat majeure)
    const subBoomBuf = makeBuf(0.42, (t) => {
      const subFreq = 42 + 78 * Math.exp(-t * 16);
      const sub = Math.sin(2 * Math.PI * subFreq * t) * Math.exp(-t * 7.2);
      const body = Math.sin(2 * Math.PI * (subFreq * 2) * t) * Math.exp(-t * 18) * 0.25;
      const transient = (Math.random() * 2 - 1) * Math.exp(-t * 95) * 0.28;
      return (sub * 0.85 + body + transient) * 0.82;
    });
    this.buffers.set('subBoom', subBoomBuf);

    // 2. whooshPose: Crisp air whip when the 2D character changes pose or enters
    const whooshPoseBuf = makeBuf(0.22, (t) => {
      const env = Math.sin((t / 0.22) * Math.PI) * Math.exp(-t * 5.2);
      const n = Math.random() * 2 - 1;
      const sweep = Math.sin(2 * Math.PI * (190 + t * 520) * t);
      return (n * 0.42 + sweep * 0.22) * env * 0.56;
    });
    this.buffers.set('whooshPose', whooshPoseBuf);

    // 3. whipWhoosh & whoosh alias: Wide scene transition / whip-pan air sweep
    const whipWhooshBuf = makeBuf(0.3, (t) => {
      const env = Math.sin((t / 0.3) * Math.PI) * Math.exp(-t * 3.8);
      const noise = Math.random() * 2 - 1;
      const air = Math.sin(2 * Math.PI * (135 + t * 390) * t);
      const subTail = Math.sin(2 * Math.PI * 64 * t) * Math.exp(-t * 10) * 0.3;
      return ((noise * 0.4 + air * 0.22) * env + subTail) * 0.65;
    });
    this.buffers.set('whipWhoosh', whipWhooshBuf);
    this.buffers.set('whoosh', whipWhooshBuf);

    // 4. pop: Crisp glossy bubble pop
    const popBuf = makeBuf(0.095, (t) => {
      const freq = 620 * Math.exp(-t * 30) + 190;
      const env = Math.exp(-t * 42);
      return Math.sin(2 * Math.PI * freq * t) * env * 0.5;
    });
    this.buffers.set('pop', popBuf);

    // 5. popCascade: 3 fast rising bubble pops (36 faces / billes entonnoir / notifications)
    const popCascadeBuf = makeBuf(0.24, (t) => {
      const hit = (offset: number, baseF: number) => {
        const dt = t - offset;
        if (dt < 0) return 0;
        const f = baseF * Math.exp(-dt * 34) + baseF * 0.32;
        return Math.sin(2 * Math.PI * f * dt) * Math.exp(-dt * 44);
      };
      return (hit(0, 520) + hit(0.06, 680) + hit(0.12, 860)) * 0.42;
    });
    this.buffers.set('popCascade', popCascadeBuf);

    // 6. stamp: Heavy cinematic desk stamp + sub punch
    const stampBuf = makeBuf(0.26, (t) => {
      const thud = Math.sin(2 * Math.PI * (160 * Math.exp(-t * 16) + 46) * t) * Math.exp(-t * 14);
      const snap = (Math.random() * 2 - 1) * Math.exp(-t * 60) * 0.4;
      const wood = Math.sin(2 * Math.PI * 340 * t) * Math.exp(-t * 32) * 0.22;
      return (thud * 0.72 + snap + wood) * 0.75;
    });
    this.buffers.set('stamp', stampBuf);

    // 7. paperSlide: Crisp paper/envelope/calendar leaf slide
    const paperSlideBuf = makeBuf(0.18, (t) => {
      const env = Math.sin((t / 0.18) * Math.PI) * Math.exp(-t * 7);
      const flutter = Math.sin(2 * Math.PI * 52 * t) * 0.25 + 0.75;
      const rustle = (Math.random() * 2 - 1) * flutter;
      return rustle * env * 0.48;
    });
    this.buffers.set('paperSlide', paperSlideBuf);

    // 8. uiClick & click alias: Tight mechanical macOS / iOS toggle click
    const uiClickBuf = makeBuf(0.05, (t) => {
      const env = Math.exp(-t * 115);
      const tone = Math.sin(2 * Math.PI * 1720 * t) * 0.65 + (Math.random() * 2 - 1) * 0.45;
      return tone * env * 0.42;
    });
    this.buffers.set('uiClick', uiClickBuf);
    this.buffers.set('click', uiClickBuf);

    // 9. typingTick & typing alias: Crisp keycap / typewriter tap
    const typingBuf = makeBuf(0.038, (t) => {
      const env = Math.exp(-t * 145);
      return (Math.sin(2 * Math.PI * 2350 * t) * 0.45 + (Math.random() * 2 - 1) * 0.55) * env * 0.34;
    });
    this.buffers.set('typingTick', typingBuf);
    this.buffers.set('typing', typingBuf);

    // 10. cashDing & ding alias: Bright dual harmonic register / money / success chime
    const cashDingBuf = makeBuf(0.38, (t) => {
      const env1 = Math.exp(-t * 11);
      const env2 = t > 0.055 ? Math.exp(-(t - 0.055) * 9.5) : 0;
      const c1 = Math.sin(2 * Math.PI * 1046.5 * t) * env1;
      const c2 =
        (Math.sin(2 * Math.PI * 1567.98 * t) + Math.sin(2 * Math.PI * 2093.0 * t) * 0.45) *
        env2;
      return (c1 * 0.55 + c2 * 0.65) * 0.36;
    });
    this.buffers.set('cashDing', cashDingBuf);
    this.buffers.set('ding', cashDingBuf);

    // 11. scanSweep: High-tech magnifying glass / Gemini AI / radar sweep
    const scanSweepBuf = makeBuf(0.28, (t) => {
      const env = Math.sin((t / 0.28) * Math.PI) * Math.exp(-t * 3.5);
      const freq = 420 + 980 * (t / 0.28);
      const tone = Math.sin(2 * Math.PI * freq * t) + Math.sin(2 * Math.PI * freq * 1.5 * t) * 0.3;
      return tone * env * 0.28;
    });
    this.buffers.set('scanSweep', scanSweepBuf);

    // 12. rejectBuzz: Mechanical shredder crunch / 48h flop buzzer
    const rejectBuzzBuf = makeBuf(0.28, (t) => {
      const env = Math.exp(-t * 7.5);
      const sq = Math.sign(Math.sin(2 * Math.PI * 112 * t)) * 0.35;
      const grind = (Math.random() * 2 - 1) * (0.5 + 0.5 * Math.sin(2 * Math.PI * 38 * t)) * 0.5;
      return (sq + grind) * env * 0.46;
    });
    this.buffers.set('rejectBuzz', rejectBuzzBuf);

    // 13. shatter & shutter: Glass shatter / double camera shutter
    const shatterBuf = makeBuf(0.32, (t) => {
      const env = Math.exp(-t * 11);
      const sparkle =
        Math.sin(2 * Math.PI * 3400 * t) * 0.25 +
        Math.sin(2 * Math.PI * 4900 * t) * 0.2 +
        (Math.random() * 2 - 1) * 0.55;
      return sparkle * env * 0.48;
    });
    this.buffers.set('shatter', shatterBuf);

    const shutterBuf = makeBuf(0.14, (t) => {
      const c1 = t < 0.04 ? (Math.random() * 2 - 1) * Math.exp(-t * 95) : 0;
      const c2 = t > 0.055 ? (Math.random() * 2 - 1) * Math.exp(-(t - 0.055) * 85) : 0;
      return (c1 + c2) * 0.55;
    });
    this.buffers.set('shutter', shutterBuf);
  }

  play(type: SfxType): void {
    const ctx = this.ensureContext();
    const buf = this.buffers.get(type);
    if (!buf || !this.masterGain) return;
    const src = ctx.createBufferSource();
    src.buffer = buf;
    src.connect(this.masterGain);
    src.start();
  }
}
