import { addNoise, addTone, waveTable } from '../audio/chip.js';
import { midiToFreq } from '../music/theory.js';

// Game Boy wave channel timbre for pitched percussion.
const TRI_WAVE = waveTable((p) => 1 - 4 * Math.abs(p - 0.5));

export function addKick(track, song, ev) {
  const { beat, vel } = ev;
  addTone(track, song, { beat, hz: 180, slideTo: 42, slideTime: 0.06, seconds: 0.14, vel }, { wave: TRI_WAVE, gain: 0.6, decay: 0.025 });
  addNoise(track, song, { beat, seconds: 0.015, vel }, { clock: 7000, gain: 0.22, decay: 0.006, short: true });
}

export function addSnare(track, song, ev) {
  const { beat, vel } = ev;
  addNoise(track, song, { beat, seconds: 0.16, vel }, { clock: 6500, gain: 0.5, decay: 0.018 });
  addTone(track, song, { beat, hz: 240, slideTo: 120, slideTime: 0.05, seconds: 0.06, vel }, { wave: TRI_WAVE, gain: 0.25, decay: 0.02 });
}

export function addTom(track, song, ev) {
  const hz = midiToFreq(ev.note);
  addTone(track, song, { beat: ev.beat, hz, slideTo: hz * 0.55, slideTime: 0.07, seconds: 0.13, vel: ev.vel }, { wave: TRI_WAVE, gain: 0.5, decay: 0.03 });
}

export function addCrash(track, song, ev) {
  addNoise(track, song, { beat: ev.beat, seconds: 0.6, vel: ev.vel }, { clock: 11000, gain: 0.34, decay: 0.075, short: true });
}
