// Cute Ai Story — Shared Cozy Web Audio API SFX Engine (Zero External Dependencies)

class CuteSoundEngine {
  constructor() {
    this.ctx = null;
    try {
      this.muted = localStorage.getItem("cuteai_muted") === "1";
    } catch (_) {
      this.muted = false;
    }
  }

  _ensureCtx() {
    if (this.muted) return null;
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return null;
      this.ctx = new AudioCtx();
    }
    if (this.ctx.state === "suspended") {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  toggleMute() {
    this.muted = !this.muted;
    try {
      localStorage.setItem("cuteai_muted", this.muted ? "1" : "0");
    } catch (_) {}
    if (!this.muted) this.playTap();
    return this.muted;
  }

  _tone(freq, startOffset, duration, type = "sine", volume = 0.14, slideTo = null) {
    const ctx = this._ensureCtx();
    if (!ctx) return;
    const now = ctx.currentTime + startOffset;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    if (slideTo) {
      osc.frequency.exponentialRampToValueAtTime(slideTo, now + duration);
    }
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(volume, now + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + duration + 0.02);
  }

  playTap() {
    this._tone(540, 0, 0.09, "sine", 0.11, 760);
  }

  playSelect() {
    this._tone(523.25, 0, 0.09, "triangle", 0.12);
    this._tone(659.25, 0.055, 0.12, "sine", 0.11);
  }

  playCorrect() {
    this._tone(523.25, 0, 0.12, "triangle", 0.14);
    this._tone(659.25, 0.08, 0.12, "triangle", 0.14);
    this._tone(783.99, 0.16, 0.24, "sine", 0.16);
  }

  playWrong() {
    this._tone(330, 0, 0.14, "triangle", 0.11, 280);
    this._tone(260, 0.11, 0.2, "sine", 0.11, 220);
  }

  playFanfare() {
    const notes = [523.25, 659.25, 783.99, 1046.5];
    notes.forEach((n, idx) => {
      this._tone(n, idx * 0.085, idx === notes.length - 1 ? 0.45 : 0.18, "triangle", 0.13);
    });
    this._tone(1318.5, 0.34, 0.42, "sine", 0.09);
  }
}

window.cuteSound = new CuteSoundEngine();
