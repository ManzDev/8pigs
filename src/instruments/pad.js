import { addTone, createSongTrack, playTrack } from '../audio/chip.js';

export default {
  id: 'pad',
  name: 'PAD',
  role: 'Colchón armónico',
  color: '#00d4ff',
  pan: 0,
  volume: 0.5,

  generate(ctx, rng) {
    const addSparkle = rng() < 0.6;
    const events = [];
    for (let bar = 0; bar < ctx.bars; bar++) {
      const chord = ctx.progression[bar];
      const beat = bar * 4;
      for (const tone of chord.tones) events.push({ beat, dur: 3.82, midi: tone + 12, vel: 0.8 });
      if (addSparkle) events.push({ beat, dur: 3.82, midi: chord.tones[0] + 24, vel: 0.3 });
    }
    return events;
  },

  render(ctx, out, song, events) {
    const track = createSongTrack(ctx, song);
    for (const ev of events) {
      addTone(track, song, ev, { duty: 0.125, gain: 0.16, decay: 1.2, gate: 0.98 });
    }
    playTrack(ctx, out, track);
  },
};
