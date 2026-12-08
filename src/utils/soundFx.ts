export type MusicTrackId =
  | 'none'
  | 'home'
  | 'materi'
  | 'quiz'
  | 'game-menu'
  | 'game-level-1'
  | 'game-level-2'
  | 'game-level-3'
  | 'game-level-4'
  | 'game-level-5';

type BeatHit = 'K' | 'H' | 'S' | null;

interface TrackDefinition {
  stepMs: number;
  leadWave: OscillatorType;
  leadFilterHz: number;
  leadGain: number;
  bassWave: OscillatorType;
  bassGain: number;
  padGain: number;
  staccatoRatio: number;
  leadNotes: (number | null)[];
  bassNotes: (number | null)[];
  padChords: number[][]; // 4 chords, triggered on steps 0, 4, 8, 12
  beats: BeatHit[];
}

export const TRACKS: Record<Exclude<MusicTrackId, 'none'>, TrackDefinition> = {
  home: {
    // Cheerful futuristic Edutech synth-pop (C - Am - F - G)
    stepMs: 240,
    leadWave: 'triangle',
    leadFilterHz: 2600,
    leadGain: 0.14,
    bassWave: 'triangle',
    bassGain: 0.14,
    padGain: 0.055,
    staccatoRatio: 0.78,
    leadNotes: [
      523.25, 659.25, 783.99, 659.25,
      440.0, 523.25, 659.25, 523.25,
      349.23, 440.0, 523.25, 659.25,
      392.0, 493.88, 587.33, 493.88,
    ],
    bassNotes: [
      130.81, null, 130.81, 196.0,
      110.0, null, 110.0, 164.81,
      87.31, null, 87.31, 130.81,
      98.0, null, 98.0, 146.83,
    ],
    padChords: [
      [261.63, 329.63, 392.0],
      [220.0, 261.63, 329.63],
      [174.61, 220.0, 261.63],
      [196.0, 246.94, 293.66],
    ],
    beats: ['K', null, 'H', null, 'K', null, 'H', 'H', 'K', null, 'H', null, 'K', null, 'S', 'H'],
  },
  materi: {
    // Calm focused study ambient chimes (Fmaj7 - Dm7 - Bbmaj7 - Csus4)
    stepMs: 360,
    leadWave: 'sine',
    leadFilterHz: 1800,
    leadGain: 0.11,
    bassWave: 'sine',
    bassGain: 0.11,
    padGain: 0.06,
    staccatoRatio: 0.88,
    leadNotes: [
      523.25, null, 659.25, 587.33,
      440.0, null, 523.25, 440.0,
      349.23, 440.0, 523.25, null,
      392.0, 440.0, 523.25, null,
    ],
    bassNotes: [
      174.61, null, null, 130.81,
      146.83, null, null, 110.0,
      116.54, null, null, 174.61,
      130.81, null, 196.0, null,
    ],
    padChords: [
      [174.61, 220.0, 261.63, 329.63],
      [146.83, 174.61, 220.0, 261.63],
      [116.54, 174.61, 220.0, 293.66],
      [130.81, 174.61, 196.0, 261.63],
    ],
    beats: [null, null, 'H', null, null, null, 'H', null, null, null, 'H', null, null, null, 'H', null],
  },
  quiz: {
    // Curious bouncing game-show focus pulse (Dm - Bb - C - Am)
    stepMs: 215,
    leadWave: 'triangle',
    leadFilterHz: 2400,
    leadGain: 0.135,
    bassWave: 'triangle',
    bassGain: 0.135,
    padGain: 0.05,
    staccatoRatio: 0.72,
    leadNotes: [
      293.66, 349.23, 440.0, 587.33,
      233.08, 293.66, 349.23, 466.16,
      261.63, 329.63, 392.0, 523.25,
      220.0, 261.63, 329.63, 440.0,
    ],
    bassNotes: [
      146.83, null, 146.83, 220.0,
      116.54, null, 116.54, 174.61,
      130.81, null, 130.81, 196.0,
      110.0, null, 110.0, 164.81,
    ],
    padChords: [
      [293.66, 349.23, 440.0],
      [233.08, 293.66, 349.23],
      [261.63, 329.63, 392.0],
      [220.0, 261.63, 329.63],
    ],
    beats: ['K', 'H', 'H', null, 'K', 'H', 'S', 'H', 'K', 'H', 'H', null, 'K', 'H', 'S', 'H'],
  },
  'game-menu': {
    // Heroic sci-fi hangar synthwave (Am - F - G - Em)
    stepMs: 210,
    leadWave: 'sawtooth',
    leadFilterHz: 2100,
    leadGain: 0.125,
    bassWave: 'sawtooth',
    bassGain: 0.12,
    padGain: 0.065,
    staccatoRatio: 0.78,
    leadNotes: [
      440.0, 523.25, 659.25, 523.25,
      349.23, 440.0, 523.25, 659.25,
      392.0, 493.88, 587.33, 493.88,
      329.63, 392.0, 493.88, 659.25,
    ],
    bassNotes: [
      110.0, 110.0, 164.81, 110.0,
      87.31, 87.31, 130.81, 87.31,
      98.0, 98.0, 146.83, 98.0,
      82.41, 82.41, 123.47, 82.41,
    ],
    padChords: [
      [220.0, 261.63, 329.63],
      [174.61, 220.0, 261.63],
      [196.0, 246.94, 293.66],
      [164.81, 196.0, 246.94],
    ],
    beats: ['K', null, 'H', 'H', 'S', null, 'H', null, 'K', null, 'H', 'H', 'S', null, 'H', 'K'],
  },
  'game-level-1': {
    // Earth Orbit: energetic upbeat arcade space adventure
    stepMs: 175,
    leadWave: 'triangle',
    leadFilterHz: 3200,
    leadGain: 0.16,
    bassWave: 'triangle',
    bassGain: 0.16,
    padGain: 0.055,
    staccatoRatio: 0.76,
    leadNotes: [
      220.0, 261.63, 329.63, 440.0,
      392.0, 329.63, 293.66, 329.63,
      349.23, 440.0, 523.25, 440.0,
      392.0, 493.88, 587.33, 659.25,
    ],
    bassNotes: [
      110.0, 110.0, 164.81, 110.0,
      110.0, 110.0, 130.81, 146.83,
      87.31, 87.31, 130.81, 87.31,
      98.0, 98.0, 146.83, 98.0,
    ],
    padChords: [
      [220.0, 261.63, 329.63],
      [196.0, 261.63, 329.63],
      [174.61, 220.0, 261.63],
      [196.0, 246.94, 293.66],
    ],
    beats: ['K', 'H', 'S', 'H', 'K', 'H', 'S', 'H', 'K', 'H', 'S', 'H', 'K', 'K', 'S', 'H'],
  },
  'game-level-2': {
    // Asteroid Belt: faster urgent arcade pulse
    stepMs: 155,
    leadWave: 'square',
    leadFilterHz: 2300,
    leadGain: 0.115,
    bassWave: 'triangle',
    bassGain: 0.17,
    padGain: 0.05,
    staccatoRatio: 0.7,
    leadNotes: [
      293.66, 349.23, 440.0, 392.0,
      349.23, 329.63, 293.66, 523.25,
      440.0, 392.0, 349.23, 440.0,
      587.33, 523.25, 440.0, 392.0,
    ],
    bassNotes: [
      146.83, 146.83, 220.0, 146.83,
      130.81, 130.81, 196.0, 130.81,
      116.54, 116.54, 174.61, 116.54,
      130.81, 130.81, 196.0, 146.83,
    ],
    padChords: [
      [293.66, 349.23, 440.0],
      [261.63, 329.63, 392.0],
      [233.08, 293.66, 349.23],
      [261.63, 329.63, 440.0],
    ],
    beats: ['K', 'H', 'S', 'H', 'K', 'K', 'S', 'H', 'K', 'H', 'S', 'H', 'K', 'S', 'S', 'H'],
  },
  'game-level-3': {
    // Nebula Galaxy: mysterious futuristic cosmic synthwave
    stepMs: 185,
    leadWave: 'sawtooth',
    leadFilterHz: 2500,
    leadGain: 0.13,
    bassWave: 'sawtooth',
    bassGain: 0.125,
    padGain: 0.068,
    staccatoRatio: 0.82,
    leadNotes: [
      329.63, 392.0, 493.88, 622.25,
      587.33, 493.88, 440.0, 369.99,
      329.63, 440.0, 493.88, 659.25,
      587.33, 493.88, 392.0, 369.99,
    ],
    bassNotes: [
      164.81, null, 164.81, 246.94,
      146.83, null, 146.83, 220.0,
      130.81, null, 130.81, 196.0,
      123.47, null, 146.83, 185.0,
    ],
    padChords: [
      [329.63, 392.0, 493.88],
      [293.66, 369.99, 440.0],
      [261.63, 329.63, 392.0],
      [246.94, 311.13, 369.99],
    ],
    beats: ['K', 'H', 'H', 'S', 'K', 'H', 'S', 'H', 'K', 'H', 'H', 'S', 'K', 'H', 'S', 'H'],
  },
  'game-level-4': {
    // Dark Space Station: intense tense mechanical cyber battle
    stepMs: 145,
    leadWave: 'sawtooth',
    leadFilterHz: 2700,
    leadGain: 0.13,
    bassWave: 'square',
    bassGain: 0.13,
    padGain: 0.055,
    staccatoRatio: 0.66,
    leadNotes: [
      261.63, 311.13, 392.0, 369.99,
      311.13, 261.63, 246.94, 311.13,
      392.0, 466.16, 523.25, 466.16,
      392.0, 369.99, 311.13, 246.94,
    ],
    bassNotes: [
      130.81, 130.81, 196.0, 155.56,
      130.81, 130.81, 123.47, 155.56,
      103.83, 103.83, 155.56, 103.83,
      116.54, 116.54, 174.61, 123.47,
    ],
    padChords: [
      [261.63, 311.13, 392.0],
      [246.94, 311.13, 369.99],
      [207.65, 261.63, 311.13],
      [233.08, 293.66, 349.23],
    ],
    beats: ['K', 'H', 'S', 'K', 'K', 'H', 'S', 'H', 'K', 'H', 'S', 'K', 'K', 'S', 'S', 'H'],
  },
  'game-level-5': {
    // Alien Homeworld: epic dramatic final battle / boss theme
    stepMs: 135,
    leadWave: 'sawtooth',
    leadFilterHz: 3000,
    leadGain: 0.145,
    bassWave: 'sawtooth',
    bassGain: 0.15,
    padGain: 0.065,
    staccatoRatio: 0.72,
    leadNotes: [
      196.0, 233.08, 293.66, 392.0,
      466.16, 392.0, 311.13, 293.66,
      392.0, 466.16, 587.33, 523.25,
      466.16, 392.0, 349.23, 293.66,
    ],
    bassNotes: [
      98.0, 98.0, 146.83, 98.0,
      116.54, 116.54, 174.61, 116.54,
      130.81, 130.81, 196.0, 130.81,
      146.83, 146.83, 174.61, 130.81,
    ],
    padChords: [
      [196.0, 233.08, 293.66],
      [233.08, 293.66, 349.23],
      [261.63, 311.13, 392.0],
      [293.66, 349.23, 440.0],
    ],
    beats: ['K', 'H', 'S', 'K', 'K', 'S', 'H', 'K', 'K', 'H', 'S', 'K', 'S', 'K', 'S', 'H'],
  },
};

