import { clamp, formatTime, pad2 } from '../utils/format.js';

const q = (root, selector) => root.querySelector(selector);

export function bindPlayerPanel(root, handlers) {
  q(root, '#restart-btn').addEventListener('click', () => handlers.onRestart());
  q(root, '#play-btn').addEventListener('click', () => handlers.onPlayToggle());
  q(root, '#loop-btn').addEventListener('click', () => handlers.onLoopToggle());
  q(root, '#download-btn').addEventListener('click', () => handlers.onDownload());
  q(root, '#master-volume').addEventListener('input', (event) => {
    const value = Number(event.target.value);
    event.target.style.setProperty('--val', `${value}%`);
    q(root, '#master-out').textContent = `${value}%`;
    handlers.onMasterVolume(value / 100);
  });
  const canvas = q(root, '#waveform');
  canvas.addEventListener('click', (event) => {
    const box = canvas.getBoundingClientRect();
    handlers.onSeek(clamp((event.clientX - box.left) / box.width, 0, 1));
  });
}

export function syncLoop(root, loop) {
  const button = q(root, '#loop-btn');
  button.setAttribute('aria-pressed', String(loop));
  button.classList.toggle('is-active', loop);
}

export function syncMaster(root, volume) {
  const value = Math.round(volume * 100);
  const input = q(root, '#master-volume');
  input.value = String(value);
  input.style.setProperty('--val', `${value}%`);
  q(root, '#master-out').textContent = `${value}%`;
}

export function setPlayingUI(root, playing) {
  const button = q(root, '#play-btn');
  const quick = q(root, '#quick-play-btn');
  button.classList.toggle('is-playing', playing);
  button.setAttribute('aria-label', playing ? 'Pausar' : 'Reproducir');
  if (quick) {
    quick.classList.toggle('is-playing', playing);
    quick.setAttribute('aria-label', playing ? 'Pausar onda' : 'Reproducir onda');
  }
  q(root, '#player-panel').classList.toggle('is-playing', playing);
}

export function setRenderStatus(root, status, label) {
  q(root, '#render-status').dataset.state = status;
  q(root, '#render-status-text').textContent = label;
}

export function setReadyUI(root, { duration, loop, volume, renderMs }) {
  q(root, '#play-btn').disabled = false;
  q(root, '#restart-btn').disabled = false;
  const quick = q(root, '#quick-play-btn');
  if (quick) quick.disabled = false;
  q(root, '#download-btn').disabled = false;
  q(root, '#time-total').textContent = formatTime(duration);
  q(root, '#wave-empty').hidden = true;
  q(root, '#waveform').classList.add('is-ready');
  setRenderStatus(root, 'ready', `LISTO · ${renderMs} MS`);
  syncLoop(root, loop);
  syncMaster(root, volume);
}

export function updateProgress(root, current, duration) {
  q(root, '#time-current').textContent = formatTime(current);
  if (duration > 0) q(root, '#time-total').textContent = formatTime(duration);
}

export function updateTrackStats(root, ctx, duration) {
  q(root, '#stat-key').textContent = `${ctx.key} ${ctx.scaleLabel.toUpperCase()}`;
  q(root, '#stat-bpm').textContent = `${ctx.bpm} BPM`;
  q(root, '#stat-bars').textContent = `${pad2(ctx.bars)} COMPASES`;
  q(root, '#stat-duration').textContent = `${duration.toFixed(1)} S`;
}
