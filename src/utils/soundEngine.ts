type SfxKind =
  | 'unlock'
  | 'click'
  | 'blow'
  | 'wish'
  | 'confetti'
  | 'bonk'
  | 'miss'
  | 'grab'
  | 'win'
  | 'ping'
  | 'error'
  | 'pinata-hit'
  | 'pinata-break'
  | 'punch';

const SESSION_KEY_BGM_MUTED = 'aryan20_bgm_muted';
const SESSION_KEY_SFX_MUTED = 'aryan20_sfx_muted';

type BgmScene = 'main' | 'arcade' | 'memories';

const MAIN_BGM_START_SECONDS = 110; // 1:50
const ARCADE_BGM_START_SECONDS = 10;
const BGM_VOLUME: Record<BgmScene, number> = {
  main: 0.42,
  arcade: 0.52,
  memories: 0.55,
};
/** Arcade music stays on during a game, but steps back so the SFX are clear. */
const ARCADE_GAME_DUCK = 0.4;
const BGM_CROSSFADE_MS = 1400;
const BGM_DUCK_MS = 350;

class SoundEngine {
  private ctx: AudioContext | null = null;
  private bgmAudio: HTMLAudioElement | null = null;
  private memoriesAudio: HTMLAudioElement | null = null;
  private arcadeAudio: HTMLAudioElement | null = null;
  private punchAudio: HTMLAudioElement | null = null;
  private mainBgmSrc: string | null = null;
  private memoriesBgmSrc: string | null = null;
  private arcadeBgmSrc: string | null = null;
  private bgmScene: BgmScene = 'main';
  private bgmSuspended = false;
  private bgmPausedByGame = false;
  private bgmAvailable = true;
  private bgmPlaying = false;
  private fadeRaf = 0;
  private fadeGeneration = 0;
  private duckRaf = 0;
  private duckGeneration = 0;
  private bgmMuted = false;
  private sfxMuted = false;
  private lastSfxTime: Record<string, number> = {};
  private listeners = new Set<() => void>();

  constructor() {
    if (typeof window !== 'undefined') {
      try {
        this.bgmMuted = sessionStorage.getItem(SESSION_KEY_BGM_MUTED) === 'true';
        this.sfxMuted = sessionStorage.getItem(SESSION_KEY_SFX_MUTED) === 'true';
      } catch {
        // Ignore storage restrictions
      }
    }
  }

  subscribe(listener: () => void): () => void {
    this.listeners.add(listener);
    return () => {
      this.listeners.delete(listener);
    };
  }

  private notify() {
    for (const fn of this.listeners) fn();
  }

  getState() {
    return {
      bgmPlaying: this.bgmPlaying,
      bgmMuted: this.bgmMuted,
      sfxMuted: this.sfxMuted,
      bgmAvailable: this.bgmAvailable,
    };
  }

  private get activeBgm(): HTMLAudioElement | null {
    if (this.bgmScene === 'memories') return this.memoriesAudio ?? this.bgmAudio;
    if (this.bgmScene === 'arcade') return this.arcadeAudio ?? this.bgmAudio;
    return this.bgmAudio;
  }

  private get bgmElements(): HTMLAudioElement[] {
    return [this.bgmAudio, this.memoriesAudio, this.arcadeAudio].filter(
      (audio): audio is HTMLAudioElement => Boolean(audio)
    );
  }

  private get targetBgmVolume(): number {
    return BGM_VOLUME[this.bgmScene];
  }

  private createBgmElement(src: string, volume: number): HTMLAudioElement {
    const audio = new Audio();
    audio.src = src;
    audio.loop = true;
    audio.preload = 'auto';
    audio.volume = volume;
    audio.muted = this.bgmMuted;

    audio.addEventListener('error', () => {
      // A missing track must never break the experience or mute the other one.
      if (this.activeBgm !== audio) return;
      this.bgmAvailable = false;
      this.bgmPlaying = false;
      this.notify();
    });

    audio.addEventListener('play', () => {
      if (this.activeBgm !== audio) return;
      this.bgmPlaying = true;
      this.notify();
    });

    audio.addEventListener('pause', () => {
      if (this.activeBgm !== audio) return;
      this.bgmPlaying = false;
      this.notify();
    });

    return audio;
  }