let audioCtx: AudioContext | null = null;
let compressorNode: DynamicsCompressorNode | null = null;
let musicMasterGain: GainNode | null = null;
let sfxMasterGain: GainNode | null = null;
let noiseBuffer: AudioBuffer | null = null;

let unlockRegistered = false;
let currentSfxGain = 0.8;
let currentMusicGain = 0.65;
let globalMuted = false;

let activeTrack: MusicTrackId = 'none';
let musicIntervalId: number | null = null;
let musicPaused = false;
let musicShouldPlay = false;
let musicStep = 0;

function ensureAudioGraph(ctx: AudioContext): void {
  if (!compressorNode) {
    compressorNode = ctx.createDynamicsCompressor();
    compressorNode.threshold.setValueAtTime(-14, ctx.currentTime);
    compressorNode.knee.setValueAtTime(18, ctx.currentTime);
    compressorNode.ratio.setValueAtTime(4, ctx.currentTime);
    compressorNode.attack.setValueAtTime(0.004, ctx.currentTime);
    compressorNode.release.setValueAtTime(0.18, ctx.currentTime);
    compressorNode.connect(ctx.destination);
  }
  if (!musicMasterGain) {
    musicMasterGain = ctx.createGain();
    musicMasterGain.gain.setValueAtTime(globalMuted ? 0 : currentMusicGain, ctx.currentTime);
    musicMasterGain.connect(compressorNode);
  }
  if (!sfxMasterGain) {
    sfxMasterGain = ctx.createGain();
    sfxMasterGain.gain.setValueAtTime(globalMuted ? 0 : currentSfxGain, ctx.currentTime);
    sfxMasterGain.connect(compressorNode);
  }
  if (!noiseBuffer) {
    const length = Math.floor(ctx.sampleRate * 0.12);
    const buf = ctx.createBuffer(1, length, ctx.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < length; i++) {
      data[i] = Math.random() * 2 - 1;
    }
    noiseBuffer = buf;
  }
}

