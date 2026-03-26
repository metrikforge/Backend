"use client";

class SoundManager {
  private ctx: AudioContext | null = null;

  private init() {
    if (!this.ctx) {
      this.ctx = new (window.AudioContext || (window as any).webkitAudioContext)();
    }
  }

  private playOscillator(type: OscillatorType, freq: number, duration: number, volume: number) {
    this.init();
    if (!this.ctx) return;

    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();

    osc.type = type;
    osc.frequency.setValueAtTime(freq, this.ctx.currentTime);
    
    gain.gain.setValueAtTime(volume, this.ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.01, this.ctx.currentTime + duration);

    osc.connect(gain);
    gain.connect(this.ctx.destination);

    osc.start();
    osc.stop(this.ctx.currentTime + duration);
  }

  // A short, sharp mechanical click
  click() {
    this.playOscillator('square', 150, 0.05, 0.1);
  }

  // A heavy 'clunk' for the big button
  clunk() {
    this.playOscillator('sine', 80, 0.2, 0.3);
    this.playOscillator('square', 40, 0.1, 0.1);
  }

  // A short beep for terminal/radar
  beep() {
    this.playOscillator('sine', 880, 0.1, 0.05);
  }

  // Warning beep
  warn() {
    this.playOscillator('triangle', 440, 0.3, 0.1);
    setTimeout(() => this.playOscillator('triangle', 330, 0.3, 0.1), 150);
  }

  // Drive whirr (noise)
  driveRead(duration: number) {
    this.init();
    if (!this.ctx) return;

    const bufferSize = this.ctx.sampleRate * duration;
    const buffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
    const data = buffer.getChannelData(0);

    for (let i = 0; i < bufferSize; i++) {
      data[i] = (Math.random() * 2 - 1) * 0.02; // Very quiet noise
    }

    const noise = this.ctx.createBufferSource();
    noise.buffer = buffer;

    const filter = this.ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(400, this.ctx.currentTime);

    const gain = this.ctx.createGain();
    gain.gain.setValueAtTime(0, this.ctx.currentTime);
    gain.gain.linearRampToValueAtTime(0.05, this.ctx.currentTime + 0.1);
    gain.gain.linearRampToValueAtTime(0, this.ctx.currentTime + duration);

    noise.connect(filter);
    filter.connect(gain);
    gain.connect(this.ctx.destination);

    noise.start();
  }

  // CRT Hum (background)
  playHum() {
    this.init();
    if (!this.ctx) return;
    
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();

    osc.type = 'sine';
    osc.frequency.setValueAtTime(60, this.ctx.currentTime); // 60Hz hum
    gain.gain.setValueAtTime(0.01, this.ctx.currentTime); // Very quiet

    osc.connect(gain);
    gain.connect(this.ctx.destination);
    osc.start();
    return () => osc.stop();
  }
}

export const sounds = new SoundManager();
