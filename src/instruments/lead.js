import { addTone, createSongTrack, playTrack } from '../audio/chip.js';
import { degreeToMidi } from '../music/theory.js';
import { rootDegree, snapDegree, stepDegree } from '../music/melody.js';
import { pick, randInt } from '../music/rng.js';

// Each cell is [16th-step, length in 16th steps] for one bar. Lead answers the vocal phrases.
const RHYTHMS = [
  [[0, 2], [2, 2], [4, 4], [8, 2], [10, 2], [12, 4]],
  [[0, 3], [3, 1], [4, 2], [6, 2], [8, 4], [12, 2], [14, 2]],
  [[0, 4], [4, 2], [6, 2], [8, 2], [10, 2], [12, 4]],
  [[0, 2], [2, 1], [3, 1], [4, 4], [8, 2], [10, 1], [11, 1], [12, 4]],
  [[0, 6], [6, 2], [8, 4], [12, 4]],
  [[0, 2], [2, 2], [4, 4], [10, 2], [12, 4]],
  [[0, 3], [4, 4], [8, 2], [10, 2], [12, 4]],
  [[0, 1], [1, 1], [2, 2], [4, 4], [8, 2], [10, 2], [12, 4]],
  [[0, 2], [2, 2], [4, 2], [6, 2], [8, 4], [12, 2], [14, 2]],
  [[0, 4], [6, 2], [8, 2], [10, 2], [12, 4]],
  [[0, 2], [2, 2], [5, 3], [8, 4], [12, 4]],
  [[0, 3], [3, 1], [4, 1], [5, 1], [6, 2], [8, 2], [10, 2], [12, 4]],
  [[0, 2], [4, 2], [6, 2], [8, 2], [10, 2], [12, 2], [14, 2]],
  [[0, 4], [4, 2], [6, 2], [8, 1], [9, 1], [10, 2], [12, 4]],
  [[0, 2], [2, 2], [4, 6], [10, 2], [12, 2], [14, 2]],
  [[0, 5], [6, 2], [8, 4], [12, 4]],
];

function addBar(events, ctx, bar, rhythm, prev, rng, resolve, range, contour, style) {
  const chord = ctx.progression[bar];
  const [min, max] = range;
  let degree = prev;
  rhythm.forEach(([step, len], idx) => {
    const strong = step === 0 || step === 8 || len >= 4;
    const last = idx === rhythm.length - 1;
    if (last && resolve) degree = rootDegree(ctx, chord, degree, min, max);
    else if (strong) degree = snapDegree(ctx, chord, degree, min, max, rng, contour.drift);
    else degree = stepDegree(degree, min, max, rng, contour);
    events.push({
      beat: bar * 4 + step * 0.25,
      dur: len * 0.25 * 0.9,
      midi: degreeToMidi(ctx.rootPc, ctx.intervals, degree, 3),
      vel: strong ? 0.95 : 0.8,
      style,
    });
  });
  return degree;
}

export default {
  id: 'lead',
  name: 'LEAD',
  role: 'Melodía principal',
  color: '#4d7cff',
  pan: 0,
  volume: 0.64,

  generate(ctx, rng) {
    const min = randInt(rng, 4, 7);
    const range = [min, min + randInt(rng, 5, 8)];
    const contour = {
      drift: pick(rng, [0.2, 0.35, 0.5, 0.65]),
      leap: pick(rng, [0.08, 0.16, 0.26, 0.36]),
      bias: pick(rng, [-0.35, -0.15, 0, 0.15, 0.35]),
    };
    const style = {
      duty: pick(rng, [0.125, 0.25, 0.5]),
      gain: pick(rng, [0.32, 0.4, 0.46]),
      decay: pick(rng, [0.1, 0.18, 0.3]),
      vibrato: pick(rng, [0, 0.25, 0.45]),
      vibratoRate: pick(rng, [5.2, 6.5, 7.5]),
      gate: pick(rng, [0.82, 0.92, 0.98]),
    };
    const events = [];
    let prev = randInt(rng, range[0], range[1]);
    const motifs = [0, 1, 2, 3].map(() => pick(rng, RHYTHMS));
    for (let block = 0; block * 4 < ctx.bars; block++) {
      const callBar = block * 4;
      const responseBar = callBar + 3;
      prev = addBar(events, ctx, callBar, pick(rng, motifs), prev, rng, false, range, contour, style);
      if (responseBar < ctx.bars) prev = addBar(events, ctx, responseBar, pick(rng, motifs), prev, rng, true, range, contour, style);
    }
    return events.sort((a, b) => a.beat - b.beat);
  },

  render(ctx, out, song, events) {
    const track = createSongTrack(ctx, song);
    for (const ev of events) {
      const st = ev.style;
      addTone(track, song, ev, {
        duty: st.duty, gain: st.gain, decay: st.decay, vibrato: st.vibrato,
        vibratoRate: st.vibratoRate, gate: st.gate,
      });
    }
    playTrack(ctx, out, track);
  },
};
