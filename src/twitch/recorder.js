import { hashString } from '../music/rng.js';

const ALPHABET = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';

export function seedFromMessages(nick, messages) {
  const payload = `${nick}\n${messages.join('\n')}`;
  const high = hashString(payload);
  const low = hashString(`${payload}\u0000${payload.length}\u0000${high}`);
  let n = (BigInt(high) << 32n) | BigInt(low);
  let seed = '';
  for (let i = 0; i < 8; i++) {
    seed = ALPHABET[Number(n % 36n)] + seed;
    n /= 36n;
  }
  return seed;
}

export function createRecorder() {
  let users = new Map();
  let total = 0;
  let recording = false;

  const reset = () => {
    users = new Map();
    total = 0;
    recording = false;
  };

  const start = () => {
    reset();
    recording = true;
  };

  const add = ({ username, nick, message } = {}) => {
    if (!recording) return false;
    const id = String(username || nick || '').trim().toLowerCase();
    if (!id) return false;
    const safeNick = String(nick || username || id).trim().slice(0, 60);
    const text = String(message ?? '').slice(0, 500);
    let user = users.get(id);
    if (!user) {
      user = { username: id, nick: safeNick, messages: [] };
      users.set(id, user);
    }
    user.nick = safeNick;
    user.messages.push(text);
    total += 1;
    return true;
  };

  const stop = () => {
    recording = false;

    return [...users.values()].map((user) => ({
      ...user,
      messages: [...user.messages],
      seed: seedFromMessages(user.nick, user.messages),
    }));
  };

  const clear = () => {
    users = new Map();
    total = 0;
  };

  const snapshot = () => ({ users: users.size, messages: total, recording });

  return { reset, start, add, stop, clear, snapshot };
}
