// audio.js — every sound is synthesized with WebAudio. No audio files exist.
// A tiny step sequencer plays a plucky autumn bassline while the run is on.

export function createSoundBank() {
  let ctx = null;
  let muted = false;
  let musicTimer = null;
  let step = 0;
  const bassNotes = [110, 0, 130.8, 0, 98, 0, 146.8, 123.5];

  function ensure() {
    if (!ctx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return null;
      ctx = new AC();
    }
    if (ctx.state === 'suspended') ctx.resume();
    return ctx;
  }

  function tone(freq, dur, type, vol, slideTo) {
    if (muted) return;
    const ac = ensure();
    if (!ac) return;
    const osc = ac.createOscillator();
    const gain = ac.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, ac.currentTime);
    if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, ac.currentTime + dur);
    gain.gain.setValueAtTime(vol, ac.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ac.currentTime + dur);
    osc.connect(gain).connect(ac.destination);
    osc.start();
    osc.stop(ac.currentTime + dur + 0.02);
  }

  function gobble() {
    if (muted) return;
    const ac = ensure();
    if (!ac) return;
    for (let i = 0; i < 5; i++) {
      const t = ac.currentTime + i * 0.07;
      const osc = ac.createOscillator();
      const gain = ac.createGain();
      osc.type = 'square';
      osc.frequency.setValueAtTime(320 - i * 28, t);
      osc.frequency.exponentialRampToValueAtTime(180, t + 0.06);
      gain.gain.setValueAtTime(0.12, t);
      gain.gain.exponentialRampToValueAtTime(0.001, t + 0.07);
      osc.connect(gain).connect(ac.destination);
      osc.start(t);
      osc.stop(t + 0.08);
    }
  }

  function startMusic() {
    if (musicTimer || muted) return;
    ensure();
    musicTimer = window.setInterval(() => {
      if (muted) return;
      const note = bassNotes[step % bassNotes.length];
      step++;
      if (note) tone(note, 0.22, 'triangle', 0.10);
      if (step % 8 === 4) tone(660, 0.12, 'sine', 0.05, 880);
    }, 210);
  }

  function stopMusic() {
    if (musicTimer) {
      window.clearInterval(musicTimer);
      musicTimer = null;
    }
  }

  return {
    unlock() { ensure(); },
    toggleMute() {
      muted = !muted;
      if (muted) stopMusic();
      return muted;
    },
    isMuted() { return muted; },
    gobble,
    jump() { tone(280, 0.18, 'sine', 0.16, 620); },
    pickup() { tone(880, 0.09, 'sine', 0.14); tone(1318, 0.14, 'sine', 0.12); },
    thud() { tone(160, 0.22, 'sawtooth', 0.18, 60); },
    alarm() { tone(520, 0.12, 'square', 0.08, 780); tone(780, 0.12, 'square', 0.08, 520); },
    caught() {
      tone(392, 0.25, 'sawtooth', 0.16, 196);
      window.setTimeout(() => tone(196, 0.5, 'sawtooth', 0.16, 98), 240);
    },
    escaped() {
      [523, 659, 784, 1046].forEach((f, i) => {
        window.setTimeout(() => tone(f, 0.3, 'triangle', 0.16), i * 140);
      });
    },
    startMusic,
    stopMusic,
  };
}