let duckResetTimerId: number | null = null;

function updateMasterGainNodes(): void {
  if (!audioCtx) return;
  const now = audioCtx.currentTime;
  if (musicMasterGain) {
    musicMasterGain.gain.setTargetAtTime(
      globalMuted ? 0 : currentMusicGain,
      now,
      0.02
    );
  }
  if (sfxMasterGain) {
    sfxMasterGain.gain.setTargetAtTime(
      globalMuted ? 0 : currentSfxGain,
      now,
      0.02
    );
  }
}

function duckBackgroundMusic(durationMs = 550): void {
  if (!audioCtx || !musicMasterGain || globalMuted || currentMusicGain <= 0.005) return;
  const now = audioCtx.currentTime;
  musicMasterGain.gain.cancelScheduledValues(now);
  musicMasterGain.gain.setTargetAtTime(currentMusicGain * 0.2, now, 0.015);
  if (typeof window !== 'undefined') {
    if (duckResetTimerId !== null) {
      window.clearTimeout(duckResetTimerId);
    }
    duckResetTimerId = window.setTimeout(() => {
      duckResetTimerId = null;
      if (!audioCtx || !musicMasterGain) return;
      musicMasterGain.gain.setTargetAtTime(
        globalMuted ? 0 : currentMusicGain,
        audioCtx.currentTime,
        0.08
      );
    }, durationMs);
  }
}

