const STATUS_LABEL = {
  disabled: 'DESACTIVADO',
  connecting: 'CONECTANDO…',
  connected: 'CONECTADO · LISTO',
  recording: 'GRABANDO',
  ready: 'LISTO',
  error: 'ERROR DE CONEXIÓN',
};

function compactNumber(value) {
  return String(value).padStart(2, '0');
}

function renderUserCard(user) {
  const card = document.createElement('article');
  card.className = 'twitch-user';
  card.draggable = true;
  card.dataset.twitchUser = user.username;
  card.title = `${user.nick}\n${user.messages.join('\n')}`;

  const nick = document.createElement('h3');
  nick.className = 'twitch-user-nick';
  nick.textContent = `@${user.nick}`;

  const seed = document.createElement('span');
  seed.className = 'twitch-user-seed';
  seed.textContent = `SEED ${user.seed}`;

  const count = document.createElement('span');
  count.className = 'twitch-user-count';
  count.textContent = `${compactNumber(user.messages.length)} MENSAJES`;

  const last = document.createElement('p');
  last.className = 'twitch-user-msg';
  last.textContent = user.messages[user.messages.length - 1] ?? '';

  card.append(nick, seed, count, last);
  return card;
}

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
    live.textContent = 'CANAL MANZDEV · PULSA 🔴 REC PARA ESCUCHAR EL CHAT';
  }
  hint.hidden = view.recording || view.users.length === 0;

  list.replaceChildren(...view.users.map(renderUserCard));
}

export function bindTwitchPanel(root, handlers) {
  root.querySelector('#twitch-toggle').addEventListener('change', (event) => {
    handlers.onToggle(event.target.checked);
  });
  root.querySelector('#twitch-rec-btn').addEventListener('click', () => handlers.onRecordToggle());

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
