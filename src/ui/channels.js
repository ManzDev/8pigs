import { pad2 } from '../utils/format.js';
import { drawPattern } from './patternCanvas.js';
import { channelMarkup } from './channelMarkup.js';
import { bindChannelDrop } from './channelDrop.js';

function setChannelUser(row, nick, active) {
  const badge = row.querySelector('[data-channel-user]');
  if (!badge) return;
  const show = Boolean(active && nick);
  badge.hidden = !show;
  badge.textContent = show ? `@${nick} · TWITCH` : '';
}

export function syncChannelTwitch(root, state) {
  root.querySelectorAll('.channel').forEach((row) => {
    const channel = state.channels.find((c) => c.id === row.dataset.channel);
    setChannelUser(row, channel?.twitchUser, state.twitch.enabled);
  });
}

export function renderChannels(root, state, instruments) {
  root.innerHTML = instruments.map((instrument, index) => channelMarkup(instrument, index, state.channels.find((c) => c.id === instrument.id))).join('');
  syncChannelTwitch(root, state);
}

export function updateChannels(root, state, arrangement) {
  const parts = new Map(arrangement.parts.map((part) => [part.instrument.id, part]));
  root.querySelectorAll('.channel').forEach((row) => {
    const channel = state.channels.find((c) => c.id === row.dataset.channel);
    const part = parts.get(row.dataset.channel);
    if (!channel || !part) return;
    row.querySelector('[data-seed]').textContent = channel.seed;
    row.querySelector('[data-count]').textContent = `${pad2(part.events.length)} EVENTOS`;
    setChannelUser(row, channel.twitchUser, state.twitch.enabled);
    drawPattern(row.querySelector('.pattern-canvas'), part, arrangement.ctx);
  });
}

export function updateChannelSeed(root, id, seed) {
  const target = root.querySelector(`.channel[data-channel="${id}"] [data-seed]`);
  if (target) target.textContent = seed;
}

export function updateChannelUser(root, id, nick, active) {
  const row = root.querySelector(`.channel[data-channel="${id}"]`);
  if (row) setChannelUser(row, nick, active);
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
  bindChannelDrop(root, state, handlers.onAssignUser);
}
