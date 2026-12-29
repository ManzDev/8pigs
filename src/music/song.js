import instruments from '../instruments/index.js';
import { SCALES, KEYS } from '../config.js';
import { createRng, hashString } from './rng.js';
import { buildProgression } from './theory.js';

export function getScale(id) {
  return SCALES.find((scale) => scale.id === id) ?? SCALES[0];
}

export function buildSongContext(song, channels) {
  const scale = getScale(song.scale);
  const rootPc = Math.max(0, KEYS.indexOf(song.key));
  const signature = `${song.key}:${song.scale}:${song.bars}:${channels.map((c) => c.seed).join('|')}`;
  const progression = buildProgression({
    rootPc,
    intervals: scale.intervals,
    scaleId: scale.id,
    bars: song.bars,
    rng: createRng(hashString(`8pigs:${signature}`)),
  });
  return {
    bpm: song.bpm,
    key: song.key,
    rootPc,
    scaleId: scale.id,
    scaleLabel: scale.label,
    intervals: scale.intervals,
    bars: song.bars,
    beatsPerBar: 4,
    totalBeats: song.bars * 4,
    spb: 60 / song.bpm,
    progression,
    signature,
  };
}

export function generateArrangement(song, channels) {
  const ctx = buildSongContext(song, channels);
  const parts = instruments.map((instrument) => {
    const channel = channels.find((c) => c.id === instrument.id);
    const rng = createRng(hashString(`${ctx.signature}:${instrument.id}:${channel.seed}`));
    const events = instrument.generate(ctx, rng);
    return { instrument, channel, events };
  });
  return { ctx, parts };
}
