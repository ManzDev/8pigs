export function bindChannelDrop(root, state, onAssignUser) {
  const clearTargets = () => {
    root.querySelectorAll('.channel.is-drop-target').forEach((row) => row.classList.remove('is-drop-target'));
  };

  root.addEventListener('dragover', (event) => {
    if (!state.twitch.enabled) return;
    const row = event.target.closest('.channel');
    if (!row) return;
    event.preventDefault();
    event.dataTransfer.dropEffect = 'copy';
    if (!row.classList.contains('is-drop-target')) {
      clearTargets();
      row.classList.add('is-drop-target');
    }
  });

  root.addEventListener('dragleave', (event) => {
    const row = event.target.closest('.channel');
    if (!row || row.contains(event.relatedTarget)) return;
    row.classList.remove('is-drop-target');
  });

  root.addEventListener('drop', (event) => {
    if (!state.twitch.enabled) return;
    const row = event.target.closest('.channel');
    if (!row) return;
    event.preventDefault();
    clearTargets();
    const username = event.dataTransfer.getData('text/plain');
    if (username) onAssignUser(row.dataset.channel, username);
  });

  document.addEventListener('dragend', clearTargets);
}
