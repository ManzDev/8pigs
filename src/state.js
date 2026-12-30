import { BARS_OPTIONS, BPM_RANGE, DEFAULTS, KEYS, SCALES } from './config.js';
import instruments from './instruments/index.js';
import { sanitizePatterns } from './music/patterns.js';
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
        twitchUser: previous?.twitchUser ?? '',
      };
    }),
    masterVolume: saved?.masterVolume ?? DEFAULTS.masterVolume,
    loop: saved?.loop ?? DEFAULTS.loop,
    fullLoop: saved?.fullLoop ?? false,
    instrumentsCollapsed: saved?.instrumentsCollapsed ?? false,
    patterns: sanitizePatterns(saved?.patterns),
    twitch: saved?.twitch ?? { enabled: false, channel: 'manzdev', users: [] },
  };
}

export function rerollAll(state) {
  state.channels.forEach((channel) => {
    channel.seed = randomSeed();
    channel.twitchUser = '';
  });
}

function pickOther(values, current) {
  const pool = values.filter((value) => value !== current);
  return pool[Math.floor(Math.random() * pool.length)];
}

export function randomizeSong(state) {
  const { song } = state;
  const bpmPool = [];
  for (let bpm = BPM_RANGE.min; bpm <= BPM_RANGE.max; bpm++) {
    if (bpm !== song.bpm) bpmPool.push(bpm);
  }
  song.bpm = pickOther(bpmPool, song.bpm);
  song.key = pickOther(KEYS, song.key);
  song.scale = pickOther(SCALES.map((scale) => scale.id), song.scale);
  song.bars = pickOther(BARS_OPTIONS, song.bars);
}

export function rerollChannel(state, id) {
  const channel = state.channels.find((item) => item.id === id);
  if (!channel) return;
  channel.seed = randomSeed();
  channel.twitchUser = '';
}

export { saveState };
