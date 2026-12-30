export function createRecording(app, ctx) {
  const { session, connect, emit, persist, getRecording, setRecording, setStatus } = ctx;

  function startRecording() {
    if (!app.state.twitch.enabled) return;
    session.start();
    setRecording(true);
    setStatus('recording');
    emit();
    persist?.();
    connect();
  }

  function stopRecording() {
    if (!getRecording()) return;
    setRecording(false);
    session.stop();
    setStatus('ready');
    emit();
    persist?.();
  }

  function toggleRecording() {
    if (getRecording()) stopRecording();
    else startRecording();
  }

  return { startRecording, stopRecording, toggleRecording };
}
