import { createSession } from './session.js';
import { createTwitchConnection } from './connection.js';
import { createChannelControl } from './channelControl.js';
import { createRecording } from './recording.js';
import { DEFAULT_CHANNEL } from './channel.js';

export function createTwitchController(app, { onChange, persist } = {}) {
  const session = createSession(app);
  let recording = false;
  let status = app.state.twitch.enabled ? 'connecting' : 'disabled';

  const view = () => ({
    enabled: app.state.twitch.enabled,
    channel: app.state.twitch.channel ?? DEFAULT_CHANNEL,
    status, recording, live: session.live, users: app.state.twitch.users,
  });

  const emit = () => onChange?.(view());

  function handleStatus(next) {
    if (!app.state.twitch.enabled) return;
    if (next === 'connecting' && !recording) status = 'connecting';
    if (next === 'connected' && !recording) status = 'connected';
    emit();
  }

  const connection = createTwitchConnection({
    getChannel: () => app.state.twitch.channel,
    onMessage: (data) => {
      if (!recording || !app.state.twitch.enabled) return;
      if (!session.add(data)) return;
      status = 'recording';
      emit();
    },
    onStatus: handleStatus,
  });

  function handleFailure(error) {
    if (!app.state.twitch.enabled) return;
    console.error('[8PIGS] Twitch connection failed', error);
    recording = false;
    session.cancel();
    status = 'error';
    emit();
  }

  const connect = () => connection.connect().catch(handleFailure);

  async function enable() {
    app.state.twitch.enabled = true;
    recording = false;
    session.cancel();
    status = 'connecting';
    emit();
    persist?.();
    await Promise.resolve();
    if (app.state.twitch.enabled) connect();
  }

  function resume() {
    if (!app.state.twitch.enabled) return;
    status = 'connecting';
    emit();
    connect();
  }

  function disable() {
    app.state.twitch.enabled = false;
    recording = false;
    session.cancel();
    status = 'disabled';
    connection.disconnect();
    emit();
    persist?.();
  }

  const ctx = {
    session, connection, connect, emit, persist,
    getRecording: () => recording,
    setRecording: (value) => { recording = value; },
    setStatus: (value) => { status = value; },
  };
  const recordingActions = createRecording(app, ctx);
  const channelActions = createChannelControl(app, ctx);

  return { view, enable, resume, disable, ...recordingActions, ...channelActions };
}
