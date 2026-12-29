import { TAIL_SECONDS } from './config.js';
import { scaleLabel } from './ui/details.js';

export function updateHero(ui, state) {
  const { song } = state;
  const seconds = (song.bars * 4 * 60) / song.bpm + TAIL_SECONDS;
  ui.heroKey.textContent = song.key;
  ui.heroScale.textContent = scaleLabel(song.scale).toUpperCase();
  ui.heroBpm.textContent = String(song.bpm);
  ui.heroBars.textContent = String(song.bars).padStart(2, '0');
  ui.heroDuration.textContent = `${seconds.toFixed(1)}s`;
}
