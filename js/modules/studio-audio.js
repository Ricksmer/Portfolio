/**
 * Obsidian Atelier — Procedural Web Audio Ambient Lo-Fi Music Engine
 * - Minimal, warm, nocturnal dark-chrome Rhodes & velvet pad chord loop (~66 BPM)
 * - Zero external audio files, instant toggle with smooth fade-in / fade-out
 * - Exposes `getPulse()` (0..1) so the 3D Square Speaker woofer breathes with the beat
 */

// Lush nocturnal ambient progression: Cm9 -> Abmaj9 -> Fm9 -> G7sus4
const CHORDS = [
  { root: 65.41, notes: [130.81, 155.56, 196.00, 233.08, 293.66], melody: [587.33, 523.25, 392.00] }, // Cm9
  { root: 51.91, notes: [103.83, 130.81, 155.56, 196.00, 233.08], melody: [523.25, 466.16, 392.00] }, // Abmaj9
  { root: 87.31, notes: [174.61, 207.65, 261.63, 311.13, 392.00], melody: [622.25, 523.25, 466.16] }, // Fm9
  { root: 98.00, notes: [146.83, 196.00, 233.08, 261.63, 293.66], melody: [587.33, 523.25, 466.16] }  // Gm7/11
];

export function createStudioAudio(initialCfg = {}) {
  let ctx = null;
  let masterGain = null;
  let playing = false;
  let stepTimer = null;
  let barIdx = 0;
  let pulseLevel = 0;
  let lastBeatMs = 0;
  let unlockCleanup = null;
  let targetVolume = typeof initialCfg.volume === 'number' ? Math.max(0, Math.min(1, initialCfg.volume)) : 0.62;
  let customTrackUrl = (initialCfg.trackUrl && String(initialCfg.trackUrl).trim()) || '';
  let customAudioEl = null;
  let customSource = null;
  let customAnalyser = null;
  let customFreq = null;

  const configure = (cfg = {}) => {
    if (typeof cfg.volume === 'number' && !Number.isNaN(cfg.volume)) {
      targetVolume = Math.max(0, Math.min(1, cfg.volume));
      if (playing && ctx && masterGain) {
        const now = ctx.currentTime;
        masterGain.gain.cancelScheduledValues(now);
        masterGain.gain.linearRampToValueAtTime(Math.max(0.0001, targetVolume), now + 0.18);
      } else if (playing && customAudioEl) {
        customAudioEl.volume = targetVolume;
      }
    }
    if (cfg.trackUrl !== undefined) {
      const nextUrl = String(cfg.trackUrl || '').trim();
      if (nextUrl !== customTrackUrl) {
        const wasPlaying = playing;
        if (wasPlaying) stop();
        customTrackUrl = nextUrl;
        if (customAudioEl) {
          customAudioEl.pause();
          customAudioEl.src = customTrackUrl || '';
        }
        if (wasPlaying) start();
      }
    }
  };

  const clearUnlockListeners = () => {
    if (unlockCleanup) {
      unlockCleanup();
      unlockCleanup = null;
    }
  };

  const attachUnlockFallback = () => {
    if (unlockCleanup) return;
    const events = ['pointerdown', 'keydown', 'touchstart', 'click'];
    const unlock = () => {
      clearUnlockListeners();
      if (!playing || !ctx || !masterGain) return;
      ctx.resume().then(() => {
        if (!playing || !ctx || !masterGain) return;
        const now = ctx.currentTime;
        masterGain.gain.cancelScheduledValues(now);
        masterGain.gain.setValueAtTime(Math.max(0.0001, masterGain.gain.value), now);
        masterGain.gain.linearRampToValueAtTime(Math.max(0.0001, targetVolume), now + 0.65);
        if (customTrackUrl && customAudioEl) {
          customAudioEl.play().catch(() => {});
        } else {
          triggerBar();
          if (stepTimer) clearInterval(stepTimer);
          stepTimer = setInterval(triggerBar, 3600);
        }
      }).catch(() => {});
    };
    events.forEach((ev) => window.addEventListener(ev, unlock, { passive: true, capture: true }));
    unlockCleanup = () => events.forEach((ev) => window.removeEventListener(ev, unlock, { capture: true }));
  };

  const ensureContext = () => {
    if (ctx) return ctx;
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return null;
    ctx = new AudioCtx();
    masterGain = ctx.createGain();
    masterGain.gain.setValueAtTime(0.0001, ctx.currentTime);

    // Subtle studio lowpass warmth so highs stay velvety, never harsh
    const warmFilter = ctx.createBiquadFilter();
    warmFilter.type = 'lowpass';
    warmFilter.frequency.setValueAtTime(2400, ctx.currentTime);
    warmFilter.Q.setValueAtTime(0.7, ctx.currentTime);

    masterGain.connect(warmFilter);
    warmFilter.connect(ctx.destination);
    return ctx;
  };

  // Tactile mechanical switch click sound
  const playSwitchClick = (turnOn) => {
    const c = ensureContext();
    if (!c) return;
    if (c.state === 'suspended') c.resume().catch(() => {});
    const now = c.currentTime;
    const osc = c.createOscillator();
    const g = c.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(turnOn ? 520 : 340, now);
    osc.frequency.exponentialRampToValueAtTime(turnOn ? 1100 : 180, now + 0.032);
    g.gain.setValueAtTime(0.08, now);
    g.gain.exponentialRampToValueAtTime(0.0001, now + 0.045);
    osc.connect(g);
    g.connect(c.destination);
    osc.start(now);
    osc.stop(now + 0.05);
  };

  const triggerBar = () => {
    if (!playing || !ctx || !masterGain) return;
    const now = ctx.currentTime;
    const chord = CHORDS[barIdx % CHORDS.length];
    barIdx++;
    lastBeatMs = performance.now();
    pulseLevel = 1.0;

    const barDur = 3.6; // ~66 BPM bar

    // 1. Deep velvety sub-bass note
    const subOsc = ctx.createOscillator();
    const subGain = ctx.createGain();
    subOsc.type = 'sine';
    subOsc.frequency.setValueAtTime(chord.root, now);
    subGain.gain.setValueAtTime(0.0001, now);
    subGain.gain.linearRampToValueAtTime(0.18, now + 0.25);
    subGain.gain.exponentialRampToValueAtTime(0.0001, now + barDur + 0.35);
    subOsc.connect(subGain);
    subGain.connect(masterGain);
    subOsc.start(now);
    subOsc.stop(now + barDur + 0.45);

    // 2. Warm detuned dark-Rhodes pad chord
    chord.notes.forEach((freq, i) => {
      const oscA = ctx.createOscillator();
      const oscB = ctx.createOscillator();
      const g = ctx.createGain();
      const f = ctx.createBiquadFilter();

      oscA.type = 'triangle';
      oscB.type = 'sine';
      oscA.frequency.setValueAtTime(freq, now);
      oscB.frequency.setValueAtTime(freq * 1.0035, now); // subtle analog chorus shimmer

      f.type = 'lowpass';
      f.frequency.setValueAtTime(980 + i * 110, now);
      f.frequency.exponentialRampToValueAtTime(420, now + barDur);

      const startAt = now + i * 0.045;
      g.gain.setValueAtTime(0.0001, startAt);
      g.gain.linearRampToValueAtTime(0.048, startAt + 0.22);
      g.gain.exponentialRampToValueAtTime(0.0001, startAt + barDur + 0.55);

      oscA.connect(f);
      oscB.connect(f);
      f.connect(g);
      g.connect(masterGain);

      oscA.start(startAt);
      oscB.start(startAt);
      oscA.stop(startAt + barDur + 0.65);
      oscB.stop(startAt + barDur + 0.65);
    });

    // 3. Delicate glassy chrome bell plucks on off-beats
    [0.9, 1.8, 2.7].forEach((offset, idx) => {
      const freq = chord.melody[idx % chord.melody.length];
      if (idx === 1 && barIdx % 2 === 0) return; // gentle breathing space
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.type = 'sine';
      const t0 = now + offset;
      osc.frequency.setValueAtTime(freq, t0);
      g.gain.setValueAtTime(0.0001, t0);
      g.gain.linearRampToValueAtTime(0.026, t0 + 0.03);
      g.gain.exponentialRampToValueAtTime(0.0001, t0 + 1.35);
      osc.connect(g);
      g.connect(masterGain);
      osc.start(t0);
      osc.stop(t0 + 1.45);
    });

    // 4. Soft muted lo-fi pulse kick on beat 1 & beat 3
    [0, 1.8].forEach((offset) => {
      const kOsc = ctx.createOscillator();
      const kGain = ctx.createGain();
      const t0 = now + offset;
      kOsc.type = 'sine';
      kOsc.frequency.setValueAtTime(105, t0);
      kOsc.frequency.exponentialRampToValueAtTime(42, t0 + 0.14);
      kGain.gain.setValueAtTime(0.0001, t0);
      kGain.gain.linearRampToValueAtTime(0.11, t0 + 0.012);
      kGain.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.24);
      kOsc.connect(kGain);
      kGain.connect(masterGain);
      kOsc.start(t0);
      kOsc.stop(t0 + 0.28);
    });
  };

  const start = () => {
    const c = ensureContext();
    if (!c) return false;
    clearUnlockListeners();
    playing = true;

    const launchLoop = () => {
      if (!playing || !ctx || !masterGain) return;
      const now = ctx.currentTime;
      masterGain.gain.cancelScheduledValues(now);
      masterGain.gain.setValueAtTime(Math.max(0.0001, masterGain.gain.value), now);
      masterGain.gain.linearRampToValueAtTime(Math.max(0.0001, targetVolume), now + 0.75);
      if (customTrackUrl) {
        if (!customAudioEl) {
          customAudioEl = new Audio(customTrackUrl);
          customAudioEl.loop = true;
          customAudioEl.crossOrigin = 'anonymous';
          customAudioEl.playsInline = true;
          try {
            customAnalyser = ctx.createAnalyser();
            customAnalyser.fftSize = 256;
            customFreq = new Uint8Array(customAnalyser.frequencyBinCount);
            customSource = ctx.createMediaElementSource(customAudioEl);
            customSource.connect(customAnalyser);
            customAnalyser.connect(masterGain);
          } catch {}
        } else if (customAudioEl.src !== customTrackUrl) {
          customAudioEl.src = customTrackUrl;
        }
        customAudioEl.play().catch(() => attachUnlockFallback());
        return;
      }
      triggerBar();
      if (stepTimer) clearInterval(stepTimer);
      stepTimer = setInterval(triggerBar, 3600);
    };

    if (c.state === 'suspended') {
      c.resume().then(() => {
        clearUnlockListeners();
        launchLoop();
      }).catch(() => {
        attachUnlockFallback();
      });
      attachUnlockFallback();
    } else {
      playSwitchClick(true);
      launchLoop();
    }
    return true;
  };

  const stop = () => {
    playing = false;
    clearUnlockListeners();
    if (stepTimer) {
      clearInterval(stepTimer);
      stepTimer = null;
    }
    if (customAudioEl) customAudioEl.pause();
    playSwitchClick(false);
    if (ctx && masterGain) {
      const now = ctx.currentTime;
      masterGain.gain.cancelScheduledValues(now);
      masterGain.gain.setValueAtTime(Math.max(0.0001, masterGain.gain.value), now);
      masterGain.gain.linearRampToValueAtTime(0.0001, now + 0.45);
    }
    return false;
  };

  const toggle = () => (playing ? stop() : start());

  const getPulse = () => {
    if (!playing) {
      pulseLevel *= 0.86;
      return pulseLevel;
    }
    if (customTrackUrl && customAnalyser && customFreq) {
      customAnalyser.getByteFrequencyData(customFreq);
      let sum = 0;
      const bins = Math.min(12, customFreq.length);
      for (let i = 1; i < bins; i++) sum += customFreq[i];
      const avg = sum / Math.max(1, (bins - 1) * 255);
      const target = Math.min(1, Math.max(0, (avg - 0.14) * 2.1));
      pulseLevel += (target - pulseLevel) * 0.28;
      return pulseLevel;
    }
    const elapsed = (performance.now() - lastBeatMs) % 1800;
    const beatEnv = Math.exp(-elapsed / 320);
    pulseLevel = 0.22 + beatEnv * 0.78;
    return pulseLevel;
  };

  const destroy = () => {
    clearUnlockListeners();
    if (stepTimer) { clearInterval(stepTimer); stepTimer = null; }
    if (customAudioEl) { customAudioEl.pause(); customAudioEl.src = ''; customAudioEl = null; }
    playing = false;
    if (ctx) {
      ctx.close().catch(() => {});
      ctx = null;
      masterGain = null;
    }
  };

  return { start, stop, toggle, configure, isPlaying: () => playing, getPulse, destroy };
}
