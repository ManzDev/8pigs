import { SAMPLE_RATE } from '../config.js';
import { generateArrangement } from '../music/song.js';
import { buildMixBus, renderParts } from './mix.js';

// Extra render time past the loop point. Its audio is folded back into the
// start of the buffer so note tails wrap seamlessly when looping.
const WRAP_SECONDS = 0.5;

export async function renderSong(song, channels) {
  const arrangement = generateArrangement(song, channels);
  const { ctx: songCtx, parts } = arrangement;
  const duration = songCtx.totalBeats * songCtx.spb;
  const loopFrames = Math.ceil(duration * SAMPLE_RATE);
  const frames = loopFrames + Math.ceil(WRAP_SECONDS * SAMPLE_RATE);
  const offline = new OfflineAudioContext(2, frames, SAMPLE_RATE);
  const mix = buildMixBus(offline);
  renderParts(offline, mix, songCtx, parts);

  const rendered = await offline.startRendering();
  const buffer = new AudioBuffer({ length: loopFrames, numberOfChannels: 2, sampleRate: SAMPLE_RATE });
  for (let c = 0; c < buffer.numberOfChannels; c++) {
    const src = rendered.getChannelData(c);
    const dst = buffer.getChannelData(c);
    dst.set(src.subarray(0, loopFrames));
    for (let i = loopFrames; i < rendered.length; i++) {
      dst[(i - loopFrames) % loopFrames] += src[i];
    }
  }
  return { buffer, arrangement, duration };
}