export function unlockAudioContext(): void {
  const ctx = getOrCreateAudioContext(true);
  if (!ctx) return;
  if (ctx.state === 'suspended') {
    ctx
      .resume()
      .then(() => {
        updateMasterGainNodes();
        if (musicShouldPlay && !musicPaused && activeTrack !== 'none') {
          if (musicIntervalId === null) {
            startTrackLoop(activeTrack);
          } else {
            triggerSingleMusicStep(activeTrack);
          }
        }
      })
      .catch(() => {});
  } else if (
    ctx.state === 'running' &&
    musicShouldPlay &&
    !musicPaused &&
    activeTrack !== 'none' &&
    musicIntervalId === null
  ) {
    startTrackLoop(activeTrack);
  }
}

function registerGestureUnlock(): void {
  if (typeof window === 'undefined' || unlockRegistered) return;
  unlockRegistered = true;
  const unlock = () => {
    unlockAudioContext();
  };
  window.addEventListener('pointerdown', unlock, { passive: true });
  window.addEventListener('keydown', unlock, { passive: true });
  window.addEventListener('touchstart', unlock, { passive: true });
}

function getOrCreateAudioContext(allowCreate = true): AudioContext | null {
  if (typeof window === 'undefined') return null;
  registerGestureUnlock();
  const Ctx =
    window.AudioContext ||
    (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
  if (!Ctx) return null;
  if (!audioCtx && allowCreate) {
    try {
      audioCtx = new Ctx();
      ensureAudioGraph(audioCtx);
    } catch {
      return null;
    }
  }
  if (audioCtx) {
    ensureAudioGraph(audioCtx);
  }
  return audioCtx;
}

export function setAudioLevels(
  sfxVolume: number,
  musicVolume: number,
  muteAll = globalMuted
): void {
  currentSfxGain = Math.max(0, Math.min(1, sfxVolume / 100));
  currentMusicGain = Math.max(0, Math.min(1, musicVolume / 100));
  globalMuted = Boolean(muteAll);
  updateMasterGainNodes();

  if (globalMuted || currentMusicGain <= 0.005) {
    clearMusicLoopOnly();
  } else if (musicShouldPlay && !musicPaused && activeTrack !== 'none' && musicIntervalId === null) {
    startTrackLoop(activeTrack);
  }
}

function playMusicVoice(
  ctx: AudioContext,
  freq: number,
  durationSec: number,
  wave: OscillatorType,
  peak: number,
  filterHz?: number,
  attackSec = 0.015
): void {
  if (!musicMasterGain || globalMuted || currentMusicGain <= 0.005) return;
  try {
    const start = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = wave;
    osc.frequency.setValueAtTime(freq, start);

    gain.gain.setValueAtTime(0.0001, start);
    gain.gain.linearRampToValueAtTime(peak, start + attackSec);
    gain.gain.exponentialRampToValueAtTime(0.0001, start + durationSec);

    if (filterHz) {
      const filter = ctx.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(filterHz, start);
      filter.Q.setValueAtTime(1.1, start);
      osc.connect(filter);
      filter.connect(gain);
    } else {
      osc.connect(gain);
    }

    gain.connect(musicMasterGain);
    osc.start(start);
    osc.stop(start + durationSec + 0.03);
  } catch {
    // Ignore synth errors in headless/restricted environments
  }
}

function playMusicBeat(ctx: AudioContext, hit: BeatHit): void {
  if (!hit || !musicMasterGain || globalMuted || currentMusicGain <= 0.005) return;
  try {
    const now = ctx.currentTime;
    if (hit === 'K') {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(125, now);
      osc.frequency.exponentialRampToValueAtTime(42, now + 0.09);
      gain.gain.setValueAtTime(0.22, now);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.11);
      osc.connect(gain);
      gain.connect(musicMasterGain);
      osc.start(now);
      osc.stop(now + 0.13);
    } else if ((hit === 'H' || hit === 'S') && noiseBuffer) {
      const src = ctx.createBufferSource();
      src.buffer = noiseBuffer;
      const filter = ctx.createBiquadFilter();
      filter.type = hit === 'H' ? 'highpass' : 'bandpass';
      filter.frequency.setValueAtTime(hit === 'H' ? 5800 : 1900, now);
      const gain = ctx.createGain();
      gain.gain.setValueAtTime(hit === 'H' ? 0.045 : 0.095, now);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + (hit === 'H' ? 0.04 : 0.09));
      src.connect(filter);
      filter.connect(gain);
      gain.connect(musicMasterGain);
      src.start(now);
      src.stop(now + 0.1);
    }
  } catch {
    // Ignore beat synth errors
  }
}

