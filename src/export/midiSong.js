import { generateArrangement } from '../music/song.js';

const CHANNELS = { bass: 0, synth: 1, pad: 2, lead: 3, vocals: 4 };
const PROGRAMS = { bass: 38, synth: 80, pad: 88, lead: 81, vocals: 85 };
const DRUM_CHANNEL = 9;

const clamp = (value, min, max) => Math.max(min, Math.min(max, value));

function isActive(part) {
  return Boolean(part && part.events.length && !part.channel.muted && part.channel.volume > 0);
}

function melodicNotes(part, masks, totalBeats) {
  const notes = [];
  for (let p = 0; p < masks.length; p++) {
    if (!masks[p].includes(part.instrument.id)) continue;
    const offset = p * totalBeats;
    for (const ev of part.events) {
      if (!Number.isFinite(ev.midi)) continue;
      notes.push({
        beat: offset + ev.beat,
        dur: ev.dur ?? 0.25,
        midi: clamp(ev.midi, 0, 127),
        vel: clamp(ev.vel ?? 0.8, 0.05, 1),
      });
    }
  }
  return notes;
}

function drumPitch(id, ev) {
  if (id === 'hihat') return ev.open ? 46 : 42;
  if (ev.type === 'kick') return 36;
  if (ev.type === 'snare') return 38;
  if (ev.type === 'crash') return 49;
  if (ev.type === 'tom') {
    return Number.isFinite(ev.note) ? clamp(Math.round(ev.note) - 9, 41, 50) : 45;
  }
  return 39;
}

function drumNotes(part, masks, totalBeats, scale) {
  const notes = [];
  for (let p = 0; p < masks.length; p++) {
    if (!masks[p].includes(part.instrument.id)) continue;
    const offset = p * totalBeats;
    for (const ev of part.events) {
      const open = part.instrument.id === 'hihat' && ev.open;
      notes.push({
        beat: offset + ev.beat,
        dur: open ? 0.25 : 0.1,
        midi: drumPitch(part.instrument.id, ev),
        vel: clamp((ev.vel ?? 0.8) * scale, 0.05, 1),
      });
    }
  }
  return notes;
}

function percussionTrack(parts, masks, totalBeats) {
  const usable = parts.filter((part) => (
    (part.instrument.id === 'drums' || part.instrument.id === 'hihat') && isActive(part)
  ));
  if (!usable.length) return null;
  const volume = Math.max(...usable.map((part) => part.channel.volume));
  const notes = usable.flatMap((part) => (
    drumNotes(part, masks, totalBeats, part.channel.volume / volume)
  ));
  return notes.length ? { name: 'DRUMS', channel: DRUM_CHANNEL, volume, pan: 0, notes } : null;
}

export function buildMidiSong(song, channels, patterns) {
  const { ctx, parts } = generateArrangement(song, channels);
  const masks = patterns.masks;
  const tracks = [];
  const percussion = percussionTrack(parts, masks, ctx.totalBeats);
  if (percussion) tracks.push(percussion);
  for (const [id, channel] of Object.entries(CHANNELS)) {
    const part = parts.find((item) => item.instrument.id === id);
    if (!isActive(part)) continue;
    const notes = melodicNotes(part, masks, ctx.totalBeats);
    if (!notes.length) continue;
    tracks.push({
      name: part.instrument.name,
      channel,
      program: PROGRAMS[id],
      volume: part.channel.volume,
      pan: part.instrument.pan ?? 0,
      notes,
    });
  }
  return { bpm: song.bpm, tracks };
}
