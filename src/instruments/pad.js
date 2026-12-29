import { ampEnvelope } from '../audio/dsp.js';
import { midiToFreq } from '../music/theory.js';

export default {
  id: 'pad',
  name: 'PAD',
  role: 'Colchón armónico',
  color: '#00d4ff',
  pan: -0.14,
  volume: 0.5,

  generate(ctx, rng) {
    const addSparkle = rng() < 0.6;
    const events = [];
    for (let bar = 0; bar < ctx.bars; bar++) {
      const chord = ctx.progression[bar];
      const beat = bar * 4;
      for (const tone of chord.tones) events.push({ beat, dur: 3.82, midi: tone + 12, vel: 0.8 });
      if (addSparkle) events.push({ beat, dur: 3.82, midi: chord.tones[0] + 24, vel: 0.3 });
    }
    return events;
  },

  render(ctx, out, song, events) {
    const spb = 60 / song.bpm;
    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = 1350;
    filter.Q.value = 0.7;
    filter.connect(out);
    const lfo = ctx.createOscillator();
    const depth = ctx.createGain();
    lfo.frequency.value = 0.16;
    depth.gain.value = 380;
    lfo.connect(depth).connect(filter.frequency);
    lfo.start(0);
    for (const ev of events) {
      const t = ev.beat * spb;
      const dur = ev.dur * spb;
      const end = t + dur + 0.5;
      const gain = ctx.createGain();
      ampEnvelope(gain.gain, t, dur, 0.18 * ev.vel, { a: 0.22, d: 0.35, s: 0.72, r: 0.38 });
      gain.connect(filter);
      for (const [type, detune] of [['sawtooth', -7], ['triangle', 7]]) {
        const osc = ctx.createOscillator();
        osc.type = type;
        osc.frequency.setValueAtTime(midiToFreq(ev.midi), t);
        osc.detune.setValueAtTime(detune, t);
        osc.connect(gain);
        osc.start(t);
        osc.stop(end);
      }
    }
  },
};
