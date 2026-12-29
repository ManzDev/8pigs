import { degreeToMidi } from '../music/theory.js';
import { rootDegree, snapDegree, stepDegree } from '../music/melody.js';
import { pick } from '../music/rng.js';
import { renderVocals, VOWELS } from './vocalsRender.js';

const MIN = 5;
const MAX = 12;
const VOWEL_NAMES = Object.keys(VOWELS);

// Two-bar vocal phrases in 16th steps. Vocals sing bars 1-2 of every 4-bar block.
const CELLS = [
  [[0, 6], [6, 2], [8, 4], [14, 2], [16, 6], [22, 2], [24, 8]],
  [[0, 4], [4, 2], [6, 2], [8, 6], [16, 4], [20, 4], [24, 8]],
  [[0, 8], [8, 4], [12, 4], [16, 2], [18, 2], [20, 8], [28, 4]],
  [[0, 4], [4, 4], [10, 2], [12, 4], [16, 6], [22, 2], [24, 8]],
  [[0, 6], [8, 2], [10, 4], [16, 4], [20, 2], [22, 2], [24, 8]],
];

function addPhrase(events, ctx, startBar, rng) {
  const cell = pick(rng, CELLS);
  const vowel = pick(rng, VOWEL_NAMES);
  const phraseBeat = startBar * 4;
  let degree = 8 + Math.floor(rng() * 3);
  cell.forEach(([step, len], idx) => {
    const beat = phraseBeat + step * 0.25;
    const chord = ctx.progression[Math.floor(beat / 4)];
    if (idx === cell.length - 1) degree = rootDegree(ctx, chord, degree, MIN, MAX);
    else if (len >= 4 || step % 16 === 0) degree = snapDegree(ctx, chord, degree, MIN, MAX, rng, 0.25);
    else degree = stepDegree(degree, MIN, MAX, rng);
    events.push({
      beat,
      dur: len * 0.25 * 0.94,
      midi: degreeToMidi(ctx.rootPc, ctx.intervals, degree, 3),
      vel: len >= 4 ? 0.95 : 0.8,
      vowel,
    });
  });
}

export default {
  id: 'vocals',
  name: 'VOCALS',
  role: 'Voz formante · respuesta',
  color: '#ff4fd8',
  pan: 0.12,
  volume: 0.6,

  generate(ctx, rng) {
    const events = [];
    for (let block = 0; block * 4 < ctx.bars; block++) {
      const startBar = block * 4 + 1;
      if (startBar < ctx.bars) addPhrase(events, ctx, startBar, rng);
    }
    return events;
  },

  render(ctx, out, song, events) {
    renderVocals(ctx, out, song, events);
  },
};
