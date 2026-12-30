import { BARS_OPTIONS, BPM_RANGE, DEFAULTS, KEYS, SCALES, STORAGE_KEY } from './config.js';
import { sanitizePatterns } from './music/patterns.js';
import { seedFromMessages } from './twitch/recorder.js';
import { DEFAULT_CHANNEL, normalizeChannel } from './twitch/channel.js';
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

function sanitizeUsers(raw) {
  if (!Array.isArray(raw)) return [];
  return raw.map((item) => {
    if (!item || typeof item !== 'object') return null;
    const nick = typeof item.nick === 'string' ? item.nick.trim().slice(0, 60) : '';
    const username = typeof item.username === 'string' ? item.username.trim().toLowerCase().slice(0, 60) : nick.toLowerCase();
    if (!nick || !username) return null;
    const messages = Array.isArray(item.messages)
      ? item.messages.filter((m) => typeof m === 'string').map((m) => m.slice(0, 500)).slice(0, 1000)
      : [];
    const seed = typeof item.seed === 'string' && /^[A-Za-z0-9]{1,16}$/.test(item.seed)
      ? item.seed
      : seedFromMessages(nick, messages);
    return { username, nick, messages, seed };
  }).filter(Boolean).slice(0, 500);
}

function sanitizeTwitch(raw) {
  return {
    enabled: Boolean(raw?.enabled),
    channel: normalizeChannel(raw?.channel ?? DEFAULT_CHANNEL),
    users: sanitizeUsers(raw?.users),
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
            twitchUser: typeof c.twitchUser === 'string' ? c.twitchUser.slice(0, 60) : '',
          }))
      : [];
    const master = Number(raw.masterVolume);
    return {
      song: sanitizeSong(raw.song),
      channels,
      masterVolume: Number.isFinite(master) ? clamp(master, 0, 1) : DEFAULTS.masterVolume,
      loop: Boolean(raw.loop),
      fullLoop: Boolean(raw.fullLoop),
      instrumentsCollapsed: Boolean(raw.instrumentsCollapsed),
      patterns: sanitizePatterns(raw.patterns),
      twitch: sanitizeTwitch(raw.twitch),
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
