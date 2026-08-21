/** Крошечный синтезатор на WebAudio: короткие ретро-бипы без внешних файлов. */

type OscType = OscillatorType;

class Sfx {
  private ctx: AudioContext | null = null;
  muted = false;

  /** Создание контекста откладывается до первого жеста пользователя. */
  ensure(): void {
    if (!this.ctx) {
      const AC: typeof AudioContext | undefined =
        window.AudioContext ??
        (window as unknown as { webkitAudioContext?: typeof AudioContext })
          .webkitAudioContext;
      if (!AC) return;
      this.ctx = new AC();
    }
    if (this.ctx.state === "suspended") {
      void this.ctx.resume();
    }
  }

  private tone(
    freq: number,
    dur: number,
    type: OscType = "square",
    vol = 0.055,
    slideTo?: number,
    delay = 0
  ): void {
    if (this.muted) return;
    this.ensure();
    const ctx = this.ctx;
    if (!ctx) return;
    const t0 = ctx.currentTime + delay;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, t0);
    if (slideTo !== undefined) {
      osc.frequency.exponentialRampToValueAtTime(Math.max(30, slideTo), t0 + dur);
    }
    gain.gain.setValueAtTime(0, t0);
    gain.gain.linearRampToValueAtTime(vol, t0 + 0.012);
    gain.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(t0);
    osc.stop(t0 + dur + 0.05);
  }

  eat(): void {
    this.tone(540, 0.08, "square", 0.05, 820);
  }

  golden(): void {
    this.tone(660, 0.09, "square", 0.05);
    this.tone(880, 0.09, "square", 0.05, undefined, 0.07);
    this.tone(1320, 0.14, "square", 0.05, undefined, 0.14);
  }

  die(): void {
    this.tone(320, 0.5, "sawtooth", 0.06, 55);
    this.tone(180, 0.4, "square", 0.04, 45, 0.05);
  }

  start(): void {
    this.tone(392, 0.09, "square", 0.045);
    this.tone(523, 0.09, "square", 0.045, undefined, 0.08);
    this.tone(784, 0.16, "square", 0.05, undefined, 0.16);
  }

  count(): void {
    this.tone(600, 0.07, "square", 0.045);
  }

  go(): void {
    this.tone(980, 0.16, "square", 0.055, 1180);
  }

  pause(): void {
    this.tone(340, 0.08, "triangle", 0.05, 260);
  }

  resume(): void {
    this.tone(300, 0.08, "triangle", 0.05, 420);
  }

  click(): void {
    this.tone(840, 0.05, "sine", 0.04);
  }
}

export const sfx = new Sfx();
