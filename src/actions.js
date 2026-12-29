import { randomizeSong, rerollAll, rerollChannel, saveState } from './state.js';
import { debounce } from './utils/format.js';
import { updateDetails } from './ui/details.js';
import { updateChannelSeed, updateChannelUser } from './ui/channels.js';
import { createPlaybackActions } from './playbackActions.js';
import { createStructureActions } from './structureActions.js';
import { createJsonActions } from './jsonActions.js';

export function createActions(app) {
  const persist = debounce(() => saveState(app.state), 240);
  const renderBase = debounce(() => app.render(), 110);
  const renderFull = debounce(() => app.renderFull(), 110);
  const resize = debounce(() => app.onResize?.(), 130);
  const scheduleRender = () => { renderBase(); renderFull(); };
  const scheduleFullRender = () => renderFull();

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

  function updateChannelsTwitchLabels() {
    app.state.channels.forEach((channel) => {
      updateChannelSeed(app.ui.channels, channel.id, channel.seed);
      updateChannelUser(app.ui.channels, channel.id, channel.twitchUser, app.state.twitch.enabled);
    });
  }

  function newVariation() {
    rerollAll(app.state);
    updateChannelsTwitchLabels();
    persist();
    scheduleRender();
  }

  function rerollChannelSeed(id) {
    rerollChannel(app.state, id);
    const channel = app.state.channels.find((item) => item.id === id);
    updateChannelSeed(app.ui.channels, id, channel.seed);
    updateChannelUser(app.ui.channels, id, channel.twitchUser, app.state.twitch.enabled);
    persist();
    scheduleRender();
  }

  const playback = createPlaybackActions(app, persist);
  const structure = createStructureActions(app, { persist, scheduleFullRender });
  const json = createJsonActions(app, { persist, scheduleRender });
  return {
    songChange, mixChange, newSong, newVariation, rerollChannelSeed, resize, persist, scheduleRender, scheduleFullRender,
    ...playback, ...structure, ...json,
  };
}
