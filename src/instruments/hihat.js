import { ampEnvelope, noise } from '../audio/dsp.js';

export default {
  id: 'hihat',
  name: 'HIHAT',
  role: 'Charles cerrados y abiertos',
  color: '#ffd60a',
  pan: 0.22,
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
    const spb = 60 / song.bpm;
    const highpass = ctx.createBiquadFilter();
    highpass.type = 'highpass';
    highpass.frequency.value = 6500;
    highpass.connect(out);
    for (const ev of events) {
      const t = ev.beat * spb;
      const dur = ev.open ? 0.22 : 0.035;
      const peak = (ev.open ? 0.42 : 0.36) * (ev.vel / 0.55);
      const src = noise(ctx);
      const gain = ctx.createGain();
      ampEnvelope(gain.gain, t, dur, peak, { a: 0.001, d: dur * 0.7, s: 0.08, r: 0.025 });
      src.connect(gain).connect(highpass);
      src.start(t, (t * 1.7) % 2);
      src.stop(t + dur + 0.08);
    }
  },
};