  private stopCrossfade() {
    if (this.fadeRaf) window.cancelAnimationFrame(this.fadeRaf);
    this.fadeRaf = 0;
    this.fadeGeneration += 1;
  }

  private stopDuckRamp() {
    if (this.duckRaf) window.cancelAnimationFrame(this.duckRaf);
    this.duckRaf = 0;
    this.duckGeneration += 1;
  }

  /** Used when play/pause interrupts a transition, so only one track remains. */
  private settleBgmTransition() {
    this.stopCrossfade();
    this.stopDuckRamp();
    const active = this.activeBgm;
    for (const audio of this.bgmElements) {
      if (audio === active) continue;
      if (!audio.paused) audio.pause();
      audio.volume = 0;
    }
  }

  /** Briefly eases a track's volume, used for the in-game arcade duck. */
  private rampBgmVolume(audio: HTMLAudioElement, target: number, durationMs: number) {
    this.stopDuckRamp();
    const generation = this.duckGeneration;
    const start = audio.volume;
    if (Math.abs(start - target) < 0.001) {
      audio.volume = target;
      return;
    }

    const startedAt = performance.now();
    const tick = (now: number) => {
      if (generation !== this.duckGeneration) return;
      const t = Math.min(1, (now - startedAt) / durationMs);
      const eased = t * t * (3 - 2 * t);
      audio.volume = start + (target - start) * eased;
      if (t < 1) {
        this.duckRaf = window.requestAnimationFrame(tick);
        return;
      }
      audio.volume = target;
      this.duckRaf = 0;
    };
    this.duckRaf = window.requestAnimationFrame(tick);
  }

  /**
   * Smoothly hands over from one track to the other. The outgoing track keeps
   * playing until it reaches silence, so the listener never hears a hard cut.
   */
  private crossfadeBgm(from: HTMLAudioElement, to: HTMLAudioElement, shouldPlay: boolean) {
    this.stopCrossfade();
    this.stopDuckRamp();
    const generation = this.fadeGeneration;
    const fromWasPlaying = !from.paused;
    const fromVolume = from.volume;

    if (!fromWasPlaying) {
      from.volume = 0;
      to.volume = this.targetBgmVolume;
      if (shouldPlay) void to.play().catch(() => {});
      return;
    }

    // A fresh track starts from silence so it fades in instead of jumping in.
    const toStartVolume = to.paused ? 0 : to.volume;
    const toTargetVolume = this.targetBgmVolume;
    to.volume = toStartVolume;
    if (shouldPlay) void to.play().catch(() => {});

    const startedAt = performance.now();
    const tick = (now: number) => {
      if (generation !== this.fadeGeneration) return;
      const t = Math.min(1, (now - startedAt) / BGM_CROSSFADE_MS);
      const eased = t * t * (3 - 2 * t);
      from.volume = Math.max(0, fromVolume * (1 - eased));
      to.volume = toStartVolume + (toTargetVolume - toStartVolume) * eased;

      if (t < 1) {
        this.fadeRaf = window.requestAnimationFrame(tick);
        return;
      }

      from.pause();
      from.volume = 0; // ready to fade back in on the next switch
      this.fadeRaf = 0;
    };
    this.fadeRaf = window.requestAnimationFrame(tick);
  }

  initBgm(src: string) {
    if (typeof window === 'undefined' || this.bgmAudio) return;
    this.mainBgmSrc = src;
    const audio = this.createBgmElement(src, BGM_VOLUME.main);
    audio.addEventListener('loadedmetadata', () => this.applyBgmStartIfNeeded());
    audio.addEventListener('timeupdate', () => this.loopMainFromStart());
    this.bgmAudio = audio;
  }

