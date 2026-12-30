import { buildConfig } from '../jsonConfig.js';

const q = (root, selector) => root.querySelector(selector);

export function setJsonStatus(root, message, status = 'ready') {
  const node = q(root, '#json-status');
  if (!node) return;
  node.textContent = message;
  node.dataset.state = status;
}

export function syncJsonPanel(root, state) {
  const editor = q(root, '#json-config');
  if (!editor || document.activeElement === editor) return;
  editor.value = JSON.stringify(buildConfig(state), null, 2);
}

export function bindJsonImport(root, handlers) {
  const button = q(root, '#import-json-btn');
  const input = q(root, '#import-json-input');
  if (!button || !input) return;
  button.addEventListener('click', () => input.click());
  input.addEventListener('change', async () => {
    const file = input.files?.[0];
    if (!file) return;
    try {
      const text = await file.text();
      handlers.onImport(text);
    } catch {
      setJsonStatus(document, 'NO SE PUDO LEER EL ARCHIVO', 'error');
    } finally {
      input.value = '';
    }
  });
}

export function bindJsonPanel(root, handlers) {
  if (!root) return;
  const editor = q(root, '#json-config');
  if (!editor) return;
  q(root, '#json-copy-btn')?.addEventListener('click', async () => {
    try {
      await navigator.clipboard.writeText(editor.value);
    } catch {
      editor.select();
      document.execCommand('copy');
    }
    setJsonStatus(root, 'COPIADO AL PORTAPAPELES');
  });
  q(root, '#json-apply-btn')?.addEventListener('click', () => handlers.onApply(editor.value));
  editor.addEventListener('input', () => {
    const status = q(root, '#json-status');
    if (status) status.textContent = '';
  });
}
