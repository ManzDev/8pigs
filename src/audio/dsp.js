const pulseCache = new WeakMap();
const noiseCache = new WeakMap();

export function pulseWave(ctx, duty = 0.25) {
  let cache = pulseCache.get(ctx);
  if (!cache) pulseCache.set(ctx, (cache = new Map()));
  if (!cache.has(duty)) {
    const harmonics = 32;
    const real = new Float32Array(harmonics + 1);
    const imag = new Float32Array(harmonics + 1);
    for (let n = 1; n <= harmonics; n++) {
      const angle = Math.PI * n * duty;
      real[n] = Math.sin(2 * angle) / (Math.PI * n);
      imag[n] = (1 - Math.cos(2 * angle)) / (Math.PI * n);
    }
    cache.set(duty, ctx.createPeriodicWave(real, imag));
  }
  return cache.get(duty);
}

function noiseBuffer(ctx) {
  if (noiseCache.has(ctx)) return noiseCache.get(ctx);
  const length = Math.ceil(ctx.sampleRate * 2.5);
  const buffer = ctx.createBuffer(1, length, ctx.sampleRate);
  const data = buffer.getChannelData(0);
  let state = 0x1234567;
  for (let i = 0; i < length; i++) {
    state ^= state << 13;
    state ^= state >>> 17;
    state ^= state << 5;
    data[i] = ((state >>> 0) / 0xffffffff) * 2 - 1;
  }
  noiseCache.set(ctx, buffer);
  return buffer;
}

export function noise(ctx) {
  const source = ctx.createBufferSource();
  source.buffer = noiseBuffer(ctx);
  source.loop = true;
  return source;
}

export function ampEnvelope(param, start, duration, peak, options = {}) {
  const { a = 0.004, d = 0.06, s = 0.72, r = 0.04 } = options;
  const attack = Math.min(a, Math.max(duration * 0.3, 0.001));
  const release = Math.max(r, 0.01);
  const sustain = Math.max(peak * s, 0.0003);
  const decayEnd = start + Math.min(duration, attack + d);
  param.setValueAtTime(0.0001, start);
  param.linearRampToValueAtTime(Math.max(peak, 0.0004), start + attack);
  param.exponentialRampToValueAtTime(sustain, decayEnd);
  if (start + duration > decayEnd) param.setValueAtTime(sustain, start + duration);
  param.exponentialRampToValueAtTime(0.0001, start + duration + release);
}
