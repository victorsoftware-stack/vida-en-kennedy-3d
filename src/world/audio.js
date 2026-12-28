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

  let trafficGain = null;
  let radioEnabled = false;
  let radioTimer = 0;
  let radioStep = 0;
  let cityCueTimer = 5.0;

  function ensureTrafficBed() {
    if (!ctx || trafficGain) return;
    const bufferSize = ctx.sampleRate * 2;
    const buf = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
    const data = buf.getChannelData(0);
    let last = 0;
    for (let i = 0; i < bufferSize; i++) {
      const w = Math.random() * 2 - 1;
      last = (last + 0.04 * w) / 1.04;
      data[i] = last * 3.0;
    }
    const src = ctx.createBufferSource();
    src.buffer = buf;
    src.loop = true;

    const filt = ctx.createBiquadFilter();
    filt.type = 'lowpass';
    filt.frequency.value = 190;

    trafficGain = ctx.createGain();
    trafficGain.gain.value = 0;
    src.connect(filt);
    filt.connect(trafficGain);
    trafficGain.connect(masterGain);
    src.start();
  }

  function playStationChime() {
    if (!enabled || !ctx || ctx.state !== 'running') return;
    const now = ctx.currentTime;
    const freqs = [587.33, 880.0]; // D5 -> A5 soft TransMilenio door chime
    freqs.forEach((f, idx) => {
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(f, now + idx * 0.16);
      g.gain.setValueAtTime(0.001, now + idx * 0.16);
      g.gain.linearRampToValueAtTime(0.028, now + idx * 0.16 + 0.02);
      g.gain.exponentialRampToValueAtTime(0.001, now + idx * 0.16 + 0.34);
      osc.connect(g);
      g.connect(masterGain);
      osc.start(now + idx * 0.16);
      osc.stop(now + idx * 0.16 + 0.36);
    });
  }

  function playMetroBeep() {
    if (!enabled || !ctx || ctx.state !== 'running') return;
    const now = ctx.currentTime;
    for (let k = 0; k < 2; k++) {
      const t = now + k * 0.24;
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(1180, t);
      g.gain.setValueAtTime(0.001, t);
      g.gain.linearRampToValueAtTime(0.014, t + 0.015);
      g.gain.exponentialRampToValueAtTime(0.001, t + 0.12);
      osc.connect(g);
      g.connect(masterGain);
      osc.start(t);
      osc.stop(t + 0.14);
    }
  }

  // Gentle procedural "Radio Kennedy" warm Andean lo-fi Rhodes chords (100% Web Audio, offline PWA!)
  const RADIO_CHORDS = [
    [220.0, 261.63, 329.63, 392.0], // Am7
    [174.61, 220.0, 261.63, 329.63], // Fmaj7
    [196.0, 246.94, 293.66, 392.0], // G6
    [164.81, 196.0, 246.94, 293.66], // Em7
  ];

  function playRadioChord(stepIdx) {
    if (!enabled || !radioEnabled || !ctx || ctx.state !== 'running') return;
    const now = ctx.currentTime;
    const chord = RADIO_CHORDS[stepIdx % RADIO_CHORDS.length];
    chord.forEach((freq, i) => {
      const osc = ctx.createOscillator();
      const filt = ctx.createBiquadFilter();
      const g = ctx.createGain();
      osc.type = i === 0 ? 'sine' : 'triangle';
      osc.frequency.setValueAtTime(freq, now + i * 0.045);
      filt.type = 'lowpass';
      filt.frequency.value = 920;
      g.gain.setValueAtTime(0.0008, now + i * 0.045);
      g.gain.linearRampToValueAtTime(i === 0 ? 0.028 : 0.015, now + i * 0.045 + 0.09);
      g.gain.exponentialRampToValueAtTime(0.0008, now + 1.95);
      osc.connect(filt);
      filt.connect(g);
      g.connect(masterGain);
      osc.start(now + i * 0.045);
      osc.stop(now + 2.02);
    });
  }

  function setRadioEnabled(next) {
    radioEnabled = Boolean(next);
    if (radioEnabled && !enabled) {
      setEnabled(true);
    }
    if (radioEnabled) {
      radioTimer = 0.05;
    }
    return radioEnabled;
  }

  function update(dt, nightFactor, playerLocalPos = null) {
    if (!enabled || !ctx || ctx.state !== 'running') return;
    ensureTrafficBed();

    if (windGain) {
      windGain.gain.setTargetAtTime(nightFactor > 0.5 ? 0.055 : 0.09, ctx.currentTime, 0.5);
    }

    // Spatial urban traffic hum based on proximity to Kennedy arterial avenues
    let nearMetro = false;
    let nearTM = false;
    let aveProximity = 0.15;
    if (playerLocalPos && Number.isFinite(playerLocalPos.u) && Number.isFinite(playerLocalPos.v)) {
      const dAmericas = Math.abs(playerLocalPos.v + 185);
      const dPrimero = Math.abs(playerLocalPos.v - 205);
      const dCali = Math.abs(playerLocalPos.u + 335);
      const dBoyaca = Math.abs(playerLocalPos.u - 310);
      const minD = Math.min(dAmericas, dPrimero, dCali, dBoyaca);
      aveProximity = Math.max(0.12, 1.0 - minD / 140);
      nearMetro = dPrimero < 65 && (Math.abs(playerLocalPos.u + 138) < 90 || Math.abs(playerLocalPos.u - 100) < 90);
      nearTM =
        (dAmericas < 48 && (Math.abs(playerLocalPos.u + 140) < 55 || Math.abs(playerLocalPos.u - 120) < 55)) ||
        (dCali < 48 && Math.abs(playerLocalPos.v + 40) < 55);
    }
    if (trafficGain) {
      const quietNight = nightFactor > 0.55 ? 0.55 : 1.0;
      trafficGain.gain.setTargetAtTime(0.08 * aveProximity * quietNight, ctx.currentTime, 0.45);
    }

    if (nightFactor < 0.4) {
      chirpTimer -= dt;
      if (chirpTimer <= 0) {
        playBirdChirp();
        chirpTimer = 4.5 + Math.random() * 6.5;
      }
    }

    cityCueTimer -= dt;
    if (cityCueTimer <= 0) {
      if (nearTM) {
        playStationChime();
        cityCueTimer = 8.5 + Math.random() * 5.0;
      } else if (nearMetro && nightFactor < 0.7) {
        playMetroBeep();
        cityCueTimer = 9.0 + Math.random() * 6.0;
      } else {
        cityCueTimer = 6.0;
      }
    }

    if (radioEnabled) {
      radioTimer -= dt;
      if (radioTimer <= 0) {
        playRadioChord(radioStep++);
        radioTimer = 2.15;
      }
    }
  }

  return {
    setEnabled,
    isEnabled: () => enabled,
    setRadioEnabled,
    isRadioEnabled: () => radioEnabled,
    playClick,
    playHorn,
    setEngine,
    setRain,
    playFootstep,
    update,
  };
}
