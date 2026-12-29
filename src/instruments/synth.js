import { addTone, createSongTrack, playTrack } from '../audio/chip.js';
import { pick, chance, randInt } from '../music/rng.js';

const PATTERNS = [
  { step: 0.25, mask: 'x.xx.xx.x.xx.xx.' },
  { step: 0.25, mask: 'xxxxxxxxxxxxxxxx' },
  { step: 0.25, mask: 'x..xx..xx..xx..x' },
  { step: 0.5, mask: 'xxxxxxxx' },
  { step: 0.5, mask: 'x.xxx.xx' },
  { step: 0.5, mask: 'xx.x.xxx' },
  { step: 0.25, mask: 'x.x.xx.x.x.xx.x.' },
  { step: 0.25, mask: 'xx.x..xx.x..xx.x' },
  { step: 0.25, mask: 'x..x.x..x..x.x..' },
  { step: 0.5, mask: 'x.x.x.x.' },
  { step: 0.5, mask: 'xxxx.xxx' },
  { step: 0.5, mask: 'x..xx.x.' },
  { step: 0.5, mask: 'xxx.xxx.' },
  { step: 0.25, mask: 'x.xxx..xx.xxx..x' },
  { step: 0.25, mask: 'xx..x.xxx..x.xxx' },
];
const SHAPES = [
  [0, 1, 2, 3], [3, 2, 1, 0], [0, 2, 1, 3], [0, 3, 1, 2],
  [1, 2, 3, 0], [2, 1, 0, 3], [0, 2, 3, 1], [3, 1, 2, 0], [0, 1, 3, 2], [2, 3, 1, 0],
];
const SEQUENCES = [
  (a, b, c) => [a, a, b, a], (a, b, c) => [a, b, a, b], (a, b, c) => [a, a, a, b],
  (a, b, c) => [a, b, c, b], (a, b, c) => [a, b, c, a], (a, b, c) => [a, a, c, b],
];

function makeOrder(rng) {
  const shape = pick(rng, SHAPES);
  const offset = randInt(rng, 0, 3);
  const length = pick(rng, [6, 8, 10, 12]);
  return Array.from({ length }, (_, i) => shape[(i + offset) % shape.length]);
}

export default {
  id: 'synth',
  name: 'SYNTH',
  role: 'Arpegio de acordes',
  color: '#32d74b',
  pan: 0,
  volume: 0.55,

  generate(ctx, rng) {
    const main = pick(rng, PATTERNS);
    const alt = pick(rng, PATTERNS);
    const third = pick(rng, PATTERNS);
    const order = pick(rng, SEQUENCES)(main, alt, third);
    const orders = [makeOrder(rng), makeOrder(rng), makeOrder(rng)];
    const baseDuty = pick(rng, [0.125, 0.25, 0.5]);
    const style = {
      gain: pick(rng, [0.28, 0.35, 0.42]),
      decay: pick(rng, [0.02, 0.04, 0.08]),
      gate: pick(rng, [0.72, 0.88, 0.98]),
    };
    const events = [];
    for (let bar = 0; bar < ctx.bars; bar++) {
      const chord = ctx.progression[bar];
      const notes = chord.tones.map((m) => m + 12);
      notes.push(notes[0] + 12);
      const pattern = bar % 4 === 3 && chance(rng, 0.5) ? pick(rng, PATTERNS) : order[bar % 4];
      const seq = orders[bar % 3];
      const duty = chance(rng, 0.24) ? pick(rng, [0.125, 0.25, 0.5]) : baseDuty;
      let k = 0;
      for (let i = 0; i < pattern.mask.length; i++) {
        if (pattern.mask[i] !== 'x') continue;
        const index = seq[k % seq.length] % notes.length;
        const midi = notes[index];
        events.push({
          beat: bar * 4 + i * pattern.step,
          dur: pattern.step * 0.82,
          midi,
          vel: i % 4 === 0 ? 0.95 : 0.72 + rng() * 0.12,
          duty, style,
        });
        k++;
      }
    }
    return events.sort((a, b) => a.beat - b.beat);
  },

  render(ctx, out, song, events) {
    const track = createSongTrack(ctx, song);
    for (const ev of events) {
      const st = ev.style;
      addTone(track, song, ev, { duty: ev.duty ?? 0.125, gain: st.gain, decay: st.decay, gate: st.gate });
    }
    playTrack(ctx, out, track);
  },
};
