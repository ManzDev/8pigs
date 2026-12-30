import instruments from './instruments/index.js';
import { randomizePatternMasks, setPatternCount as resizePatterns, togglePatternInstrument } from './music/patterns.js';
import { renderPatterns, syncPatternControls, updatePatternCell } from './ui/patterns.js';
import { syncInstrumentsCollapse } from './ui/collapse.js';

export function createStructureActions(app, { persist, scheduleFullRender }) {
  function refreshStructure() {
    renderPatterns(app.ui.patterns, app.state, instruments);
    syncPatternControls(document, app.state);
  }

  function togglePattern(patternIndex, id) {
    const active = togglePatternInstrument(app.state.patterns, patternIndex, id);
    updatePatternCell(app.ui.patterns, app.state, patternIndex, id, active);
    persist();
    scheduleFullRender();
  }

  function setPatternCount(value) {
    Object.assign(app.state.patterns, resizePatterns(app.state.patterns, value));
    refreshStructure();
    persist();
    scheduleFullRender();
  }

  function randomizePatterns() {
    randomizePatternMasks(app.state.patterns);
    refreshStructure();
    persist();
    scheduleFullRender();
  }

  function toggleInstruments() {
    app.state.instrumentsCollapsed = !app.state.instrumentsCollapsed;
    syncInstrumentsCollapse(document, app.state.instrumentsCollapsed);
    persist();
    if (!app.state.instrumentsCollapsed) app.onResize?.();
  }

  return { togglePattern, setPatternCount, randomizePatterns, toggleInstruments };
}
