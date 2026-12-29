import { createState } from './state.js';
import instruments from './instruments/index.js';
import { renderSong } from './audio/engine.js';
import { Player } from './audio/player.js';
import { createActions } from './actions.js';
import { hydrateIcons } from './utils/icons.js';
import { renderDetails, updateDetails } from './ui/details.js';
import { bindChannels, renderChannels, updateChannels } from './ui/channels.js';
import { buildWaveform, paintWaveform } from './ui/waveform.js';
import { setupTwitch } from './twitch/setup.js';
import {
  bindPlayerPanel, setPlayingUI, setReadyUI, setRenderStatus,
  syncLoop, syncMaster, updateProgress, updateTrackStats,
} from './ui/playerPanel.js';

const ui = {
  newSong: document.querySelector('#new-song-btn'),
  newVariation: document.querySelector('#new-variation-btn'),
  details: document.querySelector('#details-controls'),
  channels: document.querySelector('#channel-list'),
  twitch: document.querySelector('#panel-twitch'),
  canvas: document.querySelector('#waveform'),
};

const state = createState();
const app = {
  state, ui, current: null, renderToken: 0,
  player: null, onResize: null, render: renderApp, handleTick,
};
const player = new Player({
  onTick: (time) => handleTick(time),
  onStateChange: (playing) => setPlayingUI(document, playing),
});
app.player = player;
const actions = createActions(app);

function handleTick(time = player.position) {
  const duration = app.current?.duration ?? 0;
  updateProgress(document, time, duration);
  if (app.current?.buffer) paintWaveform(ui.canvas, duration > 0 ? Math.min(1, time / duration) : 0);
}

function onResize() {
  if (!app.current) return;
  buildWaveform(ui.canvas, app.current.buffer);
  paintWaveform(ui.canvas, app.current.duration ? player.position / app.current.duration : 0);
  updateChannels(ui.channels, state, app.current.arrangement);
}

async function renderApp() {
  const token = ++app.renderToken;
  setRenderStatus(document, 'rendering', 'SINTETIZANDO…');
  const started = performance.now();
  try {
    const result = await renderSong(state.song, state.channels);
    const renderMs = Math.round(performance.now() - started);
    if (token !== app.renderToken) return;
    app.current = { ...result, renderMs };
    buildWaveform(ui.canvas, result.buffer);
    updateChannels(ui.channels, state, result.arrangement);
    updateTrackStats(document, result.arrangement.ctx, result.duration);
    setReadyUI(document, { duration: result.duration, loop: state.loop, volume: state.masterVolume, renderMs });
    player.load(result.buffer);
    handleTick(player.position);
    actions.persist();
  } catch (error) {
    if (token !== app.renderToken) return;
    console.error('[8PIGS] render failed', error);
    setRenderStatus(document, 'error', 'ERROR DE SÍNTESIS');
  }
}

app.onResize = onResize;
hydrateIcons(document);
renderDetails(ui.details, state, { onSongChange: actions.songChange });
renderChannels(ui.channels, state, instruments);
const twitchActions = setupTwitch(app, ui, actions);
bindChannels(ui.channels, state, {
  onMixChange: actions.mixChange,
  onRerollChannel: actions.rerollChannelSeed,
  onAssignUser: twitchActions.assignUser,
});
bindPlayerPanel(document, {
  onPlayToggle: actions.playToggle,
  onLoopToggle: actions.loopToggle,
  onMasterVolume: actions.masterVolume,
  onSeek: actions.seek,
  onDownload: actions.download,
});
ui.newSong.addEventListener('click', actions.newSong);
ui.newVariation.addEventListener('click', actions.newVariation);
window.addEventListener('resize', actions.resize);
window.addEventListener('keydown', actions.keydown);
syncLoop(document, state.loop);
syncMaster(document, state.masterVolume);
player.setVolume(state.masterVolume);
player.setLoop(state.loop);
updateDetails(ui.details, state);
renderApp();
