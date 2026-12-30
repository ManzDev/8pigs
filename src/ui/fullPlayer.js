import { clamp, formatTime, pad2 } from '../utils/format.js';

const q = (root, selector) => root.querySelector(selector);

export function bindFullPlayerPanel(root, handlers) {
  q(root, '#full-restart-btn')?.addEventListener('click', () => handlers.onRestart());
  q(root, '#full-play-btn')?.addEventListener('click', () => handlers.onPlayToggle());
  q(root, '#full-loop-btn')?.addEventListener('click', () => handlers.onLoopToggle());
  q(root, '#full-download-btn')?.addEventListener('click', () => handlers.onDownload());
  q(root, '#full-download-mid')?.addEventListener('click', () => handlers.onDownloadMidi());
  q(root, '#full-download-json')?.addEventListener('click', () => handlers.onDownloadJson());
  const canvas = q(root, '#full-waveform');
  canvas?.addEventListener('click', (event) => {
    const box = canvas.getBoundingClientRect();
    handlers.onSeek(clamp((event.clientX - box.left) / box.width, 0, 1));
  });
}

export function syncFullLoop(root, loop) {
  const button = q(root, '#full-loop-btn');
  if (!button) return;
  button.setAttribute('aria-pressed', String(loop));
  button.classList.toggle('is-active', loop);
}

export function setFullPlayingUI(root, playing) {
  const button = q(root, '#full-play-btn');
  if (!button) return;
  button.classList.toggle('is-playing', playing);
  button.setAttribute('aria-label', playing ? 'Pausar canción completa' : 'Reproducir canción completa');
  q(root, '#full-player')?.classList.toggle('is-playing', playing);
}

export function setFullRenderStatus(root, status, label) {
  const chip = q(root, '#full-render-status');
  const text = q(root, '#full-render-status-text');
  if (chip) chip.dataset.state = status;
  if (text) text.textContent = label;
}

export function setFullReadyUI(root, { duration, loop, renderMs, patterns }) {
  const play = q(root, '#full-play-btn');
  const download = q(root, '#full-download-btn');
  if (!play || !download) return;
  play.disabled = false;
  download.disabled = false;
  const restart = q(root, '#full-restart-btn');
  if (restart) restart.disabled = false;
  const total = q(root, '#full-time-total');
  const empty = q(root, '#full-wave-empty');
  const waveform = q(root, '#full-waveform');
  const statPatterns = q(root, '#full-stat-patterns');
  const statDuration = q(root, '#full-stat-duration');
  if (total) total.textContent = formatTime(duration);
  if (empty) empty.hidden = true;
  if (waveform) waveform.classList.add('is-ready');
  if (statPatterns) statPatterns.textContent = `${pad2(patterns)} PATRONES`;
  if (statDuration) statDuration.textContent = `${duration.toFixed(1)} S`;
  setFullRenderStatus(root, 'ready', `LISTO · ${renderMs} MS`);
  syncFullLoop(root, loop);
}

export function updateFullProgress(root, current, duration) {
  const currentEl = q(root, '#full-time-current');
  const totalEl = q(root, '#full-time-total');
  if (currentEl) currentEl.textContent = formatTime(current);
  if (totalEl && duration > 0) totalEl.textContent = formatTime(duration);
}
