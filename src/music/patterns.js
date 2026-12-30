import { CHANNEL_IDS, PATTERN_RANGE } from '../config.js';
import { clamp } from '../utils/format.js';

export function defaultMasks(count) {
  return Array.from({ length: count }, () => [...CHANNEL_IDS]);
}

export function sanitizePatterns(raw) {
  const candidate = Number.isFinite(Number(raw?.count)) ? Math.round(Number(raw.count)) : PATTERN_RANGE.default;
  const count = clamp(candidate, PATTERN_RANGE.min, PATTERN_RANGE.max);
  const rawMasks = Array.isArray(raw?.masks) ? raw.masks : [];
  const masks = Array.from({ length: count }, (_, index) => {
    const source = rawMasks[index];
    if (!Array.isArray(source)) return [...CHANNEL_IDS];
    return [...new Set(source.filter((id) => CHANNEL_IDS.includes(id)))];
  });
  return { count, masks };
}

export function setPatternCount(patterns, value) {
  const candidate = Number.isFinite(Number(value)) ? Math.round(Number(value)) : patterns.count;
  const count = clamp(candidate, PATTERN_RANGE.min, PATTERN_RANGE.max);
  const masks = patterns.masks.slice(0, count);
  while (masks.length < count) masks.push([...(patterns.masks.at(-1) ?? CHANNEL_IDS)]);
  return { count, masks };
}

export function togglePatternInstrument(patterns, index, id) {
  const mask = patterns.masks[index];
  if (!mask || !CHANNEL_IDS.includes(id)) return false;
  const active = !mask.includes(id);
  patterns.masks[index] = active ? [...mask, id] : mask.filter((item) => item !== id);
  return active;
}

export function randomizePatternMasks(patterns, random = Math.random) {
  const odds = { drums: 0.62, bass: 0.68, hihat: 0.46, synth: 0.46, pad: 0.42, lead: 0.46, vocals: 0.36 };
  const masks = patterns.masks.map(() => {
    const mask = CHANNEL_IDS.filter((id) => random() < odds[id]);
    if (mask.length) return mask;
    return [CHANNEL_IDS[Math.floor(random() * CHANNEL_IDS.length)]];
  });
  if (masks.length > 1 && masks.every((mask) => mask.join() === masks[0].join())) {
    const index = Math.floor(random() * masks.length);
    const id = CHANNEL_IDS[Math.floor(random() * CHANNEL_IDS.length)];
    masks[index] = masks[index].includes(id) ? masks[index].filter((item) => item !== id) : [...masks[index], id];
    if (!masks[index].length) masks[index] = [id];
  }
  patterns.masks = masks;
  return masks;
}
