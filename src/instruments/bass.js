import { addTone, createSongTrack, playTrack, waveTable } from '../audio/chip.js';
import { degreeToMidi } from '../music/theory.js';
import { pick, chance } from '../music/rng.js';

// Game Boy wave channel timbre: stepped triangle.
const BASS_WAVE = waveTable((p) => 1 - 4 * Math.abs(p - 0.5));

// Each step is [16th-step, semitone offset from chord root, length in 16th steps].
const PATTERNS = [
  [[0, 0, 2], [2, 0, 2], [3, 12, 1], [4, 0, 2], [6, 0, 2], [8, 0, 2], [10, 0, 2], [11, 7, 1], [12, 0, 2], [14, 7, 2]],
  [[0, 0, 3], [3, 0, 1], [4, 7, 2], [6, 0, 2], [8, 0, 2], [10, 12, 1], [11, 0, 1], [12, 7, 2], [14, 0, 2]],
  [[0, 0, 2], [2, 0, 2], [4, 0, 2], [6, 0, 2], [8, 0, 2], [10, 0, 2], [12, 0, 2], [14, 7, 2]],
  [[0, 0, 4], [4, 0, 2], [6, 0, 2], [8, 0, 4], [12, 7, 2], [14, 12, 2]],
  [[0, 0, 3], [3, 7, 1], [4, 0, 2], [6, 12, 2], [8, 0, 2], [10, 7, 2], [12, 0, 3], [15, 7, 1]],
  [[0, 0, 1], [1, 0, 1], [2, 0, 2], [4, 7, 2], [6, 0, 2], [8, 0, 1], [9, 12, 1], [10, 0, 2], [12, 7, 2], [14, 0, 2]],
  [[0, 0, 2], [2, 7, 1], [3, 7, 1], [4, 0, 2], [6, 12, 2], [8, 0, 2], [10, 7, 1], [11, 12, 1], [12, 0, 2], [14, 7, 2]],
  [[0, 0, 2], [3, 0, 1], [4, 0, 2], [7, 0, 1], [8, 7, 2], [10, 0, 2], [12, 0, 2], [14, 12, 2]],
  [[0, 12, 2], [2, 0, 2], [4, 7, 2], [6, 0, 2], [8, 12, 2], [10, 7, 2], [12, 0, 2], [14, 7, 2]],
  [[0, 0, 2], [2, 0, 2], [4, 7, 2], [6, 7, 2], [8, 0, 2], [10, 12, 2], [12, 0, 2], [14, 7, 2]],
  [[0, 0, 3], [3, 0, 1], [4, 0, 1], [5, 0, 1], [6, 0, 2], [8, 7, 2], [10, 0, 2], [12, 12, 2], [14, 7, 2]],
  [[0, 0, 1], [1, 0, 1], [2, 7, 2], [4, 0, 2], [6, 0, 1], [7, 12, 1], [8, 0, 2], [10, 7, 2], [12, 0, 2], [14, 0, 2]],
];
const TURNAROUNDS = [
  [[0, 0, 2], [2, 0, 2], [4, 7, 2], [6, 0, 2], [8, 12, 2], [10, 0, 2], [12, 0, 2], [14, 7, 2]],
  [[0, 0, 2], [2, 7, 2], [4, 0, 1], [5, 12, 1], [6, 0, 2], [8, 7, 2], [10, 12, 2], [12, 0, 2], [14, 7, 2]],
  [[0, 12, 2], [2, 0, 2], [4, 7, 1], [5, 0, 1], [6, 0, 2], [8, 12, 2], [10, 0, 2], [12, 7, 2], [14, 0, 2]],
  [[0, 0, 3], [3, 0, 1], [4, 7, 2], [6, 0, 2], [8, 0, 2], [10, 12, 2], [12, 7, 2], [14, 0, 2]],
  [[0, 0, 2], [2, 0, 2], [4, 0, 2], [6, 7, 2], [8, 0, 2], [10, 12, 1], [11, 7, 1], [12, 0, 2], [14, 7, 2]],
];
const SEQUENCES = [
  (a, b, c) => [a, a, b, a], (a, b, c) => [a, b, a, b], (a, b, c) => [a, a, a, b],
  (a, b, c) => [a, b, c, b], (a, b, c) => [a, b, c, a], (a, b, c) => [a, a, c, b],
];

export default {
  id: 'bass',
  name: 'BASS',
  role: 'Bajo pulsante',
  color: '#ff7a1a',
  pan: 0,
  volume: 0.82,

  generate(ctx, rng) {
    const main = pick(rng, PATTERNS);
    const alt = pick(rng, PATTERNS);
    const third = pick(rng, PATTERNS);
    const order = pick(rng, SEQUENCES)(main, alt, third);
    const gate = pick(rng, [0.56, 0.72, 0.9]);
    const decay = pick(rng, [0.24, 0.5, 0.9]);
    const events = [];
    for (let bar = 0; bar < ctx.bars; bar++) {
      const chord = ctx.progression[bar];
      const fifth = degreeToMidi(ctx.rootPc, ctx.intervals, chord.degree + 4, 2) - chord.root;
      let pattern = bar % 4 === 3 ? pick(rng, TURNAROUNDS) : order[bar % 4];
      if (chance(rng, 0.22)) {
        const cells = pattern.map(([step, offset, len]) => [step, offset, len]);
        const free = [1, 2, 3, 5, 6, 7, 9, 10, 11, 13, 14, 15].filter((s) => !cells.some((c) => c[0] === s));
        if (free.length) cells.push([pick(rng, free), pick(rng, [0, 7, 12]), 1]);
        pattern = cells.sort((a, b) => a[0] - b[0]);
      }
      const base = bar * 4;
      for (const [step, offset, len] of pattern) {
        const accent = step === 0 ? 1 : step % 4 === 0 ? 0.88 : 0.7 + rng() * 0.14;
        events.push({
          beat: base + step * 0.25,
          dur: len * 0.25 * 0.82,
          midi: chord.root + (offset === 7 ? fifth : offset),
          vel: accent,
          gate, decay,
        });
      }
    }
    return events.sort((a, b) => a.beat - b.beat);
  },

  render(ctx, out, song, events) {
    const track = createSongTrack(ctx, song);
    for (const ev of events) {
      addTone(track, song, ev, { wave: BASS_WAVE, gain: 0.36, decay: ev.decay ?? 0.5, gate: ev.gate ?? 0.9 });
    }
    playTrack(ctx, out, track);
  },
};