function scheduleTone(
  ctx: AudioContext,
  freq: number,
  durationSec: number,
  type: OscillatorType,
  gainPeak: number,
  delaySec: number,
  freqEnd?: number,
  filterHz?: number
): void {
  if (!sfxMasterGain || globalMuted || currentSfxGain <= 0.005) return;
  try {
    const start = ctx.currentTime + delaySec;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, start);
    if (freqEnd && freqEnd > 0) {
      osc.frequency.exponentialRampToValueAtTime(freqEnd, start + durationSec);
    }
    const peak = Math.max(0.001, gainPeak);
    gain.gain.setValueAtTime(0.0001, start);
    gain.gain.exponentialRampToValueAtTime(peak, start + 0.012);
    gain.gain.exponentialRampToValueAtTime(0.0001, start + durationSec);

    if (filterHz) {
      const filter = ctx.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(filterHz, start);
      filter.Q.setValueAtTime(1.0, start);
      osc.connect(filter);
      filter.connect(gain);
    } else {
      osc.connect(gain);
    }

    gain.connect(sfxMasterGain);
    osc.start(start);
    osc.stop(start + durationSec + 0.03);
  } catch {
    // Ignore audio errors in restricted environments
  }
}

function playTone(
  freq: number,
  durationSec: number,
  type: OscillatorType = 'sine',
  gainPeak = 0.08,
  delaySec = 0,
  freqEnd?: number,
  filterHz?: number
): void {
  if (globalMuted) return;
  const ctx = getOrCreateAudioContext(true);
  if (!ctx || !sfxMasterGain) return;
  if (currentSfxGain <= 0.005) return;

  if (ctx.state === 'suspended') {
    ctx
      .resume()
      .then(() => {
        scheduleTone(ctx, freq, durationSec, type, gainPeak, delaySec, freqEnd, filterHz);
      })
      .catch(() => {});
    return;
  }

  scheduleTone(ctx, freq, durationSec, type, gainPeak, delaySec, freqEnd, filterHz);
}

