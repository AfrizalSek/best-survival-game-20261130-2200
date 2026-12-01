// audio.js — SFX WebAudio tersintesis, tanpa file audio.
export function createAudio() {
  let ctx = null, muted = false;
  function ac() {
    if (!ctx) { try { ctx = new (window.AudioContext || window.webkitAudioContext)(); } catch (e) { return null; } }
    if (ctx && ctx.state === 'suspended') ctx.resume();
    return ctx;
  }
  function tone(freq, dur, type, vol, slide) {
    if (muted) return;
    const c = ac(); if (!c) return;
    const o = c.createOscillator(), g = c.createGain();
    o.type = type || 'sine'; o.frequency.setValueAtTime(freq, c.currentTime);
    if (slide) o.frequency.exponentialRampToValueAtTime(slide, c.currentTime + dur);
    g.gain.setValueAtTime(vol || 0.12, c.currentTime);
    g.gain.exponentialRampToValueAtTime(0.001, c.currentTime + dur);
    o.connect(g); g.connect(c.destination);
    o.start(); o.stop(c.currentTime + dur);
  }
  return {
    get muted() { return muted; },
    toggleMute() { muted = !muted; return muted; },
    chop() { tone(180, 0.08, 'square', 0.10, 90); },
    pickup() { tone(660, 0.12, 'sine', 0.12, 990); },
    craft() { tone(440, 0.15, 'triangle', 0.12, 660); tone(880, 0.2, 'sine', 0.08, 880); },
    hit() { tone(140, 0.18, 'sawtooth', 0.14, 60); },
    swing() { tone(300, 0.08, 'sine', 0.06, 500); },
    eat() { tone(520, 0.1, 'sine', 0.1, 780); tone(780, 0.12, 'sine', 0.08, 1040); },
    kill() { tone(520, 0.25, 'triangle', 0.12, 130); },
    howl() { tone(220, 0.7, 'sawtooth', 0.05, 440); },
    day() { tone(523, 0.15, 'sine', 0.1); tone(659, 0.15, 'sine', 0.1); tone(784, 0.3, 'sine', 0.1); },
  };
}
