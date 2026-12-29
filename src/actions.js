import { downloadBlob, encodeWav, wavFilename } from './audio/wav.js';
import { randomizeSong, rerollAll, rerollChannel, saveState } from './state.js';
import { debounce } from './utils/format.js';
import { updateDetails } from './ui/details.js';
import { updateChannelSeed, updateChannelUser } from './ui/channels.js';
import { syncLoop } from './ui/playerPanel.js';

export function createActions(app) {
  const persist = debounce(() => saveState(app.state), 240);
  const scheduleRender = debounce(() => app.render(), 110);
  const resize = debounce(() => app.onResize?.(), 130);

  function songChange(patch) {
    let changed = false;
    for (const [key, value] of Object.entries(patch)) {
      if (app.state.song[key] !== value) {
        app.state.song[key] = value;
        changed = true;
      }
    }
    if (!changed) return;
    updateDetails(app.ui.details, app.state);
    persist();
    scheduleRender();
  }

  function mixChange() {
    persist();
    scheduleRender();
  }

  function newSong() {
    randomizeSong(app.state);
    updateDetails(app.ui.details, app.state);
    persist();
    scheduleRender();
  }

  function newVariation() {
    rerollAll(app.state);
    updateChannelsTwitchLabels();
    persist();
    scheduleRender();
  }

  function updateChannelsTwitchLabels() {
    app.state.channels.forEach((channel) => {
      updateChannelSeed(app.ui.channels, channel.id, channel.seed);
      updateChannelUser(app.ui.channels, channel.id, channel.twitchUser, app.state.twitch.enabled);
    });
  }

  function rerollChannelSeed(id) {
    rerollChannel(app.state, id);
    const channel = app.state.channels.find((item) => item.id === id);
    updateChannelSeed(app.ui.channels, id, channel.seed);
    updateChannelUser(app.ui.channels, id, channel.twitchUser, app.state.twitch.enabled);
    persist();
    scheduleRender();
  }

  function loopToggle() {
    const { state, player } = app;
    state.loop = !state.loop;
    player.setLoop(state.loop);
    syncLoop(document, state.loop);
    persist();
  }

  function masterVolume(value) {
    app.state.masterVolume = value;
    app.player.setVolume(value);
    persist();
  }

  function seek(ratio) {
    if (!app.current) return;
    app.player.seek(ratio * app.current.duration);
    app.handleTick();
  }

  function playToggle() {
    if (app.current) app.player.toggle();
  }

  function download() {
    if (!app.current) return;
    downloadBlob(encodeWav(app.current.buffer), wavFilename(app.state.song));
  }

  function keydown(event) {
    if (event.code !== 'Space' || event.repeat || event.ctrlKey || event.metaKey || event.altKey) return;
    const target = event.target;
    if (target instanceof Element && target.closest('input, select, textarea, button, a, [contenteditable="true"]')) return;
    event.preventDefault();
    playToggle();
  }

  return { songChange, mixChange, newSong, newVariation, rerollChannelSeed, loopToggle, masterVolume, seek, playToggle, download, keydown, resize, persist, scheduleRender };
}
