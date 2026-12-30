export function exportFilename(song, ext, patternCount = 0) {
  const key = song.key.replace('#', 's');
  const suffix = patternCount > 0 ? `_x${patternCount}` : '';
  return `8pigs_${key}_${song.scale}_${song.bpm}bpm_${song.bars}bars${suffix}.${ext}`;
}
