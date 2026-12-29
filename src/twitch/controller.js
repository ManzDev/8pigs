import { createSession } from './session.js';
import { createTwitchConnection } from './connection.js';

export function createTwitchController(app, { onChange, persist } = {}) {
  const session = createSession(app);
  let recording = false;
  let status = app.state.twitch.enabled ? 'connecting' : 'disabled';

  function view() {
    return {
      enabled: app.state.twitch.enabled,
      status, recording, live: session.live, users: app.state.twitch.users,
    };
  }

  const emit = () => onChange?.(view());

  function handleStatus(next) {
    if (!app.state.twitch.enabled) return;
    if (next === 'connecting' && !recording) status = 'connecting';
    if (next === 'connected' && !recording) status = 'connected';
    emit();
  }

  const connection = createTwitchConnection({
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

  function startRecording() {
    if (!app.state.twitch.enabled) return;
    session.start();
    recording = true;
    status = 'recording';
    emit();
    persist?.();
    connect();
  }

  function stopRecording() {
    if (!recording) return;
    recording = false;
    session.stop();
    status = 'ready';
    emit();
    persist?.();
  }

  function toggleRecording() {
    if (recording) stopRecording();
    else startRecording();
  }

  return { view, enable, resume, disable, toggleRecording };
}
