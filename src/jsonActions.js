import instruments from './instruments/index.js';
import { parseConfig } from './jsonConfig.js';
import { updateDetails } from './ui/details.js';
import { renderChannels } from './ui/channels.js';
import { renderPatterns, syncPatternControls } from './ui/patterns.js';
import { setJsonStatus } from './ui/jsonPanel.js';

export function createJsonActions(app, { persist, scheduleRender }) {
  function applyJson(text) {
    try {
      const config = parseConfig(text, app.state);
      app.state.song = config.song;
      app.state.channels = config.channels;
      app.state.patterns = config.patterns;
      updateDetails(app.ui.details, app.state);
      renderChannels(app.ui.channels, app.state, instruments);
      renderPatterns(app.ui.patterns, app.state, instruments);
      syncPatternControls(document, app.state);
      setJsonStatus(document, 'CANCIÓN RECONSTRUIDA');
      persist();
      scheduleRender();
    } catch (error) {
      setJsonStatus(document, error.message || 'JSON NO VÁLIDO', 'error');
    }
  }

  return { applyJson };
}
