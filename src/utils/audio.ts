class SciFiAudioEngine {
  private ctx: AudioContext | null = null;
  private enabled = true;
  private volume = 0.45;

  public configure(enabled: boolean, volume: number): void {
    this.enabled = enabled;
    this.volume = Math.max(0, Math.min(1, volume));
  }

  private getContext(): AudioContext | null {
    if (!this.enabled || typeof window === 'undefined') {
      return null;
    }
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtx) return null;
      this.ctx = new AudioCtx();
    }
    if (this.ctx.state === 'suspended') {
      void this.ctx.resume();
    }
    return this.ctx;
  }

  private playTone(
    freqStart: number,
    freqEnd: number,
    duration: number,
    type: OscillatorType,
    gainScale = 0.25,
    delay = 0
  ): void {
    const ctx = this.getContext();
    if (!ctx) return;

    const now = ctx.currentTime + delay;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    osc.type = type;
    osc.frequency.setValueAtTime(freqStart, now);
    osc.frequency.exponentialRampToValueAtTime(Math.max(20, freqEnd), now + duration);

    const peak = Math.max(0.001, this.volume * gainScale);
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(peak, now + 0.012);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

    osc.connect(gain);
    gain.connect(ctx.destination);

    osc.start(now);
    osc.stop(now + duration + 0.02);
  }

  public playHover(): void {
    this.playTone(920, 1240, 0.045, 'sine', 0.08);
  }

  public playClick(): void {
    this.playTone(680, 420, 0.07, 'triangle', 0.18);
    this.playTone(1360, 980, 0.04, 'sine', 0.09, 0.015);
  }

  public playConfirm(): void {
    this.playTone(520, 780, 0.09, 'triangle', 0.2);
    this.playTone(780, 1180, 0.12, 'sine', 0.16, 0.06);
  }

  public playScan(): void {
    this.playTone(320, 1280, 0.22, 'sawtooth', 0.1);
    this.playTone(640, 1620, 0.18, 'sine', 0.12, 0.08);
  }

  public playAlert(): void {
    this.playTone(440, 310, 0.14, 'square', 0.12);
    this.playTone(440, 310, 0.14, 'square', 0.12, 0.16);
  }

  public playBoot(): void {
    this.playTone(220, 440, 0.14, 'triangle', 0.16);
    this.playTone(440, 880, 0.16, 'sine', 0.14, 0.09);
    this.playTone(880, 1320, 0.2, 'sine', 0.12, 0.18);
  }
}

export const sfx = new SciFiAudioEngine();
