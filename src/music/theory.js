import { pick } from './rng.js';

export const midiToFreq = (midi) => 440 * 2 ** ((midi - 69) / 12);
export const pitchClass = (midi) => ((midi % 12) + 12) % 12;

export function degreeToMidi(rootPc, intervals, degree, octave = 4) {
  const len = intervals.length;
  const oct = Math.floor(degree / len);
  const idx = ((degree % len) + len) % len;
  return 12 * (octave + 1) + rootPc + intervals[idx] + 12 * oct;
}

export function degreePc(rootPc, intervals, degree) {
  const len = intervals.length;
  const idx = ((degree % len) + len) % len;
  return (rootPc + intervals[idx]) % 12;
}

export function triad(rootPc, intervals, degree, octave = 3) {
  return [0, 2, 4].map((step) => degreeToMidi(rootPc, intervals, degree + step, octave));
}

export function chordDegreesInRange(rootPc, intervals, pcs, min, max) {
  const out = [];
  for (let d = min; d <= max; d++) if (pcs.includes(degreePc(rootPc, intervals, d))) out.push(d);
  return out;
}

export function nearestDegree(candidates, target) {
  return candidates.reduce((best, d) => (Math.abs(d - target) < Math.abs(best - target) ? d : best), candidates[0]);
}

// Degree progressions chosen per mode. Every degree used here forms a major or minor triad.
const PROGRESSIONS = {
  minor: [[0, 5, 2, 6], [0, 3, 5, 4], [0, 5, 3, 4], [0, 2, 5, 4], [0, 6, 5, 4]],
  major: [[0, 4, 5, 3], [0, 5, 3, 4], [0, 3, 0, 4], [5, 3, 0, 4]],
  dorian: [[0, 3, 0, 6], [0, 6, 3, 4], [0, 3, 6, 4], [0, 4, 3, 0]],
  phrygian: [[0, 1, 0, 6], [0, 5, 3, 0], [0, 1, 5, 0], [0, 3, 1, 0]],
  lydian: [[0, 1, 0, 5], [0, 5, 1, 0], [0, 1, 4, 0], [0, 2, 1, 0]],
  mixolydian: [[0, 6, 3, 0], [0, 3, 0, 4], [0, 6, 4, 0], [0, 3, 6, 4]],
};

export function buildProgression({ rootPc, intervals, scaleId, bars, rng }) {
  const pool = PROGRESSIONS[scaleId] ?? PROGRESSIONS.minor;
  const template = pick(rng, pool);
  const chords = [];
  for (let bar = 0; bar < bars; bar++) {
    const degree = template[bar % 4];
    const tones = triad(rootPc, intervals, degree, 3);
    chords.push({
      bar,
      degree,
      root: degreeToMidi(rootPc, intervals, degree, 2),
      tones,
      pcs: tones.map(pitchClass),
    });
  }
  return chords;
}