function clearMusicLoopOnly(): void {
  if (typeof window !== 'undefined' && musicIntervalId !== null) {
    window.clearInterval(musicIntervalId);
    musicIntervalId = null;
  }
}

function triggerSingleMusicStep(track: Exclude<MusicTrackId, 'none'>): void {
  if (globalMuted || !musicShouldPlay || musicPaused || currentMusicGain <= 0.005) return;
  const ctx = audioCtx;
  if (!ctx || ctx.state !== 'running') return;

  const def = TRACKS[track];
  const stepIdx = musicStep % 16;
  const stepSec = def.stepMs / 1000;

  // 1. Lead melody note
  const leadFreq = def.leadNotes[stepIdx];
  if (leadFreq) {
    playMusicVoice(
      ctx,
      leadFreq,
      stepSec * def.staccatoRatio,
      def.leadWave,
      def.leadGain,
      def.leadFilterHz,
      0.012
    );
  }

  // 2. Bassline note
  const bassFreq = def.bassNotes[stepIdx];
  if (bassFreq) {
    playMusicVoice(
      ctx,
      bassFreq,
      stepSec * 1.45,
      def.bassWave,
      def.bassGain,
      700,
      0.01
    );
  }

  // 3. Sustained warm harmony pad every 4 steps (1 chord per beat group)
  if (stepIdx % 4 === 0 && def.padChords.length > 0) {
    const chord = def.padChords[Math.floor(stepIdx / 4) % def.padChords.length];
    const padDur = stepSec * 3.85;
    for (const freq of chord) {
      playMusicVoice(ctx, freq, padDur, 'sine', def.padGain, 1300, 0.08);
    }
  }

  // 4. Percussion groove
  playMusicBeat(ctx, def.beats[stepIdx] ?? null);

  musicStep++;
}

function startTrackLoop(track: Exclude<MusicTrackId, 'none'>): void {
  if (typeof window === 'undefined') return;
  clearMusicLoopOnly();
  registerGestureUnlock();

  const def = TRACKS[track];
  // Attempt immediate step if AudioContext is already unlocked & running
  if (audioCtx && audioCtx.state === 'running') {
    triggerSingleMusicStep(track);
  }

  musicIntervalId = window.setInterval(() => {
    triggerSingleMusicStep(track);
  }, def.stepMs);
}

/**
 * Centralized single-track background music controller.
 * Ensures zero overlapping tracks across all pages and game levels.
 */
