import { ampEnvelope, pulseWave } from '../audio/dsp.js';
import { degreeToMidi, midiToFreq } from '../music/theory.js';

// Each step is [16th-step, semitone offset from chord root, length in 16th steps].
const PATTERNS = [
  [[0, 0, 2], [2, 0, 2], [3, 12, 1], [4, 0, 2], [6, 0, 2], [8, 0, 2], [10, 0, 2], [11, 7, 1], [12, 0, 2], [14, 7, 2]],
  [[0, 0, 3], [3, 0, 1], [4, 7, 2], [6, 0, 2], [8, 0, 2], [10, 12, 1], [11, 0, 1], [12, 7, 2], [14, 0, 2]],
  [[0, 0, 2], [2, 0, 2], [4, 0, 2], [6, 0, 2], [8, 0, 2], [10, 0, 2], [12, 0, 2], [14, 7, 2]],
  [[0, 0, 4], [4, 0, 2], [6, 0, 2], [8, 0, 4], [12, 7, 2], [14, 12, 2]],
  [[0, 0, 3], [3, 7, 1], [4, 0, 2], [6, 12, 2], [8, 0, 2], [10, 7, 2], [12, 0, 3], [15, 7, 1]],
];
const TURNAROUND = [[0, 0, 2], [2, 0, 2], [4, 7, 2], [6, 0, 2], [8, 12, 2], [10, 0, 2], [12, 0, 2], [14, 7, 2]];

export default {
  id: 'bass',
  name: 'BASS',
  role: 'Bajo pulsante',
  color: '#ff7a1a',
  pan: 0,
  volume: 0.82,

  generate(ctx, rng) {
    const main = PATTERNS[Math.floor(rng() * PATTERNS.length)];
    const alternate = rng() < 0.65 ? PATTERNS[Math.floor(rng() * PATTERNS.length)] : main;
    const events = [];
    for (let bar = 0; bar < ctx.bars; bar++) {
      const chord = ctx.progression[bar];
      const fifth = degreeToMidi(ctx.rootPc, ctx.intervals, chord.degree + 4, 2) - chord.root;
      const pattern = bar % 4 === 3 ? TURNAROUND : bar % 2 === 1 ? alternate : main;
      const base = bar * 4;
      for (const [step, offset, len] of pattern) {
        events.push({
          beat: base + step * 0.25,
          dur: len * 0.25 * 0.82,
          midi: chord.root + (offset === 7 ? fifth : offset),
          vel: step % 4 === 0 ? 1 : 0.8,
        });
      }
    }
    return events;
  },

  render(ctx, out, song, events) {
    const spb = 60 / song.bpm;
    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = 1400;
    filter.Q.value = 1.2;
    filter.connect(out);
    for (const ev of events) {
      const t = ev.beat * spb;
      const dur = ev.dur * spb;
      const end = t + dur + 0.08;
      const freq = midiToFreq(ev.midi);
      const gain = ctx.createGain();
      ampEnvelope(gain.gain, t, dur, 0.34 * ev.vel, { a: 0.006, d: 0.05, s: 0.72, r: 0.035 });
      gain.connect(filter);
      for (const [type, level] of [[pulseWave(ctx, 0.25), 1], ['triangle', 0.55]]) {
        const osc = ctx.createOscillator();
        if (typeof type === 'string') osc.type = type;
        else osc.setPeriodicWave(type);
        osc.frequency.setValueAtTime(freq, t);
        const levelGain = ctx.createGain();
        levelGain.gain.value = level;
        osc.connect(levelGain).connect(gain);
        osc.start(t);
        osc.stop(end);
      }
    }
  },
};
