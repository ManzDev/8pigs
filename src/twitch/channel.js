export const DEFAULT_CHANNEL = 'manzdev';

export function normalizeChannel(value) {
  const clean = String(value ?? '')
    .trim()
    .replace(/^#/, '')
    .toLowerCase()
    .replace(/[^a-z0-9_]/g, '')
    .slice(0, 25);
  return clean || DEFAULT_CHANNEL;
}
