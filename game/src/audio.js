// Synthesized sound: every noise is made with WebAudio, no files, no network.
// A chiptune loop (square-wave pentatonic melody, triangle bass, noise hats)
// plays under the day; richer SFX mark cast, bite, hook, streak and legend.

export class LakeAudio {
  constructor() {
    this.ctx = null;
    this.muted = false;
    this.musicTimer = null;
    this.step = 0;
  }

  ensureStarted() {
    if (this.ctx) { if (this.ctx.state === "suspended") this.ctx.resume(); return; }
    const AC = window.AudioContext || window.webkitAudioContext;
    if (AC) { this.ctx = new AC(); this.startChiptuneLoop(); }
  }

  // 16-step chiptune loop at ~112 BPM: dawn pentatonic over C–Am–F–G.
  startChiptuneLoop() {
    if (this.musicTimer || !this.ctx) return;
    const melody = [523, 0, 659, 784, 0, 659, 880, 784, 659, 0, 587, 659, 523, 0, 440, 0,
                    523, 0, 659, 784, 1047, 0, 880, 784, 659, 587, 523, 587, 440, 0, 0, 0];
    const bass = [131, 0, 0, 196, 0, 0, 165, 0, 110, 0, 0, 165, 0, 0, 131, 0,
                  87, 0, 0, 131, 0, 0, 110, 0, 98, 0, 0, 147, 0, 0, 98, 0];
    const tick = () => {
      if (!this.muted) {
        const i = this.step % melody.length;
        if (melody[i]) this.tone(melody[i], melody[i], 0.24, "square", 0.028);
        if (bass[i]) this.tone(bass[i], bass[i], 0.34, "triangle", 0.075);
        if (i % 4 === 2) this.noiseBurst(0.04, 6000, 0.018);
        if (i % 8 === 0) this.noiseBurst(0.09, 220, 0.05);
      }
      this.step++;
    };
    tick();
    this.musicTimer = setInterval(tick, 268);
  }

  toggleMute() {
    this.muted = !this.muted;
    return this.muted;
  }

  tone(freqA, freqB, seconds, type, gainPeak, delay = 0) {
    if (!this.ctx || this.muted) return;
    const t0 = this.ctx.currentTime + delay;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freqA, t0);
    osc.frequency.exponentialRampToValueAtTime(Math.max(30, freqB), t0 + seconds);
    gain.gain.setValueAtTime(0.0001, t0);
    gain.gain.exponentialRampToValueAtTime(gainPeak, t0 + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.0001, t0 + seconds);
    osc.connect(gain).connect(this.ctx.destination);
    osc.start(t0);
    osc.stop(t0 + seconds + 0.05);
  }

  noiseBurst(seconds, filterFreq, gainPeak, delay = 0) {
    if (!this.ctx || this.muted) return;
    const t0 = this.ctx.currentTime + delay;
    const length = Math.max(1, Math.floor(this.ctx.sampleRate * seconds));
    const buffer = this.ctx.createBuffer(1, length, this.ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < length; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / length);
    const src = this.ctx.createBufferSource();
    src.buffer = buffer;
    const filter = this.ctx.createBiquadFilter();
    filter.type = "bandpass";
    filter.frequency.value = filterFreq;
    const gain = this.ctx.createGain();
    gain.gain.setValueAtTime(gainPeak, t0);
    gain.gain.exponentialRampToValueAtTime(0.0001, t0 + seconds);
    src.connect(filter).connect(gain).connect(this.ctx.destination);
    src.start(t0);
  }

  castWhoosh() { this.noiseBurst(0.35, 900, 0.12); }
  splash(big = false) { this.noiseBurst(big ? 0.5 : 0.28, big ? 500 : 750, big ? 0.22 : 0.13); }
  nibblePlip() { this.tone(620, 300, 0.12, "sine", 0.08); }
  biteAlarm() { this.tone(980, 1320, 0.16, "square", 0.06); this.tone(1320, 1760, 0.2, "square", 0.06, 0.12); }
  hookSet() { this.tone(300, 720, 0.14, "triangle", 0.14); this.splash(true); }
  reelClick() { this.tone(1500, 1100, 0.03, "square", 0.025); }
  lineStrain() { this.tone(180, 240, 0.18, "sawtooth", 0.035); }
  catchChime(rarity) {
    const base = 523 + rarity * 60;
    [0, 4, 7, 12].forEach((step, i) =>
      this.tone(base * Math.pow(2, step / 12), base * Math.pow(2, step / 12), 0.35, "triangle", 0.11, i * 0.09));
  }
  escapeSnap() { this.noiseBurst(0.12, 2400, 0.16); this.tone(400, 90, 0.4, "sine", 0.1, 0.05); }
  coinClink() { this.tone(2093, 2093, 0.12, "sine", 0.07); this.tone(2637, 2637, 0.18, "sine", 0.06, 0.07); }
  shopBell() { this.tone(1568, 1568, 0.25, "sine", 0.08); }
  questComplete() {
    [784, 988, 1175, 1568].forEach((f, i) => this.tone(f, f, 0.3, "square", 0.05, i * 0.08));
  }
  streakUp(streak) {
    const base = 660 + Math.min(streak, 8) * 55;
    this.tone(base, base * 1.5, 0.16, "square", 0.045);
  }
  legendaryFanfare() {
    [523, 659, 784, 1047, 784, 1047, 1319, 1568].forEach((f, i) =>
      this.tone(f, f, 0.42, "square", 0.06, i * 0.11));
    this.noiseBurst(0.7, 5000, 0.05, 0.2);
  }
  badgeEarned() { this.tone(1175, 1175, 0.2, "triangle", 0.08); this.tone(1760, 1760, 0.35, "triangle", 0.08, 0.1); }
  spotUnlocked() { [440, 587, 880].forEach((f, i) => this.tone(f, f, 0.28, "triangle", 0.08, i * 0.09)); }
  dayEndFanfare(won) {
    const notes = won ? [523, 659, 784, 1047] : [392, 370, 330, 262];
    notes.forEach((f, i) => this.tone(f, f, 0.4, "triangle", 0.11, i * 0.16));
  }
}
