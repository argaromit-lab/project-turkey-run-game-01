export class InputController {
  constructor(canvas, game, audio, announce) {
    this.canvas = canvas;
    this.game = game;
    this.audio = audio;
    this.announce = announce;
    this.pointerStart = null;
    this.onKeyDown = (event) => this.handleKeyDown(event);
    this.onPointerDown = (event) => this.handlePointerDown(event);
    this.onPointerUp = (event) => this.handlePointerUp(event);
    this.onPointerCancel = () => { this.pointerStart = null; };
    this.onBlur = () => { this.pointerStart = null; };

    window.addEventListener('keydown', this.onKeyDown);
    window.addEventListener('blur', this.onBlur);
    canvas.addEventListener('pointerdown', this.onPointerDown);
    canvas.addEventListener('pointerup', this.onPointerUp);
    canvas.addEventListener('pointercancel', this.onPointerCancel);
    canvas.addEventListener('lostpointercapture', this.onPointerCancel);
  }

  handleKeyDown(event) {
    const key = event.key.toLowerCase();
    if (['arrowleft', 'arrowright', 'arrowdown', ' ', 'shift'].includes(key)) event.preventDefault();
    if (event.repeat) return;

    if (key === 'm') {
      const muted = this.audio.toggle();
      this.announce(muted ? 'Sound off' : 'Sound on');
      return;
    }
    if (key === 'escape' || key === 'p') {
      if (this.game.mode === 'running' || this.game.mode === 'paused') this.game.togglePause();
      return;
    }
    if (key === 'enter' || key === ' ') {
      if (this.game.mode === 'title') { this.game.start(); this.audio.play('start'); }
      else if (this.game.mode === 'paused') this.game.togglePause();
      else if (this.game.mode === 'ended') { this.game.start(); this.audio.play('start'); }
      else if (this.game.mode === 'running' && key === ' ') { this.game.hop(); this.audio.play('hop'); }
      return;
    }
    if (this.game.mode === 'ended' && key === 'r') { this.game.start(); this.audio.play('start'); return; }
    if (this.game.mode !== 'running') return;

    if (key === 'arrowleft' || key === 'a') this.game.changeLane(-1);
    else if (key === 'arrowright' || key === 'd') this.game.changeLane(1);
    else if (key === 'arrowdown' || key === 's') { this.game.duck(); this.audio.play('duck'); }
    else if (key === 'shift') { this.game.boost(); this.audio.play('burst'); }
  }

  handlePointerDown(event) {
    this.canvas.setPointerCapture?.(event.pointerId);
    const rect = this.canvas.getBoundingClientRect();
    const x = event.clientX - rect.left;
    const y = event.clientY - rect.top;
    const width = rect.width;
    const height = rect.height;

    if (this.game.mode === 'title') { this.game.start(); this.audio.play('start'); return; }
    if (this.game.mode === 'paused') { this.game.togglePause(); return; }
    if (this.game.mode === 'ended') { this.game.start(); this.audio.play('start'); return; }

    if (x > width - 146 && x < width - 84 && y < 72) {
      const muted = this.audio.toggle();
      this.announce(muted ? 'Sound off' : 'Sound on');
      return;
    }
    if (x > width - 84 && y < 86) {
      this.game.togglePause();
      return;
    }
    if (x < width * 0.29) this.game.changeLane(-1);
    else if (x > width * 0.71) this.game.changeLane(1);
    else if (y > height * 0.62) {
      if (x < width * 0.5) { this.game.hop(); this.audio.play('hop'); }
      else { this.game.duck(); this.audio.play('duck'); }
    }
    this.pointerStart = { x, y, id: event.pointerId };
  }

  handlePointerUp(event) {
    if (!this.pointerStart || event.pointerId !== this.pointerStart.id) return;
    const rect = this.canvas.getBoundingClientRect();
    const dx = event.clientX - rect.left - this.pointerStart.x;
    if (Math.abs(dx) > 38) this.game.changeLane(dx < 0 ? -1 : 1);
    this.pointerStart = null;
  }

  destroy() {
    window.removeEventListener('keydown', this.onKeyDown);
    window.removeEventListener('blur', this.onBlur);
    this.canvas.removeEventListener('pointerdown', this.onPointerDown);
    this.canvas.removeEventListener('pointerup', this.onPointerUp);
    this.canvas.removeEventListener('pointercancel', this.onPointerCancel);
    this.canvas.removeEventListener('lostpointercapture', this.onPointerCancel);
  }
}