  private applyBgmStartIfNeeded() {
    const audio = this.bgmAudio;
    if (!audio || this.bgmScene !== 'main') return;
    if (!Number.isFinite(audio.duration) || audio.currentTime >= MAIN_BGM_START_SECONDS) return;
    try {
      audio.currentTime = Math.min(MAIN_BGM_START_SECONDS, Math.max(0, audio.duration - 0.1));
    } catch {
      // Seeking before metadata is ready is harmless; loadedmetadata will retry.
    }
  }

  private loopMainFromStart() {
    const audio = this.bgmAudio;
    if (!audio || this.bgmScene !== 'main' || !audio.loop) return;
    if (!Number.isFinite(audio.duration) || audio.duration <= MAIN_BGM_START_SECONDS) return;
    if (audio.currentTime >= audio.duration - 0.35) {
      try {
        audio.currentTime = MAIN_BGM_START_SECONDS;
      } catch {
        // Ignore seek failures on partially loaded media.
      }
    }
  }

  setMemoriesBgm(src: string) {
    if (this.memoriesAudio) return;
    this.memoriesBgmSrc = src;
    this.memoriesAudio = this.createBgmElement(src, BGM_VOLUME.memories);
  }

  private applyArcadeStartIfNeeded() {
    const audio = this.arcadeAudio;
    if (!audio) return;
    if (!Number.isFinite(audio.duration) || audio.currentTime >= ARCADE_BGM_START_SECONDS) return;
    try {
      audio.currentTime = Math.min(ARCADE_BGM_START_SECONDS, Math.max(0, audio.duration - 0.1));
    } catch {
      // Seeking before metadata is ready is harmless; loadedmetadata will retry.
    }
  }

  private loopArcadeFromStart() {
    const audio = this.arcadeAudio;
    if (!audio || !audio.loop) return;
    if (!Number.isFinite(audio.duration) || audio.duration <= ARCADE_BGM_START_SECONDS) return;
    if (audio.currentTime >= audio.duration - 0.35) {
      try {
        audio.currentTime = ARCADE_BGM_START_SECONDS;
      } catch {
        // Ignore seek failures on partially loaded media.
      }
    }
  }

  setArcadeBgm(src: string) {
    if (this.arcadeAudio) return;
    this.arcadeBgmSrc = src;
    const audio = this.createBgmElement(src, BGM_VOLUME.arcade);
    audio.addEventListener('loadedmetadata', () => this.applyArcadeStartIfNeeded());
    audio.addEventListener('timeupdate', () => this.loopArcadeFromStart());
    this.arcadeAudio = audio;
  }

  /** Crossfades the soundtrack between the story and the arcade chapter. */
  setBgmScene(scene: BgmScene) {
    if (this.bgmScene === scene) return;

    const wasPlaying = Boolean(this.activeBgm && !this.activeBgm.paused);
    const outgoing = this.activeBgm;
    this.bgmScene = scene;

    const incoming = this.activeBgm;
    if (!incoming || !outgoing || outgoing === incoming) return;

    if (scene === 'main' && !this.bgmSuspended) this.applyBgmStartIfNeeded();
    if (scene === 'arcade' && !this.bgmSuspended) this.applyArcadeStartIfNeeded();

    const shouldPlay = wasPlaying && !(this.bgmSuspended && scene !== 'arcade');
    this.crossfadeBgm(outgoing, incoming, shouldPlay);
    if (!shouldPlay && incoming.volume !== this.targetBgmVolume) {
      incoming.volume = this.targetBgmVolume;
    }
  }

