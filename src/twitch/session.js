import { createRecorder } from './recorder.js';

function cleanMessage(data) {
  const raw = String(data?.message ?? '');
  if (data?.type !== 'action') return raw;
  return raw.replace(/^\u0001?ACTION\s*/, '').replace(/\u0001$/, '');
}

export function createSession(app) {
  const recorder = createRecorder();
  let live = { users: 0, messages: 0 };

  function cancel() {
    recorder.reset();
    live = { users: 0, messages: 0 };
  }

  function start() {
    recorder.start();
    live = recorder.snapshot();
    app.state.twitch.users = [];
  }

  function add(data) {
    const accepted = recorder.add({
      username: data?.username,
      nick: data?.userInfo?.displayName || data?.username,
      message: cleanMessage(data),
    });
    if (!accepted) return false;
    live = recorder.snapshot();
    return true;
  }

  function stop() {
    const users = recorder.stop();
    app.state.twitch.users = users;
    live = {
      users: users.length,
      messages: users.reduce((sum, user) => sum + user.messages.length, 0),
    };
    return users;
  }

  function clear() {
    recorder.clear();
    live = { users: 0, messages: 0 };
  }

  return { cancel, start, add, stop, clear, get live() { return live; } };
}
