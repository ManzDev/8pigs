import { ampEnvelope, pulseWave } from '../audio/dsp.js';
import { midiToFreq } from '../music/theory.js';

const PATTERNS = [
  { step: 0.25, mask: 'x.xx.xx.x.xx.xx.', order: [0, 1, 2, 3, 2, 1] },
  { step: 0.25, mask: 'xxxxxxxxxxxxxxxx', order: [0, 1, 2, 3, 2, 1, 0, 1] },
  { step: 0.25, mask: 'x..xx..xx..xx..x', order: [0, 2, 1, 3, 2, 0, 1, 3] },
  { step: 0.5, mask: 'xxxxxxxx', order: [0, 1, 2, 3, 2, 1, 2, 3] },
  { step: 0.5, mask: 'x.xxx.xx', order: [0, 1, 2, 3, 2, 1] },
  { step: 0.5, mask: 'xx.x.xxx', order: [0, 2, 1, 3, 2, 0, 1] },
];

export default {
  id: 'synth',
  name: 'SYNTH',
  role: 'Arpegio de acordes',
  color: '#32d74b',
  pan: 0.1,
  volume: 0.55,

  generate(ctx, rng) {
    const main = PATTERNS[Math.floor(rng() * PATTERNS.length)];
    const alternate = rng() < 0.6 ? PATTERNS[Math.floor(rng() * PATTERNS.length)] : main;
    const events = [];
    for (let bar = 0; bar < ctx.bars; bar++) {
      const chord = ctx.progression[bar];
      const notes = chord.tones.map((m) => m + 12);
      notes.push(notes[0] + 12);
      const pattern = bar % 2 === 1 ? alternate : main;
      let k = 0;
      for (let i = 0; i < pattern.mask.length; i++) {
        if (pattern.mask[i] !== 'x') continue;
        const index = pattern.order[k % pattern.order.length] % notes.length;
        events.push({
          beat: bar * 4 + i * pattern.step,
          dur: pattern.step * 0.82,
          midi: notes[index],
          vel: i % 4 === 0 ? 0.95 : 0.78,
        });
        k++;
      }
    }
    return events;
  },

  render(ctx, out, song, events) {
    const spb = 60 / song.bpm;
    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = 3600;
    filter.Q.value = 1.3;
    filter.connect(out);
    for (const ev of events) {
      const t = ev.beat * spb;
      const dur = ev.dur * spb;
      const gain = ctx.createGain();
      ampEnvelope(gain.gain, t, dur, 0.24 * ev.vel, { a: 0.003, d: 0.12, s: 0.28, r: 0.03 });
      gain.connect(filter);
      const osc = ctx.createOscillator();
      osc.setPeriodicWave(pulseWave(ctx, 0.125));
      osc.frequency.setValueAtTime(midiToFreq(ev.midi), t);
      osc.connect(gain);
      osc.start(t);
      osc.stop(t + dur + 0.07);
    }
  },
};
