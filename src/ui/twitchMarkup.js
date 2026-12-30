export function compactNumber(value) {
  return String(value).padStart(2, '0');
}

export function renderUserCard(user) {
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
