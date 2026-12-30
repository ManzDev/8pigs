import { downloadBlob } from './audio/wav.js';
import { buildConfig } from './jsonConfig.js';
import { encodeMidi } from './export/midiFile.js';
import { buildMidiSong } from './export/midiSong.js';
import { exportFilename } from './export/filename.js';

export function createExportActions(app) {
  const { state } = app;

  function downloadFullMidi() {
    const data = buildMidiSong(state.song, state.channels, state.patterns);
    const bytes = encodeMidi(data);
    const blob = new Blob([bytes], { type: 'audio/midi' });
    downloadBlob(blob, exportFilename(state.song, 'mid', state.patterns.count));
  }

  function downloadFullJson() {
    const json = JSON.stringify(buildConfig(state), null, 2);
    const blob = new Blob([json], { type: 'application/json' });
    downloadBlob(blob, exportFilename(state.song, 'json', state.patterns.count));
  }

  return { downloadFullMidi, downloadFullJson };
}
