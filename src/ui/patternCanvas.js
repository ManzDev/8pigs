const LANES = { kick: 0.84, snare: 0.28, tom: 0.56, crash: 0.1 };
const clamp01 = (value) => Math.max(0.05, Math.min(0.95, value));

export function drawPattern(canvas, part, song) {
  const box = canvas.getBoundingClientRect();
  if (box.width < 4 || box.height < 4) return;
  const dpr = Math.min(globalThis.devicePixelRatio || 1, 2);
  const width = Math.round(box.width * dpr);
  const height = Math.round(box.height * dpr);
  if (canvas.width !== width || canvas.height !== height) {
    canvas.width = width;
    canvas.height = height;
  }
  const g = canvas.getContext('2d');
  g.clearRect(0, 0, width, height);
  const { events, instrument } = part;
  const total = song.totalBeats;

  g.fillStyle = 'rgba(255,255,255,0.075)';
  for (let bar = 1; bar < song.bars; bar++) {
    g.fillRect(Math.round((bar * 4 * width) / total), 0, Math.max(1, Math.round(dpr * 0.6)), height);
  }

  const pitched = events.filter((ev) => Number.isFinite(ev.midi)).map((ev) => ev.midi);
  const min = Math.min(...pitched);
  const max = Math.max(...pitched);
  const pad = 6 * dpr;
  const usable = height - pad * 2;
  const baseBar = Math.max(3 * dpr, height * 0.14);

  g.fillStyle = instrument.color;
  g.globalAlpha = 0.92;
  for (const ev of events) {
    const durBeats = ev.dur ?? 0.26;
    const x = Math.min((ev.beat * width) / total, width - 2 * dpr);
    const barWidth = Math.max(2.2 * dpr, Math.min((durBeats * width) / total - 0.8 * dpr, width - x));
    let centerY;
    let barHeight = baseBar;
    if (Number.isFinite(ev.midi)) {
      const norm = max === min ? 0.5 : (ev.midi - min) / (max - min);
      centerY = pad + (1 - norm) * (usable - baseBar) + baseBar / 2;
    } else if (ev.type) {
      centerY = clamp01(LANES[ev.type] ?? 0.5) * height;
    } else {
      centerY = height / 2;
      if (ev.open) barHeight = baseBar * 1.5;
    }
    g.fillRect(x, centerY - barHeight / 2, Math.max(barWidth, 2 * dpr), barHeight);
  }
  g.globalAlpha = 1;
}
