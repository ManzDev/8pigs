import { downloadBlob, encodeWav, wavFilename } from './audio/wav.js';
import { syncLoop } from './ui/playerPanel.js';
import { syncFullLoop } from './ui/fullPlayer.js';

export function createPlaybackActions(app, persist) {
  const { state } = app;

  function loopToggle() {
    state.loop = !state.loop;
    app.player.setLoop(state.loop);
    syncLoop(document, state.loop);
    persist();
  }

  function fullLoopToggle() {
    state.fullLoop = !state.fullLoop;
    app.fullPlayer.setLoop(state.fullLoop);
    syncFullLoop(document, state.fullLoop);
    persist();
  }

  function masterVolume(value) {
    state.masterVolume = value;
    app.player.setVolume(value);
    app.fullPlayer.setVolume(value);
    persist();
  }

  function seek(ratio) {
    if (!app.current) return;
    app.player.seek(ratio * app.current.duration);
    app.handleTick();
  }

  function fullSeek(ratio) {
    if (!app.fullCurrent) return;
    app.fullPlayer.seek(ratio * app.fullCurrent.duration);
    app.handleFullTick();
  }

  function playToggle() {
    if (app.current) app.player.toggle();
  }

  function playFromStart() {
    if (!app.current) return;
    app.player.seek(0);
    app.player.play();
    app.handleTick(0);
  }

  function fullPlayToggle() {
    if (app.fullCurrent) app.fullPlayer.toggle();
  }

  function fullPlayFromStart() {
    if (!app.fullCurrent) return;
    app.fullPlayer.seek(0);
    app.fullPlayer.play();
    app.handleFullTick(0);
  }

  function download() {
    if (!app.current) return;
    downloadBlob(encodeWav(app.current.buffer), wavFilename(state.song));
  }

  function downloadFull() {
    if (!app.fullCurrent) return;
    downloadBlob(encodeWav(app.fullCurrent.buffer), wavFilename(state.song, app.fullCurrent.patterns));
  }

  function keydown(event) {
    if (event.code !== 'Space' || event.repeat || event.ctrlKey || event.metaKey || event.altKey) return;
    const target = event.target;
    if (target instanceof Element && target.closest('input, select, textarea, button, a, [contenteditable="true"]')) return;
    event.preventDefault();
    playToggle();
  }

  return { loopToggle, fullLoopToggle, masterVolume, seek, fullSeek, playToggle, playFromStart, fullPlayToggle, fullPlayFromStart, download, downloadFull, keydown };
}
