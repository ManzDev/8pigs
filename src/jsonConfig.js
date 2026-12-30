import { sanitizePatterns } from './music/patterns.js';
import { sanitizeSong } from './storage.js';
import { clamp } from './utils/format.js';

export function buildConfig(state) {
  return {
    version: 1,
    song: { ...state.song },
    channels: state.channels.map(({ id, seed, volume, muted }) => ({ id, seed, volume, muted })),
    patterns: {
      count: state.patterns.count,
      masks: state.patterns.masks.map((mask) => [...mask]),
    },
  };
}

export function parseConfig(text, state) {
  let raw;
  try {
    raw = JSON.parse(text);
  } catch {
    throw new Error('JSON NO VÁLIDO');
  }
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) throw new Error('JSON NO VÁLIDO');
  if (!raw.song && !raw.channels && !raw.patterns) throw new Error('FALTA CONFIGURACIÓN');
  const song = raw.song ? sanitizeSong(raw.song) : { ...state.song };
  const channels = state.channels.map((current) => {
    const found = Array.isArray(raw.channels)
      ? raw.channels.find((item) => item && item.id === current.id)
      : null;
    if (!found) return { ...current };
    const seed = typeof found.seed === 'string' && found.seed.trim()
      ? found.seed.trim().slice(0, 16)
      : current.seed;
    const volume = Number.isFinite(Number(found.volume))
      ? clamp(Number(found.volume), 0, 1)
      : current.volume;
    return { id: current.id, seed, volume, muted: Boolean(found.muted), twitchUser: '' };
  });
  const patterns = sanitizePatterns(raw.patterns ?? state.patterns);
  return { song, channels, patterns };
}
