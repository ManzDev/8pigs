import { createSongTrack, playTrack } from '../audio/chip.js';
import { pick, chance, randInt } from '../music/rng.js';
import { addCrash, addKick, addSnare, addTom } from './drumsKit.js';

const KICKS = [
  [0, 8, 10], [0, 6, 8, 12], [0, 3, 8, 10], [0, 8, 11], [0, 2, 8, 10, 13], [0, 7, 8],
  [0, 4, 8, 12], [0, 4, 8, 11, 14], [0, 3, 6, 8, 12], [0, 8, 9, 12, 14], [0, 5, 8, 10],
  [0, 2, 5, 8, 12], [0, 6, 10, 12, 14], [0, 4, 7, 8, 12], [0, 8, 10, 12, 15], [0, 3, 8, 11, 13],
];
const SNARES = [
  [4, 12], [4, 12], [4, 12], [4, 12], [4, 12, 14], [4, 12, 15], [4, 11, 12], [3, 4, 12],
  [4, 12, 13], [4, 7, 12], [2, 4, 12], [4, 12, 14, 15],
];
const TOM_FILLS = [
  [[10, 57], [12, 55], [13, 55], [14, 52], [15, 50]],
  [[8, 57], [10, 55], [12, 52], [14, 50]],
  [[12, 57], [13, 55], [14, 52], [15, 50]],
  [[10, 59], [11, 57], [12, 55], [14, 52], [15, 50]],
  [[11, 57], [12, 57], [14, 52], [15, 50]],
  [[9, 57], [10, 57], [12, 55], [14, 52], [15, 50]],
  [[12, 55], [13, 55], [14, 52], [15, 50]],
  [[6, 59], [8, 57], [10, 55], [12, 52], [14, 50], [15, 50]],
];
const KICK_FILLS = [[0, 8], [0, 6, 8], [0, 4, 8], [0, 8, 10], [0, 8, 11], [0, 3, 8, 10], [0, 2, 6, 8]];
const SNARE_FILLS = [[4], [4, 12], [4, 8], [4, 14], [4, 12, 14], [4]];
const SEQUENCES = [
  (a, b, c) => [a, a, b, a], (a, b, c) => [a, b, a, b], (a, b, c) => [a, a, a, b],
  (a, b, c) => [a, b, c, b], (a, b, c) => [a, b, c, a], (a, b, c) => [a, a, c, b],
];

function makePattern(rng) {
  let kick = pick(rng, KICKS).slice();
  const snare = pick(rng, SNARES).slice();
  if (chance(rng, 0.4)) {
    const pos = pick(rng, [2, 3, 5, 6, 7, 9, 10, 11, 13, 14, 15]);
    kick = kick.includes(pos) ? kick.filter((s) => s !== pos) : [...kick, pos].sort((a, b) => a - b);
  }
  const toms = chance(rng, 0.35) ? pick(rng, TOM_FILLS).slice(0, randInt(rng, 1, 2)) : [];
  return { kick, snare, toms };
}

function makeFill(rng) {
  return { kick: pick(rng, KICK_FILLS), snare: pick(rng, SNARE_FILLS), toms: pick(rng, TOM_FILLS) };
}

export default {
  id: 'drums',
  name: 'DRUMS',
  role: 'Bombo · caja · toms',
  color: '#ff3b30',
  pan: 0,
  volume: 0.9,

  generate(ctx, rng) {
    const main = makePattern(rng);
    const alt = makePattern(rng);
    const third = makePattern(rng);
    const order = pick(rng, SEQUENCES)(main, alt, third);
    const fills = Array.from({ length: Math.ceil(ctx.bars / 4) }, () => makeFill(rng));
    const ghostProb = 0.12 + rng() * 0.48;
    const kickVel = 0.78 + rng() * 0.16;
    const crashBars = new Set([0]);
    for (let bar = 4; bar < ctx.bars; bar += 4) if (chance(rng, 0.55)) crashBars.add(bar);
    const events = [];
    for (let bar = 0; bar < ctx.bars; bar++) {
      const base = bar * 4;
      const fill = bar % 4 === 3;
      const pattern = fill ? fills[Math.floor(bar / 4)] : order[bar % 4];
      for (const s of pattern.kick) events.push({ beat: base + s * 0.25, type: 'kick', vel: s === 0 ? 1 : kickVel });
      for (const s of pattern.snare) events.push({ beat: base + s * 0.25, type: 'snare', vel: s % 4 === 0 ? 0.95 : 0.72 });
      for (const [s, note] of pattern.toms) events.push({ beat: base + s * 0.25, type: 'tom', note, vel: 0.78 + rng() * 0.12 });
      if (!fill && chance(rng, ghostProb)) {
        const s = pick(rng, [3, 7, 11, 15]);
        if (!pattern.kick.includes(s) && !pattern.snare.includes(s)) {
          events.push({ beat: base + s * 0.25, type: 'snare', vel: 0.16 + rng() * 0.18 });
        }
      }
      if (crashBars.has(bar)) events.push({ beat: base, type: 'crash', vel: bar === 0 ? 0.55 : 0.36 });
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
