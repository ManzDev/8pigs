import { clamp } from '../utils/format.js';

const cache = new WeakMap();
const SPECTRUM = ['#ff3b30', '#ff7a1a', '#ffd60a', '#32d74b', '#00d4ff', '#4d7cff', '#ff4fd8'];

function measure(canvas) {
  const box = canvas.getBoundingClientRect();
  const dpr = Math.min(globalThis.devicePixelRatio || 1, 2);
  return { w: Math.max(1, Math.round(box.width * dpr)), h: Math.max(1, Math.round(box.height * dpr)), dpr };
}

function collectPeaks(buffer, bars) {
  const left = buffer.getChannelData(0);
  const right = buffer.numberOfChannels > 1 ? buffer.getChannelData(1) : null;
  const peaks = new Float32Array(bars);
  const block = Math.floor(left.length / bars) || 1;
  let loudest = 0.0001;
  for (let i = 0; i < bars; i++) {
    let energy = 0;
    const start = i * block;
    const end = Math.min(left.length, start + block);
    for (let j = start; j < end; j++) {
      const l = left[j];
      const r = right ? right[j] : l;
      energy += l * l + r * r;
    }
    const level = Math.sqrt(energy / Math.max(1, (end - start) * 2));
    peaks[i] = level;
    if (level > loudest) loudest = level;
  }
  return { peaks, loudest };
}

function drawLayer(width, height, dpr, bars, peaks, loudest, style) {
  const layer = document.createElement('canvas');
  layer.width = width;
  layer.height = height;
  const g = layer.getContext('2d');
  const mid = height / 2;
  const maxHeight = mid - 10 * dpr;
  const step = width / bars;
  const barWidth = Math.max(1 * dpr, Math.min(2.2 * dpr, step - 1.2 * dpr));
  g.fillStyle = style;
  for (let i = 0; i < bars; i++) {
    const ratio = Math.pow(peaks[i] / loudest, 0.9);
    const half = Math.max(0.8 * dpr, ratio * maxHeight);
    g.fillRect(i * step + (step - barWidth) / 2, mid - half, barWidth, half * 2);
  }
  return layer;
}

export function buildWaveform(canvas, buffer) {
  const { w, h, dpr } = measure(canvas);
  canvas.width = w;
  canvas.height = h;
  if (!buffer) return;
  const bars = Math.max(32, Math.floor(w / (3.3 * dpr)));
  const { peaks, loudest } = collectPeaks(buffer, bars);
  const baseColor = document.createElement('canvas').getContext('2d').createLinearGradient(0, 0, 0, h);
  baseColor.addColorStop(0, 'rgba(244,241,232,0.92)');
  baseColor.addColorStop(0.5, 'rgba(244,241,232,0.5)');
  baseColor.addColorStop(1, 'rgba(244,241,232,0.92)');
  const base = drawLayer(w, h, dpr, bars, peaks, loudest, baseColor);
  const spectrum = document.createElement('canvas').getContext('2d').createLinearGradient(0, 0, w, 0);
  SPECTRUM.forEach((color, i) => spectrum.addColorStop(i / (SPECTRUM.length - 1), color));
  const colorful = drawLayer(w, h, dpr, bars, peaks, loudest, spectrum);
  cache.set(canvas, { base, colorful, w, h, buffer });
  paintWaveform(canvas, 0);
}

export function paintWaveform(canvas, progress = 0) {
  const entry = cache.get(canvas);
  if (!entry) return;
  const { w, h, dpr } = measure(canvas);
  if (w !== entry.w || h !== entry.h) {
    buildWaveform(canvas, entry.buffer);
    const fresh = cache.get(canvas);
    if (!fresh) return;
    return paintWaveform(canvas, progress);
  }
  const g = canvas.getContext('2d');
  g.clearRect(0, 0, w, h);
  g.drawImage(entry.base, 0, 0);
  const cut = Math.round(clamp(progress, 0, 1) * w);
  if (cut > 0) {
    g.save();
    g.beginPath();
    g.rect(0, 0, cut, h);
    g.clip();
    g.drawImage(entry.colorful, 0, 0);
    g.restore();
  }
  if (progress > 0) {
    const line = Math.max(1, Math.round(dpr));
    g.fillStyle = 'rgba(255,255,255,0.95)';
    g.fillRect(Math.max(0, cut - line), 0, line * 2, h);
  }
}
