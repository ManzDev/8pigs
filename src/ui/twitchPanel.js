import { compactNumber, renderUserCard } from './twitchMarkup.js';

const STATUS_LABEL = {
  disabled: 'DESACTIVADO',
  connecting: 'CONECTANDO…',
  connected: 'CONECTADO · LISTO',
  recording: 'GRABANDO',
  ready: 'LISTO',
  error: 'ERROR DE CONEXIÓN',
};

export function updateTwitchPanel(root, view) {
  const panel = root.id === 'panel-twitch' ? root : root.querySelector('#panel-twitch');
  const body = root.querySelector('#twitch-body');
  const toggle = root.querySelector('#twitch-toggle');
  const switchLabel = root.querySelector('.twitch-switch');
  const status = root.querySelector('#twitch-status');
  const statusText = root.querySelector('#twitch-status-text');
  const recBtn = root.querySelector('#twitch-rec-btn');
  const recLabel = root.querySelector('[data-rec-label]');
  const live = root.querySelector('#twitch-live');
  const list = root.querySelector('#twitch-users');
  const hint = root.querySelector('#twitch-hint');
  const channelInput = root.querySelector('#twitch-channel');
  const channel = view.channel ?? 'manzdev';

  panel.classList.toggle('is-enabled', view.enabled);
  toggle.checked = view.enabled;
  switchLabel.classList.toggle('is-on', view.enabled);
  body.hidden = !view.enabled;

  status.dataset.state = view.status === 'recording' ? 'recording'
    : view.status === 'error' ? 'error'
    : view.status === 'connected' || view.status === 'ready' ? 'ready'
    : view.status === 'connecting' ? 'rendering' : 'idle';
  statusText.textContent = STATUS_LABEL[view.status] ?? STATUS_LABEL.disabled;

  recBtn.classList.toggle('is-recording', view.recording);
  recBtn.setAttribute('aria-pressed', String(view.recording));
  recLabel.textContent = view.recording ? '🔲 STOP' : '🔴 REC';

  if (view.recording) {
    live.textContent = `${compactNumber(view.live.users)} USUARIOS · ${compactNumber(view.live.messages)} MENSAJES`;
  } else if (view.status === 'ready') {
    live.textContent = `${compactNumber(view.users.length)} USUARIOS · ${compactNumber(view.live.messages)} MENSAJES`;
  } else if (view.status === 'error') {
    live.textContent = 'NO SE PUDO CARGAR MTMI · PULSA REC PARA REINTENTAR';
  } else {
    live.textContent = `CANAL ${channel.toUpperCase()} · PULSA 🔴 REC PARA ESCUCHAR EL CHAT`;
  }
  if (channelInput && document.activeElement !== channelInput) channelInput.value = channel;
  hint.hidden = view.recording || view.users.length === 0;

  list.replaceChildren(...view.users.map(renderUserCard));
}

export function bindTwitchPanel(root, handlers) {
  root.querySelector('#twitch-toggle').addEventListener('change', (event) => {
    handlers.onToggle(event.target.checked);
  });
  root.querySelector('#twitch-rec-btn').addEventListener('click', () => handlers.onRecordToggle());
  root.querySelector('#twitch-clear-btn').addEventListener('click', () => handlers.onClear());
  const channelInput = root.querySelector('#twitch-channel');
  channelInput.addEventListener('change', () => handlers.onChannelChange(channelInput.value));
  channelInput.addEventListener('keydown', (event) => {
    if (event.key === 'Enter') channelInput.blur();
  });

  const list = root.querySelector('#twitch-users');
  list.addEventListener('dragstart', (event) => {
    const card = event.target.closest('.twitch-user');
    if (!card) return;
    event.dataTransfer.effectAllowed = 'copy';
    event.dataTransfer.setData('text/plain', card.dataset.twitchUser);
    card.classList.add('is-dragging');
  });
  list.addEventListener('dragend', (event) => {
    event.target.closest('.twitch-user')?.classList.remove('is-dragging');
  });
}
