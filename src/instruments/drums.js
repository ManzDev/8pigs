import { createSongTrack, playTrack } from '../audio/chip.js';
import { addCrash, addKick, addSnare, addTom } from './drumsKit.js';

const PATTERNS = [
  { kick: [0, 8, 10], snare: [4, 12], toms: [] },
  { kick: [0, 6, 8, 12], snare: [4, 12], toms: [] },
  { kick: [0, 3, 8, 10], snare: [4, 12], toms: [[14, 52]] },
  { kick: [0, 8, 11], snare: [4, 12], toms: [[6, 57], [14, 52]] },
  { kick: [0, 2, 8, 10, 13], snare: [4, 12], toms: [] },
  { kick: [0, 7, 8], snare: [4, 12], toms: [[10, 57], [14, 50]] },
];
const FILL = { kick: [0, 8], snare: [4], toms: [[10, 57], [12, 55], [13, 55], [14, 52], [15, 50]] };

export default {
  id: 'drums',
  name: 'DRUMS',
  role: 'Bombo · caja · toms',
  color: '#ff3b30',
  pan: 0,
  volume: 0.9,

  generate(ctx, rng) {
    const main = PATTERNS[Math.floor(rng() * PATTERNS.length)];
    const alternate = rng() < 0.6 ? PATTERNS[Math.floor(rng() * PATTERNS.length)] : main;
    const events = [];
    for (let bar = 0; bar < ctx.bars; bar++) {
      const base = bar * 4;
      const fill = bar % 4 === 3;
      const pattern = fill ? FILL : bar % 2 === 1 ? alternate : main;
      for (const s of pattern.kick) events.push({ beat: base + s * 0.25, type: 'kick', vel: s === 0 ? 1 : 0.85 });
      for (const s of pattern.snare) events.push({ beat: base + s * 0.25, type: 'snare', vel: 0.95 });
      for (const [s, note] of pattern.toms) events.push({ beat: base + s * 0.25, type: 'tom', note, vel: 0.82 });
      if (!fill && bar % 2 === 1 && rng() < 0.35) events.push({ beat: base + 3.75, type: 'snare', vel: 0.22 });
      if (bar === 0 || (bar === 8 && ctx.bars > 8)) events.push({ beat: base, type: 'crash', vel: bar === 0 ? 0.55 : 0.35 });
    }
    return events.sort((a, b) => a.beat - b.beat);
  },

  render(ctx, out, song, events) {
    const track = createSongTrack(ctx, song);
    for (const ev of events) {
      if (ev.type === 'kick') addKick(track, song, ev);
      else if (ev.type === 'snare') addSnare(track, song, ev);
      else if (ev.type === 'tom') addTom(track, song, ev);
      else if (ev.type === 'crash') addCrash(track, song, ev);
    }
    playTrack(ctx, out, track);
  },
};
