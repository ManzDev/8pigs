import { addTone, createSongTrack, playTrack } from '../audio/chip.js';

// Each vowel is a pulse-width duty cycle: the classic Game Boy way to fake a voice.
export const VOWELS = {
  aah: 0.5,
  ooh: 0.25,
  eeh: 0.125,
};

export function renderVocals(ctx, out, song, events) {
  const track = createSongTrack(ctx, song);
  for (const ev of events) {
    const st = ev.style ?? {};
    addTone(track, song, ev, {
      duty: VOWELS[ev.vowel] ?? 0.25,
      gain: st.gain ?? 0.4,
      decay: st.decay ?? 0.14,
      vibrato: st.vibrato ?? 0.4,
      vibratoRate: st.vibratoRate ?? 6.2,
      gate: st.gate ?? 0.94,
    });
  }
  playTrack(ctx, out, track);
}
