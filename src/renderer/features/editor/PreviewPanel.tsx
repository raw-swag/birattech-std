import { Pause, Play, Repeat, Shield } from 'lucide-react';
import { useEffect, useRef } from 'react';
import { framesToTimecode } from '@shared/timeline/time';
import { Badge, Button, IconButton } from '../../design-system';
import { useEditorStore } from '../../stores/editorStore';
import { PlaybackClock } from './engine/clock';
import { renderFrame } from './engine/compositor';

export function PreviewPanel() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const clockRef = useRef(new PlaybackClock(30, 300, false));
  const { project, currentFrame, playing, loop, safeAreaVisible, setFrame, setPlaying, toggleLoop, toggleSafeArea } =
    useEditorStore();

  useEffect(() => {
    const fps = project?.settings.fps ?? 30;
    clockRef.current.setConfig(fps, 300, loop);
  }, [project, loop]);

  useEffect(() => {
    if (playing) {
      clockRef.current.play();
    } else {
      clockRef.current.pause();
    }
  }, [playing]);

  useEffect(() => {
    let rafId = 0;
    let lastTime = performance.now();

    const step = (now: number) => {
      const delta = now - lastTime;
      lastTime = now;
      if (clockRef.current.isPlaying()) {
        const nextFrame = clockRef.current.tick(delta);
        setFrame(nextFrame);
        if (!clockRef.current.isPlaying()) {
          setPlaying(false);
        }
      }
      rafId = requestAnimationFrame(step);
    };

    rafId = requestAnimationFrame(step);
    return () => cancelAnimationFrame(rafId);
  }, [setFrame, setPlaying]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || !project) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    renderFrame(ctx, project, currentFrame, { safeAreaVisible });
  }, [project, currentFrame, safeAreaVisible]);

  const fps = project?.settings.fps ?? 30;

  return (
    <div className="flex h-full flex-col items-center justify-between gap-3 p-3">
      <div className="flex w-full items-center justify-between">
        <Badge tone="neutral">Preview approximation</Badge>
        <span className="font-mono text-xs text-[var(--color-text-muted)]">
          {framesToTimecode(currentFrame, fps)}
        </span>
      </div>

      <div className="flex min-h-0 flex-1 items-center justify-center">
        <canvas
          ref={canvasRef}
          width={project?.settings.width ?? 1080}
          height={project?.settings.height ?? 1920}
          className="max-h-full max-w-full rounded border border-[var(--color-border)] bg-slate-900 object-contain"
          style={{ aspectRatio: '9 / 16' }}
        />
      </div>

      <div className="flex items-center gap-2">
        <Button size="sm" onClick={() => setPlaying(!playing)}>
          {playing ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4" />}
          {playing ? 'Pause' : 'Play'}
        </Button>
        <IconButton
          label="Toggle loop"
          variant={loop ? 'primary' : 'secondary'}
          size="sm"
          onClick={toggleLoop}
        >
          <Repeat className="h-4 w-4" />
        </IconButton>
        <IconButton
          label="Toggle safe-area guides"
          variant={safeAreaVisible ? 'primary' : 'secondary'}
          size="sm"
          onClick={toggleSafeArea}
        >
          <Shield className="h-4 w-4" />
        </IconButton>
      </div>
    </div>
  );
}
