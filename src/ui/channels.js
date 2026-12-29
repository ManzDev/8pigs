import { icons } from '../utils/icons.js';
import { pad2 } from '../utils/format.js';
import { drawPattern } from './patternCanvas.js';

function channelMarkup(instrument, index, channel) {
  const volume = Math.round(channel.volume * 100);
  const id = instrument.id;
  return `
    <article class="channel${channel.muted ? ' is-muted' : ''}" data-channel="${id}" style="--ch:${instrument.color};--val:${volume}%">
      <div class="channel-id">
        <span class="channel-num" aria-hidden="true">${pad2(index + 1)}</span>
        <span class="channel-swatch" aria-hidden="true"></span>
        <div class="channel-name-wrap">
          <h3 class="channel-name">${instrument.name}</h3>
          <p class="channel-role">${instrument.role}</p>
        </div>
        <button class="seed-btn" type="button" data-action="reroll" aria-label="Cambiar semilla de ${instrument.name}" title="Cambiar semilla">
          <span class="seed-label">SEED</span><span class="seed-value" data-seed>${channel.seed}</span><span class="seed-icon" aria-hidden="true">${icons.reroll}</span>
        </button>
      </div>
      <div class="channel-pattern">
        <canvas class="pattern-canvas" aria-hidden="true"></canvas>
        <span class="pattern-count" data-count>—</span>
      </div>
      <div class="channel-mix">
        <button class="mute-btn" type="button" data-action="mute" aria-pressed="${channel.muted}" aria-label="Silenciar o activar ${instrument.name}">
          <span class="mute-led" aria-hidden="true"></span><span data-mute-label>${channel.muted ? 'MUTE' : 'ON'}</span>
        </button>
        <label class="channel-vol">
          <span class="sr-only">Volumen de ${instrument.name}</span>
          <input class="range range-ch" type="range" min="0" max="100" step="1" value="${volume}" data-action="volume">
          <output class="vol-out" data-vol-out>${volume}%</output>
        </label>
      </div>
    </article>`;
}

export function renderChannels(root, state, instruments) {
  root.innerHTML = instruments.map((instrument, index) => channelMarkup(instrument, index, state.channels.find((c) => c.id === instrument.id))).join('');
}

export function updateChannels(root, state, arrangement) {
  const parts = new Map(arrangement.parts.map((part) => [part.instrument.id, part]));
  root.querySelectorAll('.channel').forEach((row) => {
    const channel = state.channels.find((c) => c.id === row.dataset.channel);
    const part = parts.get(row.dataset.channel);
    if (!channel || !part) return;
    row.querySelector('[data-seed]').textContent = channel.seed;
    row.querySelector('[data-count]').textContent = `${pad2(part.events.length)} EVENTOS`;
    drawPattern(row.querySelector('.pattern-canvas'), part, arrangement.ctx);
  });
}

export function updateChannelSeed(root, id, seed) {
  const target = root.querySelector(`.channel[data-channel="${id}"] [data-seed]`);
  if (target) target.textContent = seed;
}

function setMutedUI(row, muted) {
  row.classList.toggle('is-muted', muted);
  const button = row.querySelector('[data-action="mute"]');
  button.setAttribute('aria-pressed', String(muted));
  button.querySelector('[data-mute-label]').textContent = muted ? 'MUTE' : 'ON';
}

export function bindChannels(root, state, handlers) {
  root.addEventListener('click', (event) => {
    const button = event.target.closest('button[data-action]');
    if (!button) return;
    const row = button.closest('.channel');
    const channel = state.channels.find((c) => c.id === row.dataset.channel);
    if (!channel) return;
    if (button.dataset.action === 'mute') {
      channel.muted = !channel.muted;
      setMutedUI(row, channel.muted);
      handlers.onMixChange();
    } else if (button.dataset.action === 'reroll') {
      handlers.onRerollChannel(channel.id);
    }
  });
  root.addEventListener('input', (event) => {
    const input = event.target.closest('input[data-action="volume"]');
    if (!input) return;
    const row = input.closest('.channel');
    const channel = state.channels.find((c) => c.id === row.dataset.channel);
    if (!channel) return;
    const value = Number(input.value);
    channel.volume = value / 100;
    row.style.setProperty('--val', `${value}%`);
    row.querySelector('[data-vol-out]').textContent = `${value}%`;
    handlers.onMixChange();
  });
}
