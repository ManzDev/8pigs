import { createApp } from './app.js';
import instruments from './instruments/index.js';
import { createActions } from './actions.js';
import { hydrateIcons } from './utils/icons.js';
import { renderDetails, updateDetails } from './ui/details.js';
import { bindChannels, renderChannels } from './ui/channels.js';
import { setupTwitch } from './twitch/setup.js';
import { bindPlayerPanel, syncLoop, syncMaster } from './ui/playerPanel.js';
import { bindFullPlayerPanel, syncFullLoop } from './ui/fullPlayer.js';
import { bindPatterns, renderPatterns, syncPatternControls } from './ui/patterns.js';
import { syncInstrumentsCollapse } from './ui/collapse.js';
import { bindJsonImport, bindJsonPanel, syncJsonPanel } from './ui/jsonPanel.js';

const q = (selector) => document.querySelector(selector);
const ui = {
  newSong: q('#new-song-btn'), newVariation: q('#new-variation-btn'), details: q('#details-controls'),
  channels: q('#channel-list'), twitch: q('#panel-twitch'), canvas: q('#waveform'),
  fullCanvas: q('#full-waveform'), patterns: q('#panel-patterns'), instrumentsToggle: q('#instruments-toggle'),
  json: q('#panel-json'),
};
const app = createApp(ui);
const { state, player, fullPlayer } = app;
const actions = createActions(app);
app.persist = actions.persist;

hydrateIcons(document);
renderDetails(ui.details, state, { onSongChange: actions.songChange });
renderChannels(ui.channels, state, instruments);
renderPatterns(ui.patterns, state, instruments);
syncPatternControls(document, state);
syncInstrumentsCollapse(document, state.instrumentsCollapsed);
syncJsonPanel(document, state);
bindJsonPanel(ui.json, { onApply: actions.applyJson });
bindJsonImport(document, { onImport: actions.applyJson });
const twitchActions = setupTwitch(app, ui, actions);
bindChannels(ui.channels, state, {
  onMixChange: actions.mixChange,
  onRerollChannel: actions.rerollChannelSeed,
  onAssignUser: twitchActions.assignUser,
});
bindPlayerPanel(document, {
  onRestart: actions.playFromStart,
  onPlayToggle: actions.playToggle,
  onLoopToggle: actions.loopToggle,
  onMasterVolume: actions.masterVolume,
  onSeek: actions.seek,
  onDownload: actions.download,
});
bindFullPlayerPanel(document, {
  onRestart: actions.fullPlayFromStart,
  onPlayToggle: actions.fullPlayToggle,
  onLoopToggle: actions.fullLoopToggle,
  onDownload: actions.downloadFull,
  onDownloadMidi: actions.downloadFullMidi,
  onDownloadJson: actions.downloadFullJson,
  onSeek: actions.fullSeek,
});
bindPatterns(ui.patterns, {
  onTogglePattern: actions.togglePattern,
  onPatternCount: actions.setPatternCount,
  onRandomizePatterns: actions.randomizePatterns,
});
ui.instrumentsToggle?.addEventListener('click', actions.toggleInstruments);
q('#quick-play-btn')?.addEventListener('click', actions.playToggle);
ui.newSong.addEventListener('click', actions.newSong);
ui.newVariation.addEventListener('click', actions.newVariation);
window.addEventListener('resize', actions.resize);
window.addEventListener('keydown', actions.keydown);
syncLoop(document, state.loop);
syncFullLoop(document, state.fullLoop);
syncMaster(document, state.masterVolume);
player.setVolume(state.masterVolume);
fullPlayer.setVolume(state.masterVolume);
player.setLoop(state.loop);
fullPlayer.setLoop(state.fullLoop);
updateDetails(ui.details, state);
app.render();
app.renderFull();
