import { addTone, createSongTrack, playTrack } from '../audio/chip.js';
import { degreeToMidi } from '../music/theory.js';
import { pick, chance, randInt } from '../music/rng.js';

const RHYTHMS = [
  [[0, 3.82]],
  [[0, 1.82], [2, 1.82]],
  [[0, 1.3], [1.5, 1.3], [3, 0.9]],
  [[0, 2.4], [2.5, 1.4]],
  [[0, 0.9], [1, 0.9], [2, 0.9], [3, 0.9]],
  [[0, 1.9], [2, 0.9], [3, 0.9]],
  [[0, 0.7], [1, 0.7], [2, 0.7], [3, 0.7]],
  [[0, 1.45], [1.5, 1.45], [3.25, 0.65]],
];
const SEQUENCES = [
  (a, b) => [a, a, b, a], (a, b) => [a, b, a, b], (a, b) => [a, a, a, b],
  (a, b) => [a, b, b, a], (a, b) => [a, a, b, b],
];

function voicing(ctx, chord, mode) {
  const base = chord.tones.map((m) => m + 12);
  const low = chord.root + 12;
  const color = degreeToMidi(ctx.rootPc, ctx.intervals, chord.degree + 6, 3) + 12;
  if (mode === 0) return base;
  if (mode === 1) return [low, ...base];
  if (mode === 2) return [low, ...base, color];
  return [low, ...base.slice(1), base[0] + 12];
}

export default {
  id: 'pad',
  name: 'PAD',
  role: 'Colchón armónico',
  color: '#00d4ff',
  pan: 0,
  volume: 0.5,

  generate(ctx, rng) {
    const rhythms = [pick(rng, RHYTHMS), pick(rng, RHYTHMS), pick(rng, RHYTHMS)];
    const order = pick(rng, SEQUENCES)(rhythms[0], rhythms[1], rhythms[2]);
    const mode = randInt(rng, 0, 3);
    const altMode = chance(rng, 0.5) ? randInt(rng, 0, 3) : mode;
    const sparkle = chance(rng, 0.55);
    const sparkleStep = pick(rng, [0.5, 1.5, 2.5, 3.5]);
    const style = {
      duty: pick(rng, [0.125, 0.25, 0.5]),
      gain: pick(rng, [0.11, 0.16, 0.21]),
      decay: pick(rng, [0.45, 1.2, 2.4]),
      gate: pick(rng, [0.84, 0.94, 0.99]),
    };
    const events = [];
    for (let bar = 0; bar < ctx.bars; bar++) {
      const chord = ctx.progression[bar];
      const notes = voicing(ctx, chord, bar % 2 === 1 ? altMode : mode);
      const rhythm = order[bar % 4];
      const base = bar * 4;
      for (const [offset, dur] of rhythm) {
        notes.forEach((midi, idx) => {
          events.push({
            beat: base + offset, dur, midi, vel: idx === 0 ? 0.82 : 0.68,
            style,
          });
        });
      }
      if (sparkle && chance(rng, 0.7)) {
        const high = chord.tones[0] + 24;
        events.push({ beat: base + sparkleStep, dur: 0.45, midi: high, vel: 0.28, style });
      }
    }
    return events.sort((a, b) => a.beat - b.beat);
  },

  render(ctx, out, song, events) {
    const track = createSongTrack(ctx, song);
    for (const ev of events) {
      const st = ev.style;
      addTone(track, song, ev, { duty: st.duty, gain: st.gain, decay: st.decay, gate: st.gate });
    }
    playTrack(ctx, out, track);
  },
};
