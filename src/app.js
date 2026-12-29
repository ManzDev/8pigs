import { createState } from './state.js';
import { Player } from './audio/player.js';
import { renderSong } from './audio/engine.js';
import { renderFullSong } from './audio/fullSong.js';
import { buildWaveform, paintWaveform } from './ui/waveform.js';
import { updateChannels } from './ui/channels.js';
import { updateTrackStats, updateProgress, setPlayingUI, setReadyUI, setRenderStatus } from './ui/playerPanel.js';
import { updateFullProgress, setFullPlayingUI, setFullReadyUI, setFullRenderStatus } from './ui/fullPlayer.js';
import { syncJsonPanel } from './ui/jsonPanel.js';

export function createApp(ui) {
  const state = createState();
  const app = {
    state, ui, current: null, fullCurrent: null, renderToken: 0, fullToken: 0,
    player: null, fullPlayer: null, onResize: null, persist: () => {},
    render: renderBase, renderFull: renderFullApp, handleTick, handleFullTick,
  };
  const player = new Player({
    onTick: (time) => handleTick(time),
    onStateChange: (playing) => { setPlayingUI(document, playing); if (playing) app.fullPlayer?.pause(); },
  });
  const fullPlayer = new Player({
    onTick: (time) => handleFullTick(time),
    onStateChange: (playing) => { setFullPlayingUI(document, playing); if (playing) app.player?.pause(); },
  });
  app.player = player;
  app.fullPlayer = fullPlayer;

  function handleTick(time = player.position) {
    const duration = app.current?.duration ?? 0;
    updateProgress(document, time, duration);
    if (app.current?.buffer) paintWaveform(ui.canvas, duration > 0 ? Math.min(1, time / duration) : 0);
  }

  function handleFullTick(time = fullPlayer.position) {
    const duration = app.fullCurrent?.duration ?? 0;
    updateFullProgress(document, time, duration);
    if (app.fullCurrent?.buffer) paintWaveform(ui.fullCanvas, duration > 0 ? Math.min(1, time / duration) : 0);
  }

  async function renderBase() {
    const token = ++app.renderToken;
    setRenderStatus(document, 'rendering', 'SINTETIZANDO…');
    const started = performance.now();
    try {
      const result = await renderSong(state.song, state.channels);
      if (token !== app.renderToken) return;
      app.current = { ...result, renderMs: Math.round(performance.now() - started) };
      buildWaveform(ui.canvas, result.buffer);
      updateChannels(ui.channels, state, result.arrangement);
      updateTrackStats(document, result.arrangement.ctx, result.duration);
      setReadyUI(document, { duration: result.duration, loop: state.loop, volume: state.masterVolume, renderMs: app.current.renderMs });
      player.load(result.buffer);
      handleTick(player.position);
      syncJsonPanel(document, state);
      app.persist();
    } catch (error) {
      if (token !== app.renderToken) return;
      console.error('[8PIGS] render failed', error);
      setRenderStatus(document, 'error', 'ERROR DE SÍNTESIS');
    }
  }

  async function renderFullApp() {
    const token = ++app.fullToken;
    setFullRenderStatus(document, 'rendering', 'SINTETIZANDO…');
    const started = performance.now();
    try {
      const result = await renderFullSong(state.song, state.channels, state.patterns);
      if (token !== app.fullToken) return;
      app.fullCurrent = { ...result, renderMs: Math.round(performance.now() - started) };
      buildWaveform(ui.fullCanvas, result.buffer);
      setFullReadyUI(document, { duration: result.duration, loop: state.fullLoop, renderMs: app.fullCurrent.renderMs, patterns: state.patterns.count });
      fullPlayer.load(result.buffer);
      handleFullTick(fullPlayer.position);
      syncJsonPanel(document, state);
      app.persist();
    } catch (error) {
      if (token !== app.fullToken) return;
      console.error('[8PIGS] full render failed', error);
      setFullRenderStatus(document, 'error', 'ERROR DE SÍNTESIS');
    }
  }

  app.onResize = () => {
    if (app.current) {
      buildWaveform(ui.canvas, app.current.buffer);
      paintWaveform(ui.canvas, app.current.duration ? player.position / app.current.duration : 0);
      updateChannels(ui.channels, state, app.current.arrangement);
    }
    if (app.fullCurrent) {
      buildWaveform(ui.fullCanvas, app.fullCurrent.buffer);
      paintWaveform(ui.fullCanvas, app.fullCurrent.duration ? fullPlayer.position / app.fullCurrent.duration : 0);
    }
  };
  return app;
}