export function setBackgroundTrack(
  track: MusicTrackId,
  enabled: boolean,
  musicVolume: number,
  muteAll = globalMuted
): void {
  currentMusicGain = Math.max(0, Math.min(1, musicVolume / 100));
  globalMuted = Boolean(muteAll);
  updateMasterGainNodes();
  musicShouldPlay = enabled && !globalMuted && track !== 'none' && musicVolume > 0;

  if (track !== activeTrack) {
    activeTrack = track;
    musicStep = 0;
    musicPaused = false;
    clearMusicLoopOnly();
  }

  if (!musicShouldPlay || activeTrack === 'none') {
    clearMusicLoopOnly();
    return;
  }

  if (!musicPaused && musicIntervalId === null) {
    startTrackLoop(activeTrack);
  }
}

export function pauseBackgroundMusic(): void {
  musicPaused = true;
  clearMusicLoopOnly();
}

export function resumeBackgroundMusic(): void {
  musicPaused = false;
  if (musicShouldPlay && !globalMuted && activeTrack !== 'none' && musicIntervalId === null) {
    startTrackLoop(activeTrack);
  }
}

export function stopBackgroundMusic(): void {
  activeTrack = 'none';
  musicShouldPlay = false;
  musicPaused = false;
  musicStep = 0;
  clearMusicLoopOnly();
}

export function syncBackgroundMusic(enabled: boolean, musicVolume: number): void {
  setBackgroundTrack(enabled ? 'home' : 'none', enabled, musicVolume);
}

export function getLevelMusicTrack(level: number): MusicTrackId {
  const clamped = Math.max(1, Math.min(5, Math.round(level)));
  return `game-level-${clamped}` as MusicTrackId;
}

/* ---------------- GAME & APP SOUND EFFECTS ---------------- */

export function playClickFx(enabled: boolean): void {
  if (!enabled || globalMuted) return;
  playTone(540, 0.055, 'sine', 0.055);
}

export function playSuccessFx(enabled: boolean): void {
  if (!enabled || globalMuted) return;
  playTone(523.25, 0.12, 'triangle', 0.085, 0);
  playTone(659.25, 0.16, 'triangle', 0.085, 0.07);
}

export function playErrorFx(enabled: boolean): void {
  if (!enabled || globalMuted) return;
  playTone(210, 0.14, 'sawtooth', 0.06, 0);
  playTone(165, 0.18, 'sawtooth', 0.05, 0.09);
}

export function playVictoryFx(enabled: boolean): void {
  if (!enabled || globalMuted) return;
  playTone(523.25, 0.12, 'triangle', 0.09, 0);
  playTone(659.25, 0.12, 'triangle', 0.09, 0.09);
  playTone(783.99, 0.14, 'triangle', 0.09, 0.18);
  playTone(1046.5, 0.28, 'triangle', 0.1, 0.27);
}

export function playLaserFx(enabled: boolean): void {
  if (!enabled || globalMuted) return;
  playTone(960, 0.055, 'triangle', 0.035, 0, 320);
}

export function playEnemyAttackFx(enabled: boolean): void {
  if (!enabled || globalMuted) return;
  playTone(420, 0.065, 'sawtooth', 0.03, 0, 175);
}

export function playExplosionFx(enabled: boolean, isBig = false): void {
  if (!enabled || globalMuted) return;
  if (isBig) {
    playTone(160, 0.28, 'sawtooth', 0.085, 0, 42);
    playTone(110, 0.34, 'square', 0.055, 0.04, 34);
  } else {
    playTone(220, 0.13, 'sawtooth', 0.055, 0, 62);
  }
}

export function playBossExplosionFx(enabled: boolean): void {
  if (!enabled || globalMuted) return;
  playTone(180, 0.3, 'sawtooth', 0.1, 0, 40);
  playTone(130, 0.36, 'square', 0.08, 0.12, 32);
  playTone(240, 0.42, 'sawtooth', 0.09, 0.24, 38);
}

export function playCoinFx(enabled: boolean): void {
  if (!enabled || globalMuted) return;
  playTone(880, 0.07, 'sine', 0.065, 0);
  playTone(1318.5, 0.11, 'sine', 0.07, 0.05);
}

