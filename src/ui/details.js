import { BARS_OPTIONS, BPM_RANGE, KEYS, SCALES } from '../config.js';
import { clamp } from '../utils/format.js';

const option = (value, label, current) => `<option value="${value}"${value === current ? ' selected' : ''}>${label}</option>`;
export const scaleLabel = (id) => SCALES.find((scale) => scale.id === id)?.label ?? id;

export function summaryOf(song) {
  const seconds = (song.bars * 4 * 60) / song.bpm;
  return {
    title: `${song.key} ${scaleLabel(song.scale).toUpperCase()}`,
    meta: `${song.bpm} BPM · ${song.bars} COMPASES · ${seconds.toFixed(1)} S`,
  };
}

export function renderDetails(root, state, handlers) {
  const { song } = state;
  const summary = summaryOf(song);
  root.innerHTML = `
    <div class="detail-field">
      <label class="field-label" for="bpm-input">BPM <span>TEMPO</span></label>
      <div class="bpm-control">
        <button class="step-btn" type="button" data-bpm-step="-1" aria-label="Reducir BPM">−</button>
        <input class="detail-value detail-number" id="bpm-input" type="number" inputmode="numeric" min="${BPM_RANGE.min}" max="${BPM_RANGE.max}" step="1" value="${song.bpm}">
        <button class="step-btn" type="button" data-bpm-step="1" aria-label="Aumentar BPM">+</button>
      </div>
      <p class="field-note">${BPM_RANGE.min}–${BPM_RANGE.max} PULSOS / MIN</p>
    </div>
    <div class="detail-field">
      <label class="field-label" for="key-select">TONALIDAD <span>KEY</span></label>
      <div class="select-shell"><select class="detail-value detail-select" id="key-select">${KEYS.map((k) => option(k, k, song.key)).join('')}</select></div>
      <p class="field-note">NOTA RAÍZ DE LA ESCALA</p>
    </div>
    <div class="detail-field">
      <label class="field-label" for="scale-select">ESCALA <span>SCALE</span></label>
      <div class="select-shell"><select class="detail-value detail-select" id="scale-select">${SCALES.map((s) => option(s.id, s.label.toUpperCase(), song.scale)).join('')}</select></div>
      <p class="field-note">MODO / COLOR ARMÓNICO</p>
    </div>
    <div class="detail-field detail-bars" role="radiogroup" aria-label="Número de compases">
      <span class="field-label">COMPASES <span>BARS</span></span>
      <div class="bars-control">${BARS_OPTIONS.map((n) => `<label class="bar-chip"><input type="radio" name="bars" value="${n}"${n === song.bars ? ' checked' : ''}><span>${String(n).padStart(2, '0')}</span></label>`).join('')}</div>
      <p class="field-note">4 TIEMPOS POR COMPÁS</p>
    </div>
    <div class="detail-summary" aria-live="polite">
      <span class="field-label">RESUMEN <span>LIVE</span></span>
      <strong data-details-title>${summary.title}</strong>
      <span data-details-meta>${summary.meta}</span>
    </div>`;

  const bpm = root.querySelector('#bpm-input');
  const emitBpm = (value) => handlers.onSongChange({ bpm: value });
  bpm.addEventListener('input', () => {
    const n = Number(bpm.value);
    if (Number.isFinite(n) && n >= BPM_RANGE.min && n <= BPM_RANGE.max) emitBpm(Math.round(n));
  });
  bpm.addEventListener('change', () => {
    const n = Number(bpm.value);
    const safe = Number.isFinite(n) ? clamp(Math.round(n), BPM_RANGE.min, BPM_RANGE.max) : state.song.bpm;
    bpm.value = String(safe);
    emitBpm(safe);
  });
  root.querySelectorAll('[data-bpm-step]').forEach((button) => {
    button.addEventListener('click', () => {
      const next = clamp(state.song.bpm + Number(button.dataset.bpmStep), BPM_RANGE.min, BPM_RANGE.max);
      bpm.value = String(next);
      emitBpm(next);
    });
  });
  root.querySelector('#key-select').addEventListener('change', (event) => handlers.onSongChange({ key: event.target.value }));
  root.querySelector('#scale-select').addEventListener('change', (event) => handlers.onSongChange({ scale: event.target.value }));
  root.querySelectorAll('input[name="bars"]').forEach((radio) => {
    radio.addEventListener('change', (event) => {
      if (event.target.checked) handlers.onSongChange({ bars: Number(event.target.value) });
    });
  });
}

export function updateDetails(root, state) {
  const { song } = state;
  const summary = summaryOf(song);
  const title = root.querySelector('[data-details-title]');
  if (!title) return;
  title.textContent = summary.title;
  root.querySelector('[data-details-meta]').textContent = summary.meta;
  const bpmInput = root.querySelector('#bpm-input');
  if (bpmInput && document.activeElement !== bpmInput) bpmInput.value = String(song.bpm);
  const keySelect = root.querySelector('#key-select');
  if (keySelect) keySelect.value = song.key;
  const scaleSelect = root.querySelector('#scale-select');
  if (scaleSelect) scaleSelect.value = song.scale;
  root.querySelectorAll('input[name="bars"]').forEach((radio) => {
    radio.checked = Number(radio.value) === song.bars;
  });
}
