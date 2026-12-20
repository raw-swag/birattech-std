export class PlaybackClock {
  private frame = 0;
  private accumulatorMs = 0;
  private playing = false;

  constructor(
    private fps = 30,
    private totalFrames = 300,
    private loop = false,
  ) {}

  setConfig(fps: number, totalFrames: number, loop: boolean): void {
    this.fps = Math.max(1, fps);
    this.totalFrames = Math.max(1, totalFrames);
    this.loop = loop;
  }

  getFrame(): number {
    return this.frame;
  }

  isPlaying(): boolean {
    return this.playing;
  }

  play(): void {
    this.playing = true;
  }

  pause(): void {
    this.playing = false;
    this.accumulatorMs = 0;
  }

  seek(frame: number): number {
    this.frame = Math.max(0, Math.min(this.totalFrames - 1, Math.floor(frame)));
    this.accumulatorMs = 0;
    return this.frame;
  }

  tick(deltaMs: number): number {
    if (!this.playing || deltaMs <= 0) return this.frame;
    const frameDurationMs = 1000 / this.fps;
    this.accumulatorMs += deltaMs;

    while (this.accumulatorMs >= frameDurationMs) {
      this.accumulatorMs -= frameDurationMs;
      if (this.frame + 1 < this.totalFrames) {
        this.frame += 1;
      } else if (this.loop) {
        this.frame = 0;
      } else {
        this.playing = false;
        this.accumulatorMs = 0;
        break;
      }
    }

    return this.frame;
  }
}
