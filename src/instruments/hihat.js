import { addNoise, createSongTrack, playTrack } from '../audio/chip.js';
import { pick, chance } from '../music/rng.js';

const MASKS = [
  'x.xxx.x.x.xxx.x.', 'x.x.x.x.x.x.x.x.', 'x.xxx.x.x.xxx.xx', 'x..x..x.x..x..x.',
  'xxxxxxxxxxxxxxxx', 'x.x.xx.x.x.x.xx.', 'x.x.x.x.x.xxx.x.', 'x.xx.x.xx.xx.x.x',
  'x...x.x.x...x.x.', 'xx.xx.x.xx.xx.x.', 'x.x..x.x.x.x..x.', 'x.xx.xxx.x.xx.xx',
];
const OPENS = [[2, 10], [2, 6, 10, 14], [6, 14], [2, 14], [2, 6, 10], [], [10, 14], [2, 10, 14], [6, 10], [2, 6, 14]];
const ACCENTS = [[0, 4, 8, 12], [0, 3, 8, 11], [0, 2, 8, 10], [0, 4, 10, 12], [0, 6, 8, 14], [0, 5, 8, 13]];
const SEQUENCES = [
  (a, b, c) => [a, a, b, c], (a, b, c) => [a, b, a, c], (a, b, c) => [a, a, b, b],
  (a, b, c) => [a, b, c, b], (a, b, c) => [a, b, c, a], (a, b, c) => [a, a, c, b],
];

export default {
  id: 'hihat',
  name: 'HIHAT',
  role: 'Charles cerrados y abiertos',
  color: '#ffd60a',
  pan: 0,
  volume: 0.55,

  generate(ctx, rng) {
    const main = pick(rng, MASKS);
    const alt = pick(rng, MASKS);
    const third = pick(rng, MASKS);
    const order = pick(rng, SEQUENCES)(main, alt, third);
    const opens = pick(rng, OPENS);
    const altOpens = pick(rng, OPENS);
    const accents = new Set(pick(rng, ACCENTS));
    const skipProb = rng() * 0.16;
    const accentVel = 0.58 + rng() * 0.14;
    const style = {
      clock: pick(rng, [11000, 13000, 16000, 19000, 22000]),
      gain: pick(rng, [0.24, 0.3, 0.36]),
      openLen: pick(rng, [0.1, 0.16, 0.24]),
      openDecay: pick(rng, [0.012, 0.02, 0.03]),
      closedDecay: pick(rng, [0.005, 0.008, 0.012]),
    };
    const events = [];
    for (let bar = 0; bar < ctx.bars; bar++) {
      const mask = chance(rng, 0.18) ? pick(rng, MASKS) : order[bar % 4];
      const openSet = bar % 2 === 1 && chance(rng, 0.45) ? altOpens : opens;
      const base = bar * 4;
      for (let s = 0; s < 16; s++) {
        if (mask[s] !== 'x') continue;
        const downbeat = s === 0 || s % 4 === 0;
        if (!downbeat && chance(rng, skipProb)) continue;
        const open = openSet.includes(s) && chance(rng, 0.88);
        const vel = accents.has(s) ? accentVel : open ? 0.5 : 0.38 + rng() * 0.14;
        events.push({ beat: base + s * 0.25, vel, open, style });
      }
    }
    return events.sort((a, b) => a.beat - b.beat);
  },

  render(ctx, out, song, events) {
    const track = createSongTrack(ctx, song);
    for (const ev of events) {
      const st = ev.style;
      addNoise(track, song, { beat: ev.beat, seconds: ev.open ? st.openLen : 0.028, vel: ev.vel }, {
        clock: st.clock,
        gain: st.gain * (ev.open ? 1.1 : 0.88),
        decay: ev.open ? st.openDecay : st.closedDecay,
        short: true,
      });
    }
    playTrack(ctx, out, track);
  },
};
