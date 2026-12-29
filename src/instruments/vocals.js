import { degreeToMidi } from '../music/theory.js';
import { rootDegree, snapDegree, stepDegree } from '../music/melody.js';
import { pick, randInt } from '../music/rng.js';
import { renderVocals, VOWELS } from './vocalsRender.js';

const VOWEL_NAMES = Object.keys(VOWELS);

// Two-bar vocal phrases in 16th steps. Vocals sing bars 1-2 of every 4-bar block.
const CELLS = [
  [[0, 6], [6, 2], [8, 4], [14, 2], [16, 6], [22, 2], [24, 8]],
  [[0, 4], [4, 2], [6, 2], [8, 6], [16, 4], [20, 4], [24, 8]],
  [[0, 8], [8, 4], [12, 4], [16, 2], [18, 2], [20, 8], [28, 4]],
  [[0, 4], [4, 4], [10, 2], [12, 4], [16, 6], [22, 2], [24, 8]],
  [[0, 6], [8, 2], [10, 4], [16, 4], [20, 2], [22, 2], [24, 8]],
  [[0, 2], [2, 2], [4, 4], [10, 2], [12, 4], [16, 6], [22, 2], [24, 8]],
  [[0, 4], [4, 2], [6, 2], [10, 2], [12, 4], [18, 2], [20, 4], [24, 8]],
  [[0, 6], [6, 2], [8, 2], [10, 2], [12, 4], [16, 4], [20, 4], [24, 8]],
  [[0, 3], [3, 3], [6, 2], [8, 4], [12, 4], [16, 6], [24, 8]],
  [[0, 4], [4, 4], [8, 4], [12, 4], [16, 4], [20, 4], [24, 8]],
  [[0, 2], [2, 2], [4, 2], [6, 2], [8, 6], [16, 4], [22, 2], [24, 8]],
  [[0, 6], [8, 2], [10, 2], [12, 4], [18, 2], [20, 4], [26, 2], [28, 4]],
];

function addPhrase(events, ctx, startBar, rng, range, contour, style) {
  const cell = pick(rng, CELLS);
  const vowels = [pick(rng, VOWEL_NAMES), pick(rng, VOWEL_NAMES), pick(rng, VOWEL_NAMES)];
  const phraseBeat = startBar * 4;
  const [min, max] = range;
  let degree = randInt(rng, min, max);
  cell.forEach(([step, len], idx) => {
    const beat = phraseBeat + step * 0.25;
    const chord = ctx.progression[Math.floor(beat / 4)];
    if (idx === cell.length - 1) degree = rootDegree(ctx, chord, degree, min, max);
    else if (len >= 4 || step % 16 === 0) degree = snapDegree(ctx, chord, degree, min, max, rng, contour.drift);
    else degree = stepDegree(degree, min, max, rng, contour);
    events.push({
      beat,
      dur: len * 0.25 * 0.94,
      midi: degreeToMidi(ctx.rootPc, ctx.intervals, degree, 3),
      vel: len >= 4 ? 0.95 : 0.8,
      vowel: vowels[idx % vowels.length],
      style,
    });
  });
}

export default {
  id: 'vocals',
  name: 'VOCALS',
  role: 'Voz formante · respuesta',
  color: '#ff4fd8',
  pan: 0,
  volume: 0.6,

  generate(ctx, rng) {
    const min = randInt(rng, 3, 6);
    const range = [min, min + randInt(rng, 5, 8)];
    const contour = {
      drift: pick(rng, [0.15, 0.25, 0.4, 0.55]),
      leap: pick(rng, [0.06, 0.12, 0.22, 0.32]),
      bias: pick(rng, [-0.3, 0, 0.3]),
    };
    const style = {
      gain: pick(rng, [0.32, 0.4, 0.46]),
      decay: pick(rng, [0.1, 0.14, 0.22]),
      vibrato: pick(rng, [0.25, 0.4, 0.55]),
      vibratoRate: pick(rng, [5.5, 6.2, 7.2]),
      gate: pick(rng, [0.86, 0.94, 0.99]),
    };
    const events = [];
    for (let block = 0; block * 4 < ctx.bars; block++) {
      const startBar = block * 4 + 1;
      if (startBar < ctx.bars) addPhrase(events, ctx, startBar, rng, range, contour, style);
    }
    return events.sort((a, b) => a.beat - b.beat);
  },

  render(ctx, out, song, events) {
    renderVocals(ctx, out, song, events);
  },
};
