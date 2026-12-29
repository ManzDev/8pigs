import { addNoise, createSongTrack, playTrack } from '../audio/chip.js';

export default {
  id: 'hihat',
  name: 'HIHAT',
  role: 'Charles cerrados y abiertos',
  color: '#ffd60a',
  pan: 0,
  volume: 0.55,

  generate(ctx, rng) {
    const ghostProb = 0.25 + rng() * 0.4;
    const skipProb = rng() * 0.15;
    const openSteps = rng() < 0.5 ? [2, 6, 10, 14] : [2, 10, 14];
    const events = [];
    for (let bar = 0; bar < ctx.bars; bar++) {
      const base = bar * 4;
      for (let s = 0; s < 16; s++) {
        const beat = base + s * 0.25;
        if (s % 4 === 2) {
          if (openSteps.includes(s) && rng() > skipProb) events.push({ beat, vel: s === 2 || s === 10 ? 0.62 : 0.5, open: true });
          else events.push({ beat, vel: 0.42, open: false });
        } else if (s % 2 === 0) {
          events.push({ beat, vel: s % 4 === 0 ? 0.55 : 0.48, open: false });
        } else if (rng() < ghostProb) {
          events.push({ beat, vel: 0.22 + rng() * 0.1, open: false });
        }
      }
    }
    return events;
  },

  render(ctx, out, song, events) {
    const track = createSongTrack(ctx, song);
    for (const ev of events) {
      addNoise(track, song, { beat: ev.beat, seconds: ev.open ? 0.16 : 0.028, vel: ev.vel }, {
        clock: 16000,
        gain: ev.open ? 0.36 : 0.3,
        decay: ev.open ? 0.016 : 0.007,
        short: true,
      });
    }
    playTrack(ctx, out, track);
  },
};
