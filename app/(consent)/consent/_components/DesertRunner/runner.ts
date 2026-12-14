import { drawDesert, paintSky, type Theme } from './landscape';
import { drawCactus, drawDinosaur } from './sprites';

export interface RunStatus {
  phase: 'ready' | 'running' | 'over';
  score: number;
}

const jumpDuration = 0.96;

function newRun() {
  return {
    time: 0,
    jumpedAt: -jumpDuration,
    turnAt: Infinity,
    score: 0,
    obstacles: [{ arrival: 1.55, height: 13, cleared: false }],
  };
}

export function mountRunner(canvas: HTMLCanvasElement, theme: Theme, onStatus: (status: RunStatus) => void) {
  const ctx = canvas.getContext('2d', { alpha: false });
  const sky = document.createElement('canvas');
  const backdrop = sky.getContext('2d');
  if (!ctx || !backdrop) return;

  let run = newRun();
  let phase: RunStatus['phase'] = 'ready';
  let frame = 0;
  let previous = 0;
  let w = 0;
  let h = 0;
  let pixel = 0;
  onStatus({ phase, score: 0 });

  function jumpHeight() {
    const progress = Math.min(1, (run.time - run.jumpedAt) / jumpDuration);
    return 4 * progress * (1 - progress) * 31;
  }

  function advance(seconds: number) {
    run.time += seconds;
    const { time, obstacles } = run;
    const last = obstacles[obstacles.length - 1];
    if (last.arrival - time < 2.4) {
      const interval = run.score < 3 ? 2.35 : 1.65 + Math.random() * 0.65;
      obstacles.push({ arrival: last.arrival + interval, height: 14 + Math.random() * 5, cleared: false });
    }
    if (time - obstacles[0].arrival > 1.1) obstacles.shift();

    const next = obstacles.find(cactus => !cactus.cleared);
    if (!next) return;
    const remaining = next.arrival - time;
    // Ignore the tail and give narrow screens the same forgiving jump timing.
    const overlap = Math.max(0.05, Math.min(0.16, (7 + next.height * 0.22) * pixel / (w * 0.31)));
    if (Math.abs(remaining) <= overlap && jumpHeight() < next.height * 0.9) {
      phase = 'over';
      onStatus({ phase, score: run.score });
    } else if (remaining < -overlap) {
      next.cleared = true;
      run.score++;
      if (run.score === 3) run.turnAt = time;
      onStatus({ phase, score: run.score });
    }
  }

  function draw(context: CanvasRenderingContext2D) {
    if (!w || !h) return;
    const { time, obstacles } = run;
    const turn = Math.min(1, Math.max(0, (time - run.turnAt) / 1.6));
    const depth = turn * turn * (3 - 2 * turn);
    const playerX = w * (0.18 + depth * 0.11);
    const floor = h * 0.875;
    const lift = jumpHeight() * pixel;
    context.drawImage(sky, 0, 0, w, h);
    drawDesert(context, w, h, theme, time, depth);

    // Project the same arrival times onto a receding trail as the camera turns.
    // The hit window stays consistent even while the obstacle changes size.
    for (let i = obstacles.length - 1; i >= 0; i--) {
      const cactus = obstacles[i];
      const remaining = cactus.arrival - time;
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
    context.ellipse(playerX, floor + pixel, pixel * 13 - lift * 0.15, pixel * 1.4, 0, 0, Math.PI * 2);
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
    drawDinosaur(context, playerX, floor - lift - pixel, pixel, stride, time);
  }

  const animate = (now: number) => {
    advance(Math.max(0, Math.min(0.05, (now - previous) / 1000)));
    previous = now;
    draw(ctx);
    if (phase === 'running') frame = requestAnimationFrame(animate);
  };

  const jump = () => {
    if (phase !== 'running') {
      run = newRun();
      phase = 'running';
      onStatus({ phase, score: 0 });
      previous = performance.now();
      frame = requestAnimationFrame(animate);
    }
    if (run.time - run.jumpedAt >= jumpDuration) run.jumpedAt = run.time;
  };

  const onKey = (event: KeyboardEvent) => {
    if (event.defaultPrevented || event.ctrlKey || event.metaKey || event.altKey || event.repeat) return;
    if (event.code !== 'Space' && event.key !== 'ArrowUp') return;
    if (event.target instanceof Element && event.target.closest('button, a, input, textarea, select, [contenteditable], [role="button"]')) return;
    event.preventDefault();
    jump();
  };

  const resize = new ResizeObserver(() => {
    const ratio = Math.min(window.devicePixelRatio, 2);
    w = canvas.clientWidth;
    h = canvas.clientHeight;
    pixel = Math.min(w / 170, h / 245, 4.5);
    canvas.width = sky.width = Math.round(w * ratio);
    canvas.height = sky.height = Math.round(h * ratio);
    ctx.scale(ratio, ratio);
    backdrop.scale(ratio, ratio);
    paintSky(backdrop, w, h, theme);
    draw(ctx);
  });
  resize.observe(canvas);
  window.addEventListener('keydown', onKey);
  canvas.addEventListener('pointerdown', jump);
  return () => {
    cancelAnimationFrame(frame);
    resize.disconnect();
    window.removeEventListener('keydown', onKey);
    canvas.removeEventListener('pointerdown', jump);
  };
}
