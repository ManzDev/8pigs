import { normalizeChannel } from './channel.js';

export function createChannelControl(app, ctx) {
  const { session, connection, emit, persist, connect, getRecording, setRecording, setStatus } = ctx;

  function clearUsers() {
    app.state.twitch.users = [];
    session.clear();
    if (getRecording()) session.start();
    emit();
    persist?.();
  }

  async function setChannel(value) {
    const channel = normalizeChannel(value);
    if (channel === app.state.twitch.channel) {
      emit();
      return;
    }
    app.state.twitch.channel = channel;
    if (!app.state.twitch.enabled) {
      emit();
      persist?.();
      return;
    }
    setRecording(false);
    session.cancel();
    connection.disconnect();
    setStatus('connecting');
    emit();
    persist?.();
    await Promise.resolve();
    if (app.state.twitch.enabled) connect();
  }

  return { clearUsers, setChannel };
}
