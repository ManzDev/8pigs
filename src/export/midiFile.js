const PPQ = 480;

function ascii(text) {
  return Array.from(text, (char) => char.charCodeAt(0) & 0x7f);
}

function vlq(value) {
  const bytes = [value & 0x7f];
  let rest = value >> 7;
  while (rest > 0) {
    bytes.unshift((rest & 0x7f) | 0x80);
    rest >>= 7;
  }
  return bytes;
}

function meta(type, data) {
  return [0xff, type, ...vlq(data.length), ...data];
}

function chunk(id, body) {
  const size = body.length;
  return [
    ...ascii(id),
    (size >>> 24) & 0xff, (size >>> 16) & 0xff, (size >>> 8) & 0xff, size & 0xff,
    ...body,
  ];
}

function tempoTrack(bpm) {
  const micros = Math.round(60000000 / bpm);
  const body = [
    ...vlq(0), ...meta(0x03, ascii('8PIGS')),
    ...vlq(0), ...meta(0x51, [(micros >> 16) & 0xff, (micros >> 8) & 0xff, micros & 0xff]),
    ...vlq(0), ...meta(0x58, [4, 2, 24, 8]),
    ...vlq(0), ...meta(0x2f, []),
  ];
  return chunk('MTrk', body);
}

function noteTrack(track) {
  const channel = track.channel & 0x0f;
  const events = [];
  const add = (tick, order, data) => events.push({ tick, order, data });
  add(0, 0, meta(0x03, ascii(track.name)));
  if (Number.isInteger(track.program)) add(0, 0, [0xc0 | channel, track.program & 0x7f]);
  if (Number.isFinite(track.volume)) {
    const volume = Math.max(0, Math.min(127, Math.round(track.volume * 127)));
    add(0, 0, [0xb0 | channel, 7, volume]);
  }
  if (Number.isFinite(track.pan)) {
    const pan = Math.max(0, Math.min(127, Math.round((track.pan + 1) * 63.5)));
    add(0, 0, [0xb0 | channel, 10, pan]);
  }
  for (const note of track.notes) {
    const pitch = Math.max(0, Math.min(127, Math.round(note.midi)));
    const velocity = Math.max(1, Math.min(127, Math.round((note.vel ?? 0.8) * 127)));
    const on = Math.max(0, Math.round(note.beat * PPQ));
    const off = Math.max(on + 1, Math.round((note.beat + Math.max(0.02, note.dur ?? 0.25)) * PPQ));
    add(on, 2, [0x90 | channel, pitch, velocity]);
    add(off, 1, [0x80 | channel, pitch, 0]);
  }
  events.sort((a, b) => a.tick - b.tick || a.order - b.order);
  const body = [];
  let last = 0;
  for (const event of events) {
    body.push(...vlq(event.tick - last), ...event.data);
    last = event.tick;
  }
  body.push(...vlq(0), 0xff, 0x2f, 0x00);
  return chunk('MTrk', body);
}

export function encodeMidi({ bpm, tracks }) {
  const chunks = [tempoTrack(bpm), ...tracks.filter((track) => track.notes?.length).map(noteTrack)];
  const count = chunks.length;
  const header = chunk('MThd', [
    0, 1, (count >> 8) & 0xff, count & 0xff,
    (PPQ >> 8) & 0xff, PPQ & 0xff,
  ]);
  return new Uint8Array([...header, ...chunks.flat()]);
}
