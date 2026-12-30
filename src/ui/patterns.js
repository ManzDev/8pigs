import { CHANNEL_IDS } from '../config.js';
import { pad2 } from '../utils/format.js';

function cellMarkup(inst, patternIndex, active) {
  return `<button class="pat-cell${active ? ' is-on' : ''}" type="button" data-action="toggle-pattern" data-pattern="${patternIndex}" data-channel="${inst.id}" aria-pressed="${active}" aria-label="${inst.name} en patrón ${patternIndex + 1}" title="${inst.name} · P${pad2(patternIndex + 1)}"><span class="pat-mark" aria-hidden="true"></span></button>`;
}

export function renderPatterns(root, state, instruments) {
  if (!root) return;
  const grid = root.querySelector('#pattern-grid') ?? root;
  const { count, masks } = state.patterns;
  const heads = Array.from({ length: count }, (_, i) =>
    `<div class="pattern-col-head"><span>P${pad2(i + 1)}</span><small data-col-count="${i}">${masks[i].length}/${CHANNEL_IDS.length}</small></div>`).join('');
  const rows = instruments.map((inst) => {
    const cells = Array.from({ length: count }, (_, p) => cellMarkup(inst, p, masks[p].includes(inst.id))).join('');
    return `<div class="pattern-row" style="--ch:${inst.color}"><div class="pattern-label"><span class="pattern-dot" aria-hidden="true"></span><span>${inst.name}</span></div>${cells}</div>`;
  }).join('');
  grid.style.setProperty('--cols', count);
  grid.innerHTML = `<div class="pattern-row pattern-row-head"><div class="pattern-label pattern-corner">CANAL</div>${heads}</div>${rows}`;
}

export function updatePatternCell(root, state, patternIndex, id, active) {
  if (!root) return;
  const button = root.querySelector(`[data-pattern="${patternIndex}"][data-channel="${id}"]`);
  if (button) {
    button.classList.toggle('is-on', active);
    button.setAttribute('aria-pressed', String(active));
  }
  const counter = root.querySelector(`[data-col-count="${patternIndex}"]`);
  if (counter) counter.textContent = `${state.patterns.masks[patternIndex].length}/${CHANNEL_IDS.length}`;
}

export function syncPatternControls(root, state) {
  const input = root.querySelector('#pattern-count');
  if (input) input.value = String(state.patterns.count);
  const stat = root.querySelector('#full-stat-patterns');
  if (stat) stat.textContent = `${pad2(state.patterns.count)} PATRONES`;
}

export function bindPatterns(root, handlers) {
  if (!root) return;
  root.querySelector('#pattern-grid')?.addEventListener('click', (event) => {
    const button = event.target.closest('button[data-action="toggle-pattern"]');
    if (!button) return;
    handlers.onTogglePattern(Number(button.dataset.pattern), button.dataset.channel);
  });
  root.querySelector('#pattern-count')?.addEventListener('change', (event) => {
    handlers.onPatternCount(Number(event.target.value));
  });
  root.querySelector('#randomize-patterns-btn')?.addEventListener('click', handlers.onRandomizePatterns);
}
