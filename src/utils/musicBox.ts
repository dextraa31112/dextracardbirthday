// Gentle Web Audio API music-box synthesizer playing "Happy Birthday to You"

interface MelodyNote {
  freq: number;
  durationSec: number;
}

const NOTE_FREQ: Record<string, number> = {
  C4: 261.63,
  D4: 293.66,
  E4: 329.63,
  F4: 349.23,
  G4: 392.0,
  A4: 440.0,
  Bb4: 466.16,
  C5: 523.25,
};

// Classic Happy Birthday melody in F major / C phrasing
const HAPPY_BIRTHDAY_MELODY: MelodyNote[] = [
  { freq: NOTE_FREQ.C4, durationSec: 0.34 },
  { freq: NOTE_FREQ.C4, durationSec: 0.22 },
  { freq: NOTE_FREQ.D4, durationSec: 0.52 },
  { freq: NOTE_FREQ.C4, durationSec: 0.52 },
  { freq: NOTE_FREQ.F4, durationSec: 0.52 },
  { freq: NOTE_FREQ.E4, durationSec: 0.92 },

  { freq: NOTE_FREQ.C4, durationSec: 0.34 },
  { freq: NOTE_FREQ.C4, durationSec: 0.22 },
  { freq: NOTE_FREQ.D4, durationSec: 0.52 },
  { freq: NOTE_FREQ.C4, durationSec: 0.52 },
  { freq: NOTE_FREQ.G4, durationSec: 0.52 },
  { freq: NOTE_FREQ.F4, durationSec: 0.92 },

  { freq: NOTE_FREQ.C4, durationSec: 0.34 },
  { freq: NOTE_FREQ.C4, durationSec: 0.22 },
  { freq: NOTE_FREQ.C5, durationSec: 0.52 },
  { freq: NOTE_FREQ.A4, durationSec: 0.52 },
  { freq: NOTE_FREQ.F4, durationSec: 0.52 },
  { freq: NOTE_FREQ.E4, durationSec: 0.52 },
  { freq: NOTE_FREQ.D4, durationSec: 0.85 },

  { freq: NOTE_FREQ.Bb4, durationSec: 0.34 },
  { freq: NOTE_FREQ.Bb4, durationSec: 0.22 },
  { freq: NOTE_FREQ.A4, durationSec: 0.52 },
  { freq: NOTE_FREQ.F4, durationSec: 0.52 },
  { freq: NOTE_FREQ.G4, durationSec: 0.52 },
  { freq: NOTE_FREQ.F4, durationSec: 1.1 },
];

export class MusicBoxPlayer {
  private ctx: AudioContext | null = null;
  private timerId: number | null = null;
  private noteIndex = 0;
  private playing = false;

  public isPlaying(): boolean {
    return this.playing;
  }

  public start(): void {
    if (this.playing) return;
    const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!this.ctx) {
      this.ctx = new AudioCtx();
    }
    if (this.ctx.state === 'suspended') {
      void this.ctx.resume();
    }
    this.playing = true;
    this.noteIndex = 0;
    this.scheduleNext();
  }

  public stop(): void {
    this.playing = false;
    if (this.timerId !== null) {
      window.clearTimeout(this.timerId);
      this.timerId = null;
    }
  }

  public dispose(): void {
    this.stop();
    if (this.ctx) {
      void this.ctx.close();
      this.ctx = null;
    }
  }

  private scheduleNext(): void {
    if (!this.playing || !this.ctx) return;

    const note = HAPPY_BIRTHDAY_MELODY[this.noteIndex];
    this.playBellNote(note.freq, note.durationSec);

    this.noteIndex = (this.noteIndex + 1) % HAPPY_BIRTHDAY_MELODY.length;
    const pauseExtra = this.noteIndex === 0 ? 450 : 0;

    this.timerId = window.setTimeout(() => {
      this.scheduleNext();
    }, note.durationSec * 1000 + pauseExtra);
  }

  private playBellNote(freq: number, durationSec: number): void {
    if (!this.ctx) return;
    const now = this.ctx.currentTime;

    const oscMain = this.ctx.createOscillator();
    const oscHarmonic = this.ctx.createOscillator();
    const gain = this.ctx.createGain();

    oscMain.type = 'sine';
    oscMain.frequency.setValueAtTime(freq, now);

    oscHarmonic.type = 'triangle';
    oscHarmonic.frequency.setValueAtTime(freq * 2, now);

    const harmonicGain = this.ctx.createGain();
    harmonicGain.gain.setValueAtTime(0.04, now);

    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(0.16, now + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.001, now + Math.max(0.45, durationSec * 1.15));

    oscMain.connect(gain);
    oscHarmonic.connect(harmonicGain);
    harmonicGain.connect(gain);
    gain.connect(this.ctx.destination);

    oscMain.start(now);
    oscHarmonic.start(now);
    oscMain.stop(now + durationSec + 0.25);
    oscHarmonic.stop(now + durationSec + 0.25);
  }
}