  /**
   * Story tracks pause while a game is open. The arcade banger keeps playing
   * and only dips in volume so game sound effects stay audible.
   */
  setBgmSuspended(suspended: boolean) {
    if (!this.bgmAudio || this.bgmSuspended === suspended) return;
    this.settleBgmTransition();
    this.bgmSuspended = suspended;

    const active = this.activeBgm;
    if (this.bgmScene === 'arcade' && active) {
      const duckedVolume = this.targetBgmVolume * ARCADE_GAME_DUCK;
      this.rampBgmVolume(active, suspended ? duckedVolume : this.targetBgmVolume, BGM_DUCK_MS);
      return;
    }

    if (suspended) {
      this.bgmPausedByGame = Boolean(active && !active.paused);
      for (const audio of this.bgmElements) {
        if (!audio.paused) audio.pause();
      }
      if (active) active.volume = this.targetBgmVolume;
      return;
    }

    if (this.bgmPausedByGame && active) {
      this.bgmPausedByGame = false;
      void active.play().catch(() => {
        // Autoplay may be blocked; stay quiet.
      });
    }
  }

  async toggleBgmPlay(): Promise<void> {
    if (!this.bgmAudio || !this.bgmAvailable || this.bgmSuspended) return;
    this.settleBgmTransition();
    const active = this.activeBgm;
    if (!active) return;
    active.volume = this.targetBgmVolume;
    for (const audio of this.bgmElements) {
      if (audio !== active && !audio.paused) audio.pause();
    }

    if (this.bgmPlaying) {
      active.pause();
    } else {
      try {
        await active.play();
      } catch {
        // Browser autoplay blocked or file unavailable; fail silently
        this.bgmPlaying = false;
        this.notify();
      }
    }
  }

  async tryStartBgmOnUserGesture(): Promise<void> {
    const active = this.activeBgm;
    if (!active || !this.bgmAvailable || this.bgmSuspended || this.bgmMuted || this.bgmPlaying) return;
    this.settleBgmTransition();
    active.volume = this.targetBgmVolume;
    try {
      await active.play();
    } catch {
      // Missing file or autoplay policy; remain paused quietly
    }
  }

  toggleBgmMute() {
    this.bgmMuted = !this.bgmMuted;
    for (const audio of this.bgmElements) {
      audio.muted = this.bgmMuted;
    }
    try {
      sessionStorage.setItem(SESSION_KEY_BGM_MUTED, String(this.bgmMuted));
    } catch {
      // Ignore
    }
    this.notify();
  }

  toggleSfxMute() {
    this.sfxMuted = !this.sfxMuted;
    try {
      sessionStorage.setItem(SESSION_KEY_SFX_MUTED, String(this.sfxMuted));
    } catch {
      // Ignore
    }
    this.notify();
  }

