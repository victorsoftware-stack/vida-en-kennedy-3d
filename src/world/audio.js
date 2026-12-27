export function createSoundscape() {
  let ctx = null;
  let masterGain = null;
  let windGain = null;
  let rainGain = null;
  let engineOsc = null;
  let engineGain = null;
  let enabled = false;
  let chirpTimer = 0;

  function ensureContext() {
    if (ctx) return;
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return;
    ctx = new AudioCtx();

    masterGain = ctx.createGain();
    masterGain.gain.value = 0;
    masterGain.connect(ctx.destination);

    // Soft Andean breeze (filtered pink-ish noise)
    const bufferSize = ctx.sampleRate * 2;
    const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    let lastOut = 0;
    for (let i = 0; i < bufferSize; i++) {
      const white = Math.random() * 2 - 1;
      data[i] = (lastOut + 0.02 * white) / 1.02;
      lastOut = data[i];
      data[i] *= 2.4;
    }

    const noise = ctx.createBufferSource();
    noise.buffer = buffer;
    noise.loop = true;

    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = 420;

    windGain = ctx.createGain();
    windGain.gain.value = 0.09;

    noise.connect(filter);
    filter.connect(windGain);
    windGain.connect(masterGain);
    noise.start();

    // Rain ambience (bandpass white noise)
    const rainBuf = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
    const rData = rainBuf.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      rData[i] = Math.random() * 2 - 1;
    }
    const rainSrc = ctx.createBufferSource();
    rainSrc.buffer = rainBuf;
    rainSrc.loop = true;

    const rainFilter = ctx.createBiquadFilter();
    rainFilter.type = 'bandpass';
    rainFilter.frequency.value = 1800;
    rainFilter.Q.value = 0.65;

    rainGain = ctx.createGain();
    rainGain.gain.value = 0;
    rainSrc.connect(rainFilter);
    rainFilter.connect(rainGain);
    rainGain.connect(masterGain);
    rainSrc.start();

    // Motorcycle engine hum (subtle sawtooth through lowpass)
    engineOsc = ctx.createOscillator();
    engineOsc.type = 'sawtooth';
    engineOsc.frequency.value = 62;
    const engFilter = ctx.createBiquadFilter();
    engFilter.type = 'lowpass';
    engFilter.frequency.value = 260;
    engineGain = ctx.createGain();
    engineGain.gain.value = 0;
    engineOsc.connect(engFilter);
    engFilter.connect(engineGain);
    engineGain.connect(masterGain);
    engineOsc.start();
  }

  function setEnabled(next) {
    enabled = next;
    if (enabled) {
      ensureContext();
      if (ctx && ctx.state === 'suspended') {
        ctx.resume().catch(() => {});
      }
    }
    if (masterGain && ctx) {
      masterGain.gain.setTargetAtTime(enabled ? 0.5 : 0, ctx.currentTime, 0.18);
    }
    return enabled;
  }

  function playClick(pitch = 620) {
    if (!enabled || !ctx || ctx.state !== 'running') return;
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(pitch, ctx.currentTime);
    osc.frequency.exponentialRampToValueAtTime(pitch * 0.6, ctx.currentTime + 0.07);
    g.gain.setValueAtTime(0.08, ctx.currentTime);
    g.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.08);
    osc.connect(g);
    g.connect(masterGain);
    osc.start();
    osc.stop(ctx.currentTime + 0.09);
  }

  function playHorn() {
    if (!enabled || !ctx || ctx.state !== 'running') return;
    const now = ctx.currentTime;
    for (const freq of [410, 515]) {
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.type = 'square';
      osc.frequency.setValueAtTime(freq, now);
      g.gain.setValueAtTime(0.001, now);
      g.gain.linearRampToValueAtTime(0.06, now + 0.02);
      g.gain.setValueAtTime(0.06, now + 0.18);
      g.gain.exponentialRampToValueAtTime(0.001, now + 0.24);
      osc.connect(g);
      g.connect(masterGain);
      osc.start(now);
      osc.stop(now + 0.25);
    }
  }

  function setEngine(speedAbs, active) {
    if (!engineOsc || !engineGain || !ctx) return;
    if (!enabled || !active || ctx.state !== 'running') {
      engineGain.gain.setTargetAtTime(0, ctx.currentTime, 0.08);
      return;
    }
    const freq = 58 + Math.min(28, speedAbs) * 5.2;
    const vol = 0.022 + Math.min(24, speedAbs) * 0.0022;
    engineOsc.frequency.setTargetAtTime(freq, ctx.currentTime, 0.06);
    engineGain.gain.setTargetAtTime(vol, ctx.currentTime, 0.06);
  }

  function setRain(isRaining) {
    if (!rainGain || !ctx) return;
    rainGain.gain.setTargetAtTime(isRaining ? 0.14 : 0, ctx.currentTime, 0.45);
  }

  function playFootstep() {
    if (!enabled || !ctx || ctx.state !== 'running') return;
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = 'sine';
    const base = 105 + Math.random() * 25;
    osc.frequency.setValueAtTime(base, ctx.currentTime);
    osc.frequency.exponentialRampToValueAtTime(48, ctx.currentTime + 0.05);
    g.gain.setValueAtTime(0.045, ctx.currentTime);
    g.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.06);
    osc.connect(g);
    g.connect(masterGain);
    osc.start();
    osc.stop(ctx.currentTime + 0.07);
  }

  function playBirdChirp() {
    if (!enabled || !ctx || ctx.state !== 'running') return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = 'sine';
    const f = 1900 + Math.random() * 900;
    osc.frequency.setValueAtTime(f, now);
    osc.frequency.exponentialRampToValueAtTime(f * 1.28, now + 0.09);
    osc.frequency.exponentialRampToValueAtTime(f * 0.92, now + 0.19);
    g.gain.setValueAtTime(0.001, now);
    g.gain.linearRampToValueAtTime(0.024, now + 0.03);
    g.gain.exponentialRampToValueAtTime(0.001, now + 0.21);
    osc.connect(g);
    g.connect(masterGain);
    osc.start(now);
    osc.stop(now + 0.22);
  }

  function update(dt, nightFactor) {
    if (!enabled || !ctx || ctx.state !== 'running') return;
    if (windGain) {
      windGain.gain.setTargetAtTime(nightFactor > 0.5 ? 0.055 : 0.095, ctx.currentTime, 0.5);
    }
    if (nightFactor < 0.4) {
      chirpTimer -= dt;
      if (chirpTimer <= 0) {
        playBirdChirp();
        chirpTimer = 4.5 + Math.random() * 6.5;
      }
    }
  }

  return {
    setEnabled,
    isEnabled: () => enabled,
    playClick,
    playHorn,
    setEngine,
    setRain,
    playFootstep,
    update,
  };
}
