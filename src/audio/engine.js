import { SAMPLE_RATE } from '../config.js';
import { generateArrangement } from '../music/song.js';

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

  const mix = offline.createGain();
  const comp = offline.createDynamicsCompressor();
  comp.threshold.value = -12;
  comp.knee.value = 16;
  comp.ratio.value = 3;
  comp.attack.value = 0.006;
  comp.release.value = 0.18;
  const master = offline.createGain();
  master.gain.value = 0.9;
  mix.connect(comp).connect(master).connect(offline.destination);

  for (const part of parts) {
    const { instrument, channel, events } = part;
    if (channel.muted || channel.volume <= 0 || !events.length) continue;
    const bus = offline.createGain();
    bus.gain.value = channel.volume;
    let input = bus;
    if (instrument.pan && typeof offline.createStereoPanner === 'function') {
      const panner = offline.createStereoPanner();
      panner.pan.value = instrument.pan;
      panner.connect(bus);
      input = panner;
    }
    instrument.render(offline, input, songCtx, events);
    bus.connect(mix);
  }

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