  private getAudioContext(): AudioContext | null {
    if (typeof window === 'undefined') return null;
    const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return null;
    if (!this.ctx) {
      this.ctx = new AudioCtx();
    }
    if (this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  playSfx(kind: SfxKind) {
    if (this.sfxMuted) return;
    if (kind === 'punch') {
      if (typeof Audio === 'undefined') return;
      if (!this.punchAudio) {
        this.punchAudio = new Audio(new URL('../games/kittens/punch-gaming-sound-effect-hd_RzlG1GE.mp3', import.meta.url).href);
        this.punchAudio.preload = 'auto';
        this.punchAudio.volume = 0.55;
      }
      const audio = this.punchAudio.cloneNode() as HTMLAudioElement;
      audio.muted = this.sfxMuted;
      void audio.play().catch(() => {});
      return;
    }

    const nowMs = performance.now();
    const minCooldown = kind === 'pinata-hit' || kind === 'bonk' ? 55 : 90;
    if (this.lastSfxTime[kind] && nowMs - this.lastSfxTime[kind] < minCooldown) {
      return; // Prevent overlapping rapid bursts
    }
    this.lastSfxTime[kind] = nowMs;

    const ctx = this.getAudioContext();
    if (!ctx) return;

    const t = ctx.currentTime;

    switch (kind) {
      case 'click':
        this.tone(ctx, 540, 620, 0.045, 'sine', 0.05, t);
        break;
      case 'unlock':
        this.tone(ctx, 440, 440, 0.12, 'triangle', 0.09, t);
        this.tone(ctx, 554.37, 554.37, 0.14, 'triangle', 0.09, t + 0.09);
        this.tone(ctx, 659.25, 659.25, 0.22, 'triangle', 0.1, t + 0.18);
        break;
      case 'blow':
        this.noiseBurst(ctx, 0.32, 0.08, t);
        break;
      case 'wish':
        this.tone(ctx, 523.25, 523.25, 0.18, 'sine', 0.08, t);
        this.tone(ctx, 659.25, 659.25, 0.18, 'sine', 0.08, t + 0.08);
        this.tone(ctx, 783.99, 783.99, 0.25, 'sine', 0.09, t + 0.16);
        this.tone(ctx, 1046.5, 1046.5, 0.38, 'sine', 0.08, t + 0.24);
        break;
      case 'confetti':
        this.tone(ctx, 392, 784, 0.16, 'triangle', 0.1, t);
        this.tone(ctx, 587.33, 1174.66, 0.22, 'sine', 0.08, t + 0.08);
        break;
      case 'bonk':
        this.tone(ctx, 290, 520, 0.09, 'triangle', 0.12, t);
        break;
      case 'miss':
        this.tone(ctx, 220, 140, 0.12, 'sine', 0.07, t);
        break;
      case 'grab':
        this.tone(ctx, 320, 420, 0.1, 'triangle', 0.07, t);
        break;
      case 'win':
        this.tone(ctx, 523.25, 523.25, 0.12, 'triangle', 0.1, t);
        this.tone(ctx, 659.25, 659.25, 0.12, 'triangle', 0.1, t + 0.1);
        this.tone(ctx, 783.99, 783.99, 0.24, 'triangle', 0.11, t + 0.2);
        break;
      case 'ping':
        this.tone(ctx, 880, 920, 0.11, 'sine', 0.09, t);
        break;
      case 'error':
        this.tone(ctx, 190, 145, 0.18, 'sawtooth', 0.06, t);
        break;
      case 'pinata-hit':
        this.tone(ctx, 360, 220, 0.075, 'triangle', 0.11, t);
        break;
      case 'pinata-break':
        this.noiseBurst(ctx, 0.22, 0.12, t);
        this.tone(ctx, 523.25, 1046.5, 0.28, 'triangle', 0.11, t + 0.05);
        break;
    }
  }

  private tone(
    ctx: AudioContext,
    startFreq: number,
    endFreq: number,
    duration: number,
    type: OscillatorType,
    volume: number,
    startTime: number
  ) {
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(startFreq, startTime);
    if (endFreq !== startFreq) {
      osc.frequency.exponentialRampToValueAtTime(Math.max(40, endFreq), startTime + duration);
    }
    gain.gain.setValueAtTime(0.0001, startTime);
    gain.gain.linearRampToValueAtTime(volume, startTime + 0.012);
    gain.gain.exponentialRampToValueAtTime(0.0001, startTime + duration);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(startTime);
    osc.stop(startTime + duration + 0.02);
  }

  private noiseBurst(ctx: AudioContext, duration: number, volume: number, startTime: number) {
    const sampleRate = ctx.sampleRate;
    const length = Math.floor(sampleRate * duration);
    const buffer = ctx.createBuffer(1, length, sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < length; i++) {
      data[i] = (Math.random() * 2 - 1) * Math.exp(-i / (length * 0.4));
    }
    const source = ctx.createBufferSource();
    source.buffer = buffer;

    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(900, startTime);

    const gain = ctx.createGain();
    gain.gain.setValueAtTime(volume, startTime);
    gain.gain.exponentialRampToValueAtTime(0.001, startTime + duration);

    source.connect(filter);
    filter.connect(gain);
    gain.connect(ctx.destination);
    source.start(startTime);
  }
}

export const soundEngine = new SoundEngine();
