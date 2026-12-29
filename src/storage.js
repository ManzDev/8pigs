import { BARS_OPTIONS, BPM_RANGE, DEFAULTS, KEYS, SCALES, STORAGE_KEY } from './config.js';
import { clamp } from './utils/format.js';

export function sanitizeSong(raw = {}) {
  const bpm = Math.round(Number(raw.bpm));
  return {
    bpm: Number.isFinite(bpm) ? clamp(bpm, BPM_RANGE.min, BPM_RANGE.max) : DEFAULTS.song.bpm,
    key: KEYS.includes(raw.key) ? raw.key : DEFAULTS.song.key,
    scale: SCALES.some((s) => s.id === raw.scale) ? raw.scale : DEFAULTS.song.scale,
    bars: BARS_OPTIONS.includes(Number(raw.bars)) ? Number(raw.bars) : DEFAULTS.song.bars,
  };
}

export function loadSavedState() {
  try {
    const raw = JSON.parse(localStorage.getItem(STORAGE_KEY));
    if (!raw || raw.version !== 1) return null;
    const channels = Array.isArray(raw.channels)
      ? raw.channels
          .filter((c) => c && typeof c.id === 'string')
          .map((c) => ({
            id: c.id,
            seed: typeof c.seed === 'string' ? c.seed.slice(0, 16) : '',
            volume: Number.isFinite(Number(c.volume)) ? clamp(Number(c.volume), 0, 1) : undefined,
            muted: Boolean(c.muted),
          }))
      : [];
    const master = Number(raw.masterVolume);
    return {
      song: sanitizeSong(raw.song),
      channels,
      masterVolume: Number.isFinite(master) ? clamp(master, 0, 1) : DEFAULTS.masterVolume,
      loop: Boolean(raw.loop),
    };
  } catch {
    return null;
  }
}

export function saveState(state) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    /* storage unavailable: keep playing */
  }
}
