import { ampEnvelope, noise } from '../audio/dsp.js';
import { midiToFreq } from '../music/theory.js';

export function kick(ctx, out, t, vel) {
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = 'triangle';
  osc.frequency.setValueAtTime(165, t);
  osc.frequency.exponentialRampToValueAtTime(48, t + 0.1);
  ampEnvelope(gain.gain, t, 0.2, 0.92 * vel, { a: 0.002, d: 0.15, s: 0.025, r: 0.025 });
  osc.connect(gain).connect(out);
  osc.start(t);
  osc.stop(t + 0.27);
  const click = noise(ctx);
  const clickGain = ctx.createGain();
  const highpass = ctx.createBiquadFilter();
  highpass.type = 'highpass';
  highpass.frequency.value = 900;
  ampEnvelope(clickGain.gain, t, 0.012, 0.2 * vel, { a: 0.001, d: 0.01, s: 0.02, r: 0.012 });
  click.connect(highpass).connect(clickGain).connect(out);
  click.start(t, (t * 0.37) % 2);
  click.stop(t + 0.05);
}

export function snare(ctx, out, t, vel) {
  const src = noise(ctx);
  const highpass = ctx.createBiquadFilter();
  highpass.type = 'highpass';
  highpass.frequency.value = 1350;
  const gain = ctx.createGain();
  ampEnvelope(gain.gain, t, 0.18, 0.55 * vel, { a: 0.001, d: 0.1, s: 0.12, r: 0.035 });
  src.connect(highpass).connect(gain).connect(out);
  src.start(t, (t * 0.91) % 2);
  src.stop(t + 0.28);
  const body = ctx.createOscillator();
  const bodyGain = ctx.createGain();
  body.type = 'triangle';
  body.frequency.setValueAtTime(225, t);
  body.frequency.exponentialRampToValueAtTime(125, t + 0.07);
  ampEnvelope(bodyGain.gain, t, 0.09, 0.32 * vel, { a: 0.001, d: 0.06, s: 0.08, r: 0.025 });
  body.connect(bodyGain).connect(out);
  body.start(t);
  body.stop(t + 0.17);
}

export function tom(ctx, out, t, vel, note) {
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  const freq = midiToFreq(note);
  osc.type = 'triangle';
  osc.frequency.setValueAtTime(freq, t);
  osc.frequency.exponentialRampToValueAtTime(freq * 0.58, t + 0.14);
  ampEnvelope(gain.gain, t, 0.16, 0.5 * vel, { a: 0.002, d: 0.12, s: 0.05, r: 0.04 });
  osc.connect(gain).connect(out);
  osc.start(t);
  osc.stop(t + 0.26);
}

export function crash(ctx, out, t, vel) {
  const src = noise(ctx);
  const highpass = ctx.createBiquadFilter();
  highpass.type = 'highpass';
  highpass.frequency.value = 4800;
  const gain = ctx.createGain();
  ampEnvelope(gain.gain, t, 0.7, 0.28 * vel, { a: 0.002, d: 0.5, s: 0.12, r: 0.25 });
  src.connect(highpass).connect(gain).connect(out);
  src.start(t, 0.15);
  src.stop(t + 1);
}
