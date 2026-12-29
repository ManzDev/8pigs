export function buildMixBus(offline) {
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
  return mix;
}

export function renderParts(offline, mix, songCtx, parts, allowed = null) {
  for (const part of parts) {
    const { instrument, channel, events } = part;
    if (channel.muted || channel.volume <= 0 || !events.length) continue;
    if (allowed && !allowed.has(instrument.id)) continue;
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
}
