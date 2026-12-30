import { SAMPLE_RATE } from '../config.js';
import { generateArrangement } from '../music/song.js';
import { buildMixBus, renderParts } from './mix.js';

const TAIL_SECONDS = 0.5;
const FADE_SECONDS = 0.02;

async function renderPattern(songCtx, parts, allowed, frames) {
  const offline = new OfflineAudioContext(2, frames, SAMPLE_RATE);
  const mix = buildMixBus(offline);
  renderParts(offline, mix, songCtx, parts, allowed);
  return offline.startRendering();
}

export async function renderFullSong(song, channels, patterns) {
  const arrangement = generateArrangement(song, channels);
  const { ctx: songCtx, parts } = arrangement;
  const duration = songCtx.totalBeats * songCtx.spb;
  const baseFrames = Math.ceil(duration * SAMPLE_RATE);
  const masks = patterns.masks;
  const totalFrames = baseFrames * masks.length;
  const tailFrames = Math.ceil(TAIL_SECONDS * SAMPLE_RATE);
  const buffer = new AudioBuffer({ length: totalFrames, numberOfChannels: 2, sampleRate: SAMPLE_RATE });
  const outs = Array.from({ length: 2 }, (_, c) => buffer.getChannelData(c));

  for (let p = 0; p < masks.length; p++) {
    const allowed = new Set(masks[p]);
    if (!allowed.size) continue;
    const rendered = await renderPattern(songCtx, parts, allowed, baseFrames + tailFrames);
    const offset = p * baseFrames;
    for (let c = 0; c < 2; c++) {
      const src = rendered.getChannelData(c);
      const dst = outs[c];
      const limit = Math.min(src.length, totalFrames - offset);
      for (let i = 0; i < limit; i++) dst[offset + i] += src[i];
    }
  }

  const fade = Math.min(Math.floor(FADE_SECONDS * SAMPLE_RATE), Math.floor(totalFrames / 2));
  for (const dst of outs) {
    for (let i = 0; i < fade; i++) dst[totalFrames - 1 - i] *= i / fade;
  }
  return { buffer, arrangement, duration: totalFrames / SAMPLE_RATE, patterns: masks.length };
}
