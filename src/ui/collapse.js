export function syncInstrumentsCollapse(root, collapsed) {
  if (!root) return;
  const body = root.querySelector('#instruments-body');
  const panel = root.querySelector('#panel-channels');
  const button = root.querySelector('#instruments-toggle');
  if (!body || !panel || !button) return;
  body.hidden = collapsed;
  panel.classList.toggle('is-collapsed', collapsed);
  button.setAttribute('aria-expanded', String(!collapsed));
  button.classList.toggle('is-collapsed', collapsed);
  const label = button.querySelector('[data-collapse-label]');
  if (label) label.textContent = collapsed ? 'EXPANDIR' : 'COLAPSAR';
}
