import { addTone, createSongTrack, playTrack, waveTable } from '../audio/chip.js';
import { degreeToMidi } from '../music/theory.js';

// Game Boy wave channel timbre: stepped triangle.
const BASS_WAVE = waveTable((p) => 1 - 4 * Math.abs(p - 0.5));

// Each step is [16th-step, semitone offset from chord root, length in 16th steps].
const PATTERNS = [
  [[0, 0, 2], [2, 0, 2], [3, 12, 1], [4, 0, 2], [6, 0, 2], [8, 0, 2], [10, 0, 2], [11, 7, 1], [12, 0, 2], [14, 7, 2]],
  [[0, 0, 3], [3, 0, 1], [4, 7, 2], [6, 0, 2], [8, 0, 2], [10, 12, 1], [11, 0, 1], [12, 7, 2], [14, 0, 2]],
  [[0, 0, 2], [2, 0, 2], [4, 0, 2], [6, 0, 2], [8, 0, 2], [10, 0, 2], [12, 0, 2], [14, 7, 2]],
  [[0, 0, 4], [4, 0, 2], [6, 0, 2], [8, 0, 4], [12, 7, 2], [14, 12, 2]],
  [[0, 0, 3], [3, 7, 1], [4, 0, 2], [6, 12, 2], [8, 0, 2], [10, 7, 2], [12, 0, 3], [15, 7, 1]],
];
const TURNAROUND = [[0, 0, 2], [2, 0, 2], [4, 7, 2], [6, 0, 2], [8, 12, 2], [10, 0, 2], [12, 0, 2], [14, 7, 2]];

export default {
  id: 'bass',
  name: 'BASS',
  role: 'Bajo pulsante',
  color: '#ff7a1a',
  pan: 0,
  volume: 0.82,

  generate(ctx, rng) {
    const main = PATTERNS[Math.floor(rng() * PATTERNS.length)];
    const alternate = rng() < 0.65 ? PATTERNS[Math.floor(rng() * PATTERNS.length)] : main;
    const events = [];
    for (let bar = 0; bar < ctx.bars; bar++) {
      const chord = ctx.progression[bar];
      const fifth = degreeToMidi(ctx.rootPc, ctx.intervals, chord.degree + 4, 2) - chord.root;
      const pattern = bar % 4 === 3 ? TURNAROUND : bar % 2 === 1 ? alternate : main;
      const base = bar * 4;
      for (const [step, offset, len] of pattern) {
        events.push({
          beat: base + step * 0.25,
          dur: len * 0.25 * 0.82,
          midi: chord.root + (offset === 7 ? fifth : offset),
          vel: step % 4 === 0 ? 1 : 0.8,
        });
      }
    }
    return events;
  },

  render(ctx, out, song, events) {
    const track = createSongTrack(ctx, song);
    for (const ev of events) {
      addTone(track, song, ev, { wave: BASS_WAVE, gain: 0.36, decay: 0.5, gate: 0.9 });
    }
    playTrack(ctx, out, track);
  },
};
