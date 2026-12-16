// The Afrobeats groove engine: three style presets, their 16-step patterns,
// a deterministic in-browser synthesizer and a WAV encoder.
//
// This module imports nothing and touches no browser API, so the same code
// renders the sound the visitor hears, the WAV they download and the figures
// the page shows. Nothing is uploaded.

export type StyleId = "tiwa" | "wizkid" | "ayra";

export const STEP_COUNT = 16;
export const SAMPLE_RATE = 44100;

/** 0 = silent, 1 = kick, 2 = snare, 3 = hat, 4 = clap. */
export type DrumHit = 0 | 1 | 2 | 3 | 4;

export interface GroovePreset {
  id: StyleId;
  label: string;
  bpm: number;
  /** MIDI note of the key's root, in the bass octave. */
  root: number;
  drum: DrumHit[];
  /** Semitones above the root, or null for a rest. */
  bass: (number | null)[];
  melody: (number | null)[];
  /** Four chords (I-IV-V-I), one per four steps, as semitone triads. */
  chords: number[][];
}

function pattern(values: number[]): DrumHit[] {
  return values.map((v) => (v === 1 || v === 2 || v === 3 || v === 4 ? v : 0)) as DrumHit[];
}

export const PRESETS: Record<StyleId, GroovePreset> = {
  tiwa: {
    id: "tiwa",
    label: "Tiwa Savage",
    bpm: 98,
    root: 45,
    drum: pattern([1, 0, 3, 0, 2, 0, 3, 1, 0, 3, 0, 0, 2, 0, 3, 0]),
    bass: [0, null, null, 0, null, null, 5, null, 0, null, null, 7, null, 5, null, null],
    melody: [12, null, 15, null, 19, null, 15, null, 12, null, 10, null, 12, null, null, null],
    chords: [
      [0, 3, 7],
      [5, 8, 12],
      [7, 10, 14],
      [0, 3, 7],
    ],
  },
  wizkid: {
    id: "wizkid",
    label: "Wizkid",
    bpm: 104,
    root: 43,
    drum: pattern([1, 0, 0, 3, 2, 0, 0, 0, 1, 0, 3, 0, 2, 0, 0, 0]),
    bass: [0, null, null, null, 5, null, null, 0, 7, null, null, null, 5, null, 0, null],
    melody: [12, null, 16, null, 19, null, 16, 12, null, 14, null, 16, null, 12, null, null],
    chords: [
      [0, 4, 7],
      [5, 9, 12],
      [7, 11, 14],
      [0, 4, 7],
    ],
  },
  ayra: {
    id: "ayra",
    label: "Ayra Starr",
    bpm: 110,
    root: 46,
    drum: pattern([1, 0, 3, 0, 2, 0, 3, 0, 1, 0, 0, 1, 2, 0, 0, 0]),
    bass: [0, null, null, 0, null, null, 5, null, 0, null, 7, null, 5, null, null, 0],
    melody: [12, null, 14, null, 15, null, 19, null, 17, null, 15, null, 14, null, 12, null],
    chords: [
      [0, 3, 7],
      [5, 9, 12],
      [7, 10, 14],
      [0, 3, 7],
    ],
  },
};

export const STYLE_IDS: StyleId[] = ["tiwa", "wizkid", "ayra"];

/** The figures the result states: drum hits in the bar and chord steps. */
export function grooveFigures(preset: GroovePreset): { drumHits: number; chordSteps: number } {
  return {
    drumHits: preset.drum.filter((hit) => hit > 0).length,
    chordSteps: preset.chords.length,
  };
}

/** Seconds one 16-step bar lasts. */
export function barSeconds(preset: GroovePreset): number {
  return (60 / preset.bpm) * 4;
}

export function isStyleId(value: string): value is StyleId {
  return value === "tiwa" || value === "wizkid" || value === "ayra";
}

function midiToHz(midi: number): number {
  return 440 * Math.pow(2, (midi - 69) / 12);
}

/** A small deterministic noise source, so every render of a preset is identical. */
function noiseSource(seed: number): () => number {
  let state = seed >>> 0;
  return () => {
    state = (state * 1664525 + 1013904223) >>> 0;
    return state / 4294967296;
  };
}

function addKick(out: Float32Array, start: number, rate: number): void {
  const length = Math.floor(rate * 0.3);
  let phase = 0;
  for (let i = 0; i < length; i++) {
    const t = i / rate;
    const frequency = 46 + 120 * Math.exp(-t * 30);
    phase += (2 * Math.PI * frequency) / rate;
    out[(start + i) % out.length] += Math.sin(phase) * Math.exp(-t * 9) * 0.9;
  }
}

function addSnare(out: Float32Array, start: number, rate: number, noise: () => number): void {
  const length = Math.floor(rate * 0.2);
  let phase = 0;
  for (let i = 0; i < length; i++) {
    const t = i / rate;
    phase += (2 * Math.PI * 185) / rate;
    const body = Math.sin(phase) * Math.exp(-t * 24) * 0.4;
    const hiss = (noise() * 2 - 1) * Math.exp(-t * 20) * 0.6;
    out[(start + i) % out.length] += body + hiss;
  }
}

