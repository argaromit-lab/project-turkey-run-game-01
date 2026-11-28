export class FowlAudio {
  constructor() {
    this.context = null;
    this.muted = false;
  }

  toggle() {
    this.muted = !this.muted;
    return this.muted;
  }

  play(event = 'step') {
    if (this.muted) return;
    try {
      const AudioContextType = window.AudioContext || window.webkitAudioContext;
      if (!AudioContextType) return;
      this.context ??= new AudioContextType();
      if (this.context.state === 'suspended') this.context.resume();

      const now = this.context.currentTime;
      const notes = {
        start: [392, 523, 659], hop: [440], duck: [330], burst: [523, 784],
        corn: [660, 880], hit: [170, 110], clean: [587, 740], escaped: [523, 659, 784, 1046],
      }[event] ?? [260];
      notes.forEach((frequency, index) => {
        const oscillator = this.context.createOscillator();
        const gain = this.context.createGain();
        const startAt = now + index * 0.075;
        oscillator.type = event === 'hit' ? 'triangle' : 'sine';
        oscillator.frequency.setValueAtTime(frequency, startAt);
        if (event === 'hit') oscillator.frequency.exponentialRampToValueAtTime(Math.max(60, frequency * 0.58), startAt + 0.16);
        gain.gain.setValueAtTime(0.0001, startAt);
        gain.gain.exponentialRampToValueAtTime(event === 'hit' ? 0.11 : 0.075, startAt + 0.018);
        gain.gain.exponentialRampToValueAtTime(0.0001, startAt + (event === 'escaped' ? 0.28 : 0.19));
        oscillator.connect(gain).connect(this.context.destination);
        oscillator.start(startAt);
        oscillator.stop(startAt + 0.31);
      });
    } catch {
      // Audio is a bonus; gameplay stays available if the browser blocks it.
    }
  }
}

