import { ampEnvelope, pulseWave } from '../audio/dsp.js';
import { midiToFreq } from '../music/theory.js';

export const VOWELS = {
  aah: [[800, 5], [1180, 7]],
  ooh: [[420, 5], [820, 7]],
  eeh: [[480, 5], [1750, 8]],
};

export function renderVocals(ctx, out, song, events) {
  const spb = 60 / song.bpm;
  let prevEnd = -1;
  let prevFreq = null;
  for (const ev of events) {
    const t = ev.beat * spb;
    const dur = ev.dur * spb;
    const end = t + dur + 0.2;
    const freq = midiToFreq(ev.midi);
    const gain = ctx.createGain();
    ampEnvelope(gain.gain, t, dur, 0.42 * ev.vel, { a: 0.045, d: 0.12, s: 0.82, r: 0.11 });
    const lowpass = ctx.createBiquadFilter();
    lowpass.type = 'lowpass';
    lowpass.frequency.value = 3200;
    gain.connect(lowpass).connect(out);
    for (const [formant, q] of VOWELS[ev.vowel]) {
      const bandpass = ctx.createBiquadFilter();
      bandpass.type = 'bandpass';
      bandpass.frequency.value = formant;
      bandpass.Q.value = q;
      const formantGain = ctx.createGain();
      formantGain.gain.value = 0.55;
      gain.connect(bandpass).connect(formantGain).connect(out);
    }
    const osc = ctx.createOscillator();
    osc.setPeriodicWave(pulseWave(ctx, 0.25));
    if (prevFreq && t - prevEnd < 0.2 * spb) {
      osc.frequency.setValueAtTime(prevFreq, t);
      osc.frequency.exponentialRampToValueAtTime(freq, t + Math.min(0.05, dur * 0.4));
    } else {
      osc.frequency.setValueAtTime(freq, t);
    }
    osc.connect(gain);
    const lfo = ctx.createOscillator();
    const depth = ctx.createGain();
    lfo.frequency.value = 5.8;
    depth.gain.setValueAtTime(0, t);
    depth.gain.linearRampToValueAtTime(9, t + 0.18);
    lfo.connect(depth).connect(osc.detune);
    osc.start(t);
    lfo.start(t);
    osc.stop(end);
    lfo.stop(end);
    prevEnd = t + dur;
    prevFreq = freq;
  }
}
