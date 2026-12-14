import { drawDesert, drawSnow, paintSky, type Theme } from './landscape';
import { drawCactus, drawDinosaur } from './sprites';

import { GAME, type Season } from './game.constants';
import { Run, type RunStatus } from './game';

export function mountRunner(canvas: HTMLCanvasElement, theme: Theme, onStatus: (status: RunStatus) => void) {
  const ctx = canvas.getContext('2d', { alpha: false });
  const sky = document.createElement('canvas');
  const backdrop = sky.getContext('2d');
  if (!ctx || !backdrop) return;

  let run = new Run();
  let skySeason: Season | undefined;
  let lastUpdate = 0;
  let phase: RunStatus['phase'] = 'ready';
  let frame = 0;
  let previous = 0;
  let w = 0;
  let h = 0;
  let pixel = 0;
  onStatus(run.status(phase));

  function finish() {
    if (phase !== 'running') return;
    cancelAnimationFrame(frame);
    phase = 'over';
    onStatus(run.status(phase));
  }

  function draw(context: CanvasRenderingContext2D) {
    if (!w || !h || !backdrop) return;
    if (skySeason !== run.season) {
      skySeason = run.season;
      paintSky(backdrop, w, h, theme, skySeason);
    }
    const { time, obstacles } = run;
    const turn = Math.min(1, Math.max(0, (time - run.turnAt) / GAME.turnDuration));
    const depth = turn * turn * (3 - 2 * turn);
    const playerX = w * (0.18 + depth * 0.11);
    const floor = h * 0.875;
    const lift = run.lift * pixel;
    const size = pixel * run.size;
    context.drawImage(sky, 0, 0, w, h);
    drawDesert(context, w, h, theme, run.distance, depth, run.season);

    // Project the same arrival times onto a receding trail as the camera turns.
    // The hit window stays consistent even while the obstacle changes size.
    for (let i = obstacles.length - 1; i >= 0; i--) {
      const cactus = obstacles[i];
      const remaining = cactus.arrival - run.distance;
      const scale = 1 / (1 + depth * 0.85 * remaining);
      const x = playerX + w * scale * remaining * (0.31 + depth * 0.04);
      const y = floor - h * 0.17 * (1 - scale);
      const height = cactus.height * pixel;
      context.fillStyle = '#230f3066';
      context.fillRect(x - height * scale * 0.55, y, height * scale, 2 * pixel * scale);
      drawCactus(context, x, y, height * scale);
    }

    context.fillStyle = '#170d2c88';
    context.beginPath();
    context.ellipse(playerX, floor + pixel, size * (13 - run.lift * 0.15), size * 1.4, 0, 0, Math.PI * 2);
    context.fill();
    const running = phase === 'running' && lift === 0;
    if (running) {
      for (let i = 0; i < 7; i++) {
        const age = (time * 2.7 + i / 7) % 1;
        context.fillStyle = i % 2 ? '#95ffdf88' : '#ffcd9299';
        context.fillRect(playerX - pixel * (7 + age * 22), floor - pixel * age * (i + 1), pixel * (2 - age), pixel);
      }
    }
    const stride = running ? 1 + Math.floor(time * 10) % 2 : 0;
    const hit = time - run.hitAt;
    if (hit < GAME.hitFlashDuration) {
      context.globalAlpha = 0.65 + 0.35 * Math.cos(hit * 30);
    }
    const outline = GAME.outlines[run.stage % GAME.outlines.length];
    drawDinosaur(context, playerX, floor - lift - size, size, stride, time, outline);
    context.globalAlpha = 1;
    if (run.season === 'Winter') drawSnow(context, w, h, time);
  }

  const animate = (now: number) => {
    const seconds = Math.max(0, Math.min(0.05, (now - previous) / 1000));
    previous = now;
    run.advance(seconds, pixel / w);
    draw(ctx);
    if (!run.lives) return finish();
    if (run.time - lastUpdate >= 0.1 || run.hitAt === run.time) {
      onStatus(run.status(phase));
      lastUpdate = run.time;
    }
    frame = requestAnimationFrame(animate);
  };

  const jump = () => {
    if (phase !== 'running') {
      run = new Run();
      lastUpdate = 0;
      phase = 'running';
      onStatus(run.status(phase));
      previous = performance.now();
      frame = requestAnimationFrame(animate);
    }
    run.jump();
  };

  const onKey = (event: KeyboardEvent) => {
    if (event.defaultPrevented || event.ctrlKey || event.metaKey || event.altKey || event.repeat) return;
    if (event.code !== 'Space' && event.key !== 'ArrowUp') return;
    if (event.target instanceof Element && event.target.closest('button, a, input, textarea, select, [contenteditable], [role="button"], [role="log"]')) return;
    event.preventDefault();
    jump();
  };

  const resize = new ResizeObserver(() => {
    const ratio = Math.min(window.devicePixelRatio, 2);
    w = canvas.clientWidth;
    h = canvas.clientHeight;
    pixel = Math.min(w / 170, h * 0.23 / (GAME.doubleJumpHeight + 23), 4.5);
    canvas.width = sky.width = Math.round(w * ratio);
    canvas.height = sky.height = Math.round(h * ratio);
    ctx.scale(ratio, ratio);
    backdrop.scale(ratio, ratio);
    skySeason = undefined;
    draw(ctx);
  });
  resize.observe(canvas);
  window.addEventListener('pagehide', finish);
  window.addEventListener('keydown', onKey);
  canvas.addEventListener('pointerdown', jump);
  const destroy = () => {
    finish();
    window.removeEventListener('pagehide', finish);
    resize.disconnect();
    window.removeEventListener('keydown', onKey);
    canvas.removeEventListener('pointerdown', jump);
  };
  return { jump, destroy };
}