function addHat(out: Float32Array, start: number, rate: number, noise: () => number): void {
  const length = Math.floor(rate * 0.06);
  let previous = 0;
  for (let i = 0; i < length; i++) {
    const t = i / rate;
    const sample = noise() * 2 - 1;
    const high = sample - previous;
    previous = sample;
    out[(start + i) % out.length] += high * Math.exp(-t * 60) * 0.3;
  }
}

function addClap(out: Float32Array, start: number, rate: number, noise: () => number): void {
  const length = Math.floor(rate * 0.16);
  for (let i = 0; i < length; i++) {
    const t = i / rate;
    const burst = t < 0.03 ? 1 : Math.exp(-(t - 0.03) * 28);
    out[(start + i) % out.length] += (noise() * 2 - 1) * burst * 0.45;
  }
}

function addTone(
  out: Float32Array,
  start: number,
  rate: number,
  frequency: number,
  duration: number,
  shape: "sine" | "triangle",
  level: number,
): void {
  const length = Math.floor(rate * duration);
  for (let i = 0; i < length; i++) {
    const t = i / rate;
    const attack = Math.min(1, t / 0.008);
    const decay = Math.exp((-t * 3.4) / duration);
    const phase = 2 * Math.PI * frequency * t;
    const wave = shape === "triangle" ? (2 / Math.PI) * Math.asin(Math.sin(phase)) : Math.sin(phase);
    out[(start + i) % out.length] += wave * attack * decay * level;
  }
}

/**
 * Render one bar of the preset as mono samples. Tails wrap around the bar, so
 * the buffer loops without a click.
 */
export function renderGroove(preset: GroovePreset, rate: number = SAMPLE_RATE): Float32Array {
  const stepSeconds = 60 / preset.bpm / 4;
  const total = Math.round(stepSeconds * STEP_COUNT * rate);
  const out = new Float32Array(total);
  const noise = noiseSource(preset.root * 977 + preset.bpm);

  for (let step = 0; step < STEP_COUNT; step++) {
    const start = Math.round(step * stepSeconds * rate);
    const hit = preset.drum[step];
    if (hit === 1) addKick(out, start, rate);
    else if (hit === 2) addSnare(out, start, rate, noise);
    else if (hit === 3) addHat(out, start, rate, noise);
    else if (hit === 4) addClap(out, start, rate, noise);

    const bassNote = preset.bass[step];
    if (bassNote !== null && bassNote !== undefined) {
      addTone(out, start, rate, midiToHz(preset.root + bassNote), stepSeconds * 1.7, "triangle", 0.36);
    }

    const melodyNote = preset.melody[step];
    if (melodyNote !== null && melodyNote !== undefined) {
      addTone(out, start, rate, midiToHz(preset.root + 12 + melodyNote), stepSeconds * 1.3, "sine", 0.2);
    }
  }

  preset.chords.forEach((chord, index) => {
    const start = Math.round(index * 4 * stepSeconds * rate);
    for (const interval of chord) {
      addTone(out, start, rate, midiToHz(preset.root + 12 + interval), stepSeconds * 3.8, "sine", 0.11);
    }
  });

  let peak = 0;
  for (let i = 0; i < total; i++) {
    const magnitude = Math.abs(out[i]);
    if (magnitude > peak) peak = magnitude;
  }
  if (peak > 0) {
    const gain = 0.89 / peak;
    for (let i = 0; i < total; i++) out[i] *= gain;
  }
  return out;
}

/** 16-bit PCM mono WAV, the file the visitor downloads. */
export function encodeWav(samples: Float32Array, rate: number = SAMPLE_RATE): Uint8Array {
  const bytes = new Uint8Array(44 + samples.length * 2);
  const view = new DataView(bytes.buffer);
  const writeText = (offset: number, text: string) => {
    for (let i = 0; i < text.length; i++) view.setUint8(offset + i, text.charCodeAt(i));
  };
  writeText(0, "RIFF");
  view.setUint32(4, 36 + samples.length * 2, true);
  writeText(8, "WAVE");
  writeText(12, "fmt ");
  view.setUint32(16, 16, true);
  view.setUint16(20, 1, true);
  view.setUint16(22, 1, true);
  view.setUint32(24, rate, true);
  view.setUint32(28, rate * 2, true);
  view.setUint16(32, 2, true);
  view.setUint16(34, 16, true);
  writeText(36, "data");
  view.setUint32(40, samples.length * 2, true);
  for (let i = 0; i < samples.length; i++) {
    const clamped = Math.max(-1, Math.min(1, samples[i]));
    view.setInt16(44 + i * 2, Math.round(clamped * 32767), true);
  }
  return bytes;
}
