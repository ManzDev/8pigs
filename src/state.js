import { DEFAULTS } from './config.js';
import instruments from './instruments/index.js';
import { randomSeed } from './music/rng.js';
import { loadSavedState, saveState } from './storage.js';

export function createState() {
  const saved = loadSavedState();
  const savedChannels = new Map((saved?.channels ?? []).map((channel) => [channel.id, channel]));
  return {
    version: 1,
    song: { ...(saved?.song ?? DEFAULTS.song) },
    channels: instruments.map((instrument) => {
      const previous = savedChannels.get(instrument.id);
      return {
        id: instrument.id,
        seed: previous?.seed || randomSeed(),
        volume: previous?.volume ?? instrument.volume,
        muted: previous?.muted ?? false,
      };
    }),
    masterVolume: saved?.masterVolume ?? DEFAULTS.masterVolume,
    loop: saved?.loop ?? DEFAULTS.loop,
  };
}

export function rerollAll(state) {
  state.channels.forEach((channel) => {
    channel.seed = randomSeed();
  });
}

export function rerollChannel(state, id) {
  const channel = state.channels.find((item) => item.id === id);
  if (channel) channel.seed = randomSeed();
}

export { saveState };
