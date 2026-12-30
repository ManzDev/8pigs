import { midiToFreq } from '../music/theory.js';

// Software chiptune renderer: 4-bit stepped envelopes, 2-level pulses, 4-bit wave tables
// and 1-bit LFSR noise, written sample by sample into mono AudioBuffers.

export function createSongTrack(ctx, song) {
  const frames = Math.max(1, Math.ceil((song.totalBeats * song.spb + 0.6) * ctx.sampleRate));
  const buffer = ctx.createBuffer(1, frames, ctx.sampleRate);
  return { buffer, data: buffer.getChannelData(0), sr: ctx.sampleRate };
}

export function playTrack(ctx, out, track) {
  const source = ctx.createBufferSource();
  source.buffer = track.buffer;
  source.connect(out);
  source.start(0);
}

// 32-step, 4-bit quantized wave channel table.
export function waveTable(shape) {
  const table = new Float32Array(32);
  for (let i = 0; i < 32; i++) {
    const v = shape((i + 0.5) / 32);
    table[i] = Math.round(Math.max(-1, Math.min(1, v)) * 7) / 7;
  }
  return table;
}

function peakLevel(gain, vel) {
  return Math.min(15, Math.max(1, Math.round(gain * (vel ?? 1) * 15)));
}

export function addTone(track, song, ev, opts = {}) {
  const { sr, data } = track;
  const start = Math.floor(ev.beat * song.spb * sr);
  const dur = ev.seconds ?? (ev.dur ?? 0.25) * song.spb * (opts.gate ?? 0.94);
  const count = Math.min(data.length - start, Math.ceil(dur * sr));
  if (count <= 0) return;
  const base = ev.hz ?? midiToFreq(ev.midi);
  const slideTo = ev.slideTo ?? base;
  const slideTime = ev.slideTime ?? 0.08;
  const peak = peakLevel(opts.gain ?? 0.25, ev.vel);
  const decay = opts.decay ?? 0.04;
  const duty = typeof opts.duty === 'function' ? opts.duty(ev) : opts.duty ?? 0.5;
  const wave = opts.wave ?? null;
  const vib = opts.vibrato ?? 0;
  const vibRate = opts.vibratoRate ?? 6;
  const holdStep = Math.max(1, Math.round(sr / 64));
  let phase = 0;
  let vibMul = 1;
  for (let i = 0; i < count; i++) {
    const t = i / sr;
    if (i % holdStep === 0) vibMul = vib ? Math.pow(2, (vib * Math.sin(2 * Math.PI * vibRate * t)) / 12) : 1;
    const freq = (base + (slideTo - base) * Math.min(1, t / slideTime)) * vibMul;
    phase += freq / sr;
    const p = phase - Math.floor(phase);
    const sample = wave ? wave[Math.min(31, Math.floor(p * 32))] : p < duty ? 1 - duty : -duty;
    const amp = Math.max(0, peak - Math.floor(t / decay)) / 15;
    data[start + i] += sample * amp;
  }
}

export function addNoise(track, song, ev, opts = {}) {
  const { sr, data } = track;
  const start = Math.floor(ev.beat * song.spb * sr);
  const dur = ev.seconds ?? 0.1;
  const count = Math.min(data.length - start, Math.ceil(dur * sr));
  if (count <= 0) return;
  const peak = peakLevel(opts.gain ?? 0.3, ev.vel);
  const decay = opts.decay ?? 0.02;
  const clock = opts.clock ?? 8000;
  const short = opts.short ?? false;
  let lfsr = ((Math.floor(ev.beat * 7919) + 1) & 0x7fff) || 1;
  let acc = 0;
  let sample = (lfsr & 1) ? 1 : -1;
  for (let i = 0; i < count; i++) {
    acc += clock / sr;
    while (acc >= 1) {
      acc -= 1;
      const bit = (lfsr ^ (lfsr >> 1)) & 1;
      lfsr = (lfsr >> 1) | (bit << 14);
      if (short) lfsr = (lfsr & ~0x40) | (bit << 6);
      sample = (lfsr & 1) ? 1 : -1;
    }
    const amp = Math.max(0, peak - Math.floor(i / sr / decay)) / 15;
    data[start + i] += sample * amp;
  }
}
