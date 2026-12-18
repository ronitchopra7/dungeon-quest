import { CityScore } from './music.js?v=classic33';
// Synthesized retro-fantasy Web Audio SFX engine (zero external assets required)
class SoundEngine {
  constructor() {
    this.ctx = null;
    this.background = false;
    this.muted = false;
    this.music = new CityScore();
    this.scene = 'title';
  }

  bindPlayback(button, sync) {
    this.sync = sync;
    const pause = () => {
      this.background = true;
      // Freeze scheduled notes and the delay line, even when frames stop.
      this.ctx?.suspend().catch(() => {});
    };
    const activate = () => {
      if (document.hidden) return pause();
      const returning = this.background;
      this.background = false;
      if (this.ctx || this.music.volume) this.ensure(returning);
    };
    const restore = () => {
      if (document.hidden) pause();
      else if (!this.background || document.hasFocus()) activate();
    };
    const unlock = event => {
      // Let the theme button perform its own toggle on click.
      if (button.contains(event.target) || document.hidden) return;
      if (this.background || this.ctx?.state !== 'running') {
        this.background = false;
        this.ensure();
      }
    };
    window.addEventListener('blur', pause);
    window.addEventListener('pagehide', pause);
    window.addEventListener('focus', activate);
    window.addEventListener('pageshow', restore);
    document.addEventListener('visibilitychange', restore);
    for (const type of ['pointerdown', 'pointerup', 'touchend', 'keydown', 'click']) {
      window.addEventListener(type, unlock, true);
    }
    activate();
  }

  playMusic(scene = this.scene) {
    this.scene = scene;
    if (!this.background && !this.muted) this.music.play(this.ctx, scene);
  }

  ensure(forceResume = false) {
    if (this.muted || this.background) return null;
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (AudioCtx) {
        this.ctx = new AudioCtx();
        this.ctx.onstatechange = () => {
          if (this.background && this.ctx.state === 'running') {
            this.ctx.suspend().catch(() => {});
          } else {
            this.playMusic();
          }
          this.sync?.();
        };
      }
    }
    if (this.ctx && (forceResume || this.ctx.state === 'suspended' || this.ctx.state === 'interrupted')) {
      this.ctx.resume().then(() => {
        this.playMusic();
        this.sync?.();
      }).catch(() => {});
    } else if (this.ctx?.state === 'running') {
      this.playMusic();
    }
    return this.ctx;
  }

  toggleMute() {
    this.muted = !this.muted;
    this.music.mix(this.muted);
    if (!this.muted) this.ensure();
    return this.muted;
  }

  tone(freq, endFreq, duration, type = 'square', vol = 0.08, delay = 0) {
    const ctx = this.ensure();
    if (!ctx) return;
    const now = ctx.currentTime + delay;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    if (endFreq !== freq) {
      osc.frequency.exponentialRampToValueAtTime(Math.max(20, endFreq), now + duration);
    }
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(vol, now + 0.01);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + duration + 0.02);
  }

  swing(heavy = false) {
    this.tone(heavy ? 180 : 270, heavy ? 72 : 132, heavy ? 0.16 : 0.11, 'triangle', heavy ? 0.067 : 0.033);
  }

  hit(crit = false) {
    if (crit) {
      this.tone(440, 140, 0.14, 'triangle', 0.095);
      this.tone(660, 260, 0.12, 'sine', 0.056, 0.02);
    } else {
      this.tone(220, 95, 0.11, 'triangle', 0.054);
    }
  }

  playerHurt() {
    this.tone(160, 55, 0.22, 'sawtooth', 0.12);
  }

  coin() {
    this.tone(587, 587, 0.12, 'sine', 0.038);
    this.tone(740, 740, 0.13, 'sine', 0.027, 0.045);
  }

  potion() {
    this.tone(360, 620, 0.18, 'triangle', 0.09);
    this.tone(520, 880, 0.18, 'sine', 0.08, 0.08);
  }

  dash() {
    this.tone(420, 140, 0.12, 'triangle', 0.08);
  }

  voidPulse() {
    this.tone(140, 48, 0.35, 'sawtooth', 0.13);
    this.tone(460, 120, 0.28, 'sine', 0.09, 0.03);
  }

  chrono() {
    this.tone(720, 180, 0.45, 'sine', 0.1);
    this.tone(540, 135, 0.45, 'triangle', 0.08, 0.05);
  }

  levelUp() {
    [440, 554, 659, 880].forEach((f, i) => {
      this.tone(f, f * 1.02, 0.16, 'triangle', 0.09, i * 0.07);
    });
  }

  blip() {
    this.tone(425, 390, 0.05, 'sine', 0.022);
  }

  portal() {
    this.tone(220, 660, 0.38, 'sine', 0.09);
    this.tone(330, 990, 0.35, 'triangle', 0.07, 0.08);
  }

  bossRoar() {
    this.tone(110, 42, 0.55, 'sawtooth', 0.14);
    this.tone(85, 35, 0.6, 'square', 0.1, 0.06);
  }

  buy() {
    this.tone(587, 880, 0.1, 'triangle', 0.08);
    this.tone(880, 1174, 0.14, 'triangle', 0.08, 0.07);
  }
}

export const sfx = new SoundEngine();
