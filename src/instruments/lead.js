import { ampEnvelope, pulseWave } from '../audio/dsp.js';
import { degreeToMidi, midiToFreq } from '../music/theory.js';
import { rootDegree, snapDegree, stepDegree } from '../music/melody.js';
import { pick } from '../music/rng.js';

const MIN = 7;
const MAX = 14;

// Each cell is [16th-step, length in 16th steps] for one bar. Lead answers the vocal phrases.
const RHYTHMS = [
  [[0, 2], [2, 2], [4, 4], [8, 2], [10, 2], [12, 4]],
  [[0, 3], [3, 1], [4, 2], [6, 2], [8, 4], [12, 2], [14, 2]],
  [[0, 4], [4, 2], [6, 2], [8, 2], [10, 2], [12, 4]],
  [[0, 2], [2, 1], [3, 1], [4, 4], [8, 2], [10, 1], [11, 1], [12, 4]],
  [[0, 6], [6, 2], [8, 4], [12, 4]],
  [[0, 2], [2, 2], [4, 4], [10, 2], [12, 4]],
  [[0, 3], [4, 4], [8, 2], [10, 2], [12, 4]],
];

function addBar(events, ctx, bar, rhythm, prev, rng, resolve) {
  const chord = ctx.progression[bar];
  let degree = prev;
  rhythm.forEach(([step, len], idx) => {
    const strong = step === 0 || step === 8 || len >= 4;
    const last = idx === rhythm.length - 1;
    if (last && resolve) degree = rootDegree(ctx, chord, degree, MIN, MAX);
    else if (strong) degree = snapDegree(ctx, chord, degree, MIN, MAX, rng);
    else degree = stepDegree(degree, MIN, MAX, rng);
    events.push({
      beat: bar * 4 + step * 0.25,
      dur: len * 0.25 * 0.9,
      midi: degreeToMidi(ctx.rootPc, ctx.intervals, degree, 3),
      vel: strong ? 0.95 : 0.8,
    });
  });
  return degree;
}

export default {
  id: 'lead',
  name: 'LEAD',
  role: 'Melodía principal',
  color: '#4d7cff',
  pan: -0.08,
  volume: 0.64,

  generate(ctx, rng) {
    const events = [];
    let prev = 10;
    for (let block = 0; block * 4 < ctx.bars; block++) {
      const callBar = block * 4;
      const responseBar = callBar + 3;
      prev = addBar(events, ctx, callBar, pick(rng, RHYTHMS), prev, rng, false);
      if (responseBar < ctx.bars) prev = addBar(events, ctx, responseBar, pick(rng, RHYTHMS), prev, rng, true);
    }
    return events;
  },

  render(ctx, out, song, events) {
    const spb = 60 / song.bpm;
    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = 4800;
    filter.Q.value = 1.1;
    filter.connect(out);
    for (const ev of events) {
      const t = ev.beat * spb;
      const dur = ev.dur * spb;
      const end = t + dur + 0.14;
      const gain = ctx.createGain();
      ampEnvelope(gain.gain, t, dur, 0.24 * ev.vel, { a: 0.008, d: 0.09, s: 0.66, r: 0.06 });
      gain.connect(filter);
      const osc = ctx.createOscillator();
      osc.setPeriodicWave(pulseWave(ctx, 0.25));
      osc.frequency.setValueAtTime(midiToFreq(ev.midi), t);
      osc.connect(gain);
      const lfo = ctx.createOscillator();
      const depth = ctx.createGain();
      lfo.frequency.value = 5.6;
      depth.gain.setValueAtTime(0, t);
      depth.gain.linearRampToValueAtTime(7, t + 0.16);
      lfo.connect(depth).connect(osc.detune);
      osc.start(t);
      lfo.start(t);
      osc.stop(end);
      lfo.stop(end);
    }
  },
};
