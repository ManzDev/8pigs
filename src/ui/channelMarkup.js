import { icons } from '../utils/icons.js';
import { pad2 } from '../utils/format.js';

export function channelMarkup(instrument, index, channel) {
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
          <p class="channel-user" data-channel-user hidden></p>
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