export function playPowerUpFx(enabled: boolean): void {
  if (!enabled || globalMuted) return;
  playTone(440, 0.08, 'triangle', 0.07, 0);
  playTone(660, 0.08, 'triangle', 0.07, 0.06);
  playTone(880, 0.14, 'triangle', 0.075, 0.12);
}

export function playHitHurtFx(enabled: boolean): void {
  if (!enabled || globalMuted) return;
  playTone(190, 0.18, 'sawtooth', 0.08, 0, 75);
}

export function playBossAlertFx(enabled: boolean): void {
  if (!enabled || globalMuted) return;
  playTone(300, 0.14, 'sawtooth', 0.07, 0, 180);
  playTone(300, 0.14, 'sawtooth', 0.07, 0.18, 180);
}

export function playLevelCompleteFx(enabled: boolean): void {
  if (!enabled || globalMuted) return;
  playTone(523.25, 0.1, 'triangle', 0.085, 0);
  playTone(659.25, 0.1, 'triangle', 0.085, 0.09);
  playTone(783.99, 0.14, 'triangle', 0.09, 0.18);
  playTone(1046.5, 0.22, 'sine', 0.095, 0.28);
}

export function playGameOverFx(enabled: boolean): void {
  if (!enabled || globalMuted) return;
  playTone(329.63, 0.18, 'sawtooth', 0.08, 0, 260);
  playTone(261.63, 0.2, 'sawtooth', 0.08, 0.16, 200);
  playTone(196.0, 0.32, 'sawtooth', 0.085, 0.34, 110);
}

export function playLevelTransitionFx(enabled: boolean): void {
  if (!enabled || globalMuted) return;
  playTone(280, 0.16, 'sine', 0.065, 0, 720);
  playTone(587.33, 0.14, 'triangle', 0.07, 0.12, 880);
}

/* ---------------- QUIZ SOUND EFFECTS ---------------- */

export function playQuizCorrectFx(enabled: boolean): void {
  if (!enabled || globalMuted) return;
  duckBackgroundMusic(580);
  // Bright ascending game-show chime (C5 -> E5 -> G5 -> C6) + bell harmonic shimmer
  playTone(523.25, 0.11, 'triangle', 0.22, 0);
  playTone(659.25, 0.11, 'triangle', 0.23, 0.075);
  playTone(783.99, 0.13, 'triangle', 0.24, 0.15);
  playTone(1046.5, 0.28, 'sine', 0.26, 0.225);
  playTone(1567.98, 0.24, 'sine', 0.11, 0.235);
}

export function playQuizWrongFx(enabled: boolean): void {
  if (!enabled || globalMuted) return;
  duckBackgroundMusic(620);
  // Classic two-step game-show wrong-answer buzzer (descending sawtooth + sub-tone)
  playTone(311.13, 0.15, 'sawtooth', 0.18, 0, 265, 1350);
  playTone(155.56, 0.15, 'triangle', 0.18, 0, 132);
  playTone(233.08, 0.28, 'sawtooth', 0.2, 0.16, 155, 1150);
  playTone(116.54, 0.28, 'triangle', 0.2, 0.16, 82);
}

export function playQuizCompleteFx(enabled: boolean): void {
  if (!enabled || globalMuted) return;
  playTone(440, 0.1, 'triangle', 0.075, 0);
  playTone(554.37, 0.1, 'triangle', 0.075, 0.08);
  playTone(659.25, 0.16, 'triangle', 0.085, 0.16);
}

export function playAchievementFx(enabled: boolean): void {
  if (!enabled || globalMuted) return;
  playTone(523.25, 0.11, 'triangle', 0.09, 0);
  playTone(659.25, 0.11, 'triangle', 0.09, 0.08);
  playTone(783.99, 0.12, 'triangle', 0.095, 0.16);
  playTone(1046.5, 0.28, 'sine', 0.1, 0.25);
}

export function playQuizLowEvalFx(enabled: boolean): void {
  if (!enabled || globalMuted) return;
  playTone(392.0, 0.14, 'sine', 0.07, 0);
  playTone(349.23, 0.18, 'sine', 0.065, 0.13);
  playTone(329.63, 0.24, 'triangle', 0.065, 0.28);
}
