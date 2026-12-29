export class Player {
  constructor({ onTick, onStateChange } = {}) {
    Object.assign(this, {
      onTick, onStateChange, ctx: null, gain: null, source: null, buffer: null,
      offset: 0, startedAt: 0, playing: false, loop: false, volume: 0.8, frame: 0,
    });
  }
  get duration() { return this.buffer ? this.buffer.duration : 0; }
  get position() {
    if (!this.buffer) return 0;
    if (!this.playing) return this.offset;
    return (this.ctx.currentTime - this.startedAt) % this.buffer.duration;
  }
  ensureContext() {
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      this.ctx = new AudioCtx(); this.gain = this.ctx.createGain();
      this.gain.gain.value = this.volume; this.gain.connect(this.ctx.destination);
    }
    return this.ctx;
  }
  setVolume(value) {
    this.volume = value;
    if (this.gain && this.ctx) this.gain.gain.setTargetAtTime(value, this.ctx.currentTime, 0.015);
  }
  setLoop(loop) {
    this.loop = loop; if (this.source) this.source.loop = loop;
  }
  load(buffer) {
    const wasPlaying = this.playing;
    const ratio = this.duration > 0 ? this.position / this.duration : 0;
    this.stopSource(); this.buffer = buffer;
    this.offset = wasPlaying ? ratio * buffer.duration : Math.min(this.offset, buffer.duration);
    this.onStateChange?.(false); this.onTick?.(this.offset);
    if (wasPlaying && buffer.duration > 0) this.play();
  }
  async play() {
    if (!this.buffer || this.playing) return;
    const ctx = this.ensureContext();
    if (ctx.state === 'suspended') await ctx.resume();
    if (this.playing) return;
    if (this.offset >= this.buffer.duration - 0.03) this.offset = 0;
    this.startSource(this.offset);
  }
  pause() {
    if (!this.playing) return;
    this.offset = this.position;
    this.stopSource();
    this.onStateChange?.(false); this.onTick?.(this.offset);
  }
  toggle() { if (this.playing) this.pause(); else this.play(); }
  seek(time) {
    if (!this.buffer) return;
    const target = Math.max(0, Math.min(time, this.buffer.duration - 0.01));
    if (!this.playing) { this.offset = target; this.onTick?.(target); return; }
    this.stopSource(); this.startSource(target);
  }
  startSource(offset) {
    const source = this.ctx.createBufferSource();
    source.buffer = this.buffer;
    source.loop = this.loop;
    source.connect(this.gain);
    source.onended = () => {
      if (this.source !== source) return;
      this.source = null; this.playing = false; this.offset = 0;
      this.onStateChange?.(false); this.onTick?.(0);
    };
    source.start(0, offset);
    this.source = source; this.startedAt = this.ctx.currentTime - offset;
    this.playing = true; this.onStateChange?.(true); this.tick();
  }
  stopSource() {
    cancelAnimationFrame(this.frame);
    this.playing = false;
    if (!this.source) return;
    this.source.onended = null;
    try { this.source.stop(); } catch { /* already stopped */ }
    this.source.disconnect(); this.source = null;
  }
  tick() {
    cancelAnimationFrame(this.frame);
    const step = () => {
      if (!this.playing) return;
      this.onTick?.(this.position);
      this.frame = requestAnimationFrame(step);
    };
    this.frame = requestAnimationFrame(step);
  }
}
