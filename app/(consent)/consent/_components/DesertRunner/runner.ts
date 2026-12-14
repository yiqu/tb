import { drawDesert, drawSnow, paintSky, type Theme } from './landscape';
import { drawCactus, drawDinosaur } from './sprites';

import { GAME, type Season } from './game.constants';
import { Run, type RunStatus } from './game';

// A focused region that can scroll keeps Space and the arrow keys for scrolling.
function insideScroller(target: Element) {
  for (let node: Element | null = target; node && node !== document.body; node = node.parentElement) {
    if (node.scrollHeight > node.clientHeight && /auto|scroll/.test(getComputedStyle(node).overflowY)) return true;
  }
  return false;
}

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

  function stop(reason: 'paused' | 'lost-life' | 'over') {
    cancelAnimationFrame(frame);
    phase = reason;
    onStatus(run.status(phase));
  }

  function finish() {
    if (phase !== 'ready' && phase !== 'over') stop('over');
  }

  function onVisibilityChange() {
    if (document.hidden && phase === 'running') stop('paused');
  }

  function draw(context: CanvasRenderingContext2D) {
    if (!w || !h || !backdrop) return;
    if (skySeason !== run.season) {
      skySeason = run.season;
      paintSky(backdrop, w, h, theme, skySeason);
    }
    const { time, obstacles, depth } = run;
    const playerX = w * (0.18 + depth * 0.11);
    const floor = h * 0.875;
    const lift = run.lift * pixel;
    const size = pixel * run.size;
    context.drawImage(sky, 0, 0, w, h);
    drawDesert(context, w, h, theme, run);

    // Project the same arrival times onto a receding trail as the camera turns.
    // The hit window stays consistent even while the obstacle changes size.
    for (let i = obstacles.length - 1; i >= 0; i--) {
      const cactus = obstacles[i];
      const count = cactus.spacing ? 2 : 1;
      for (let j = 0; j < count; j++) {
        const remaining = cactus.arrival - run.distance + (0.5 - j) * cactus.spacing;
        if (remaining < -0.85) continue;
        const scale = 1 / (1 + depth * 0.85 * remaining);
        const x = playerX + w * scale * remaining * (0.31 + depth * 0.04);
        const y = floor - h * 0.17 * (1 - scale);
        const height = cactus.height * pixel * scale;
        context.fillStyle = '#230f3066';
        context.fillRect(x - height * 0.55, y, height, 2 * pixel * scale);
        drawCactus(context, x, y, height);
      }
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
    const lives = run.lives;
    const seconds = Math.max(0, Math.min(0.05, (now - previous) / 1000));
    previous = now;
    run.advance(seconds, pixel / w);
    draw(ctx);
    if (run.lives < lives) return stop(run.lives ? 'lost-life' : 'over');
    if (run.time - lastUpdate >= 0.1) {
      onStatus(run.status(phase));
      lastUpdate = run.time;
    }
    frame = requestAnimationFrame(animate);
  };

  // Reset the frame clock so waiting never advances a jump, obstacle or cooldown.
  const resume = () => {
    if (document.hidden || phase === 'running') return;
    phase = 'running';
    previous = performance.now();
    onStatus(run.status(phase));
    frame = requestAnimationFrame(animate);
  };

  const jump = () => {
    if (document.hidden || phase === 'paused' || phase === 'lost-life') return;
    if (phase === 'ready' || phase === 'over') {
      run = new Run();
      lastUpdate = 0;
      resume();
    }
    run.jump();
  };

  const onKey = (event: KeyboardEvent) => {
    if (event.defaultPrevented || event.ctrlKey || event.metaKey || event.altKey || event.repeat) return;
    if (event.target instanceof Element && (
      event.target.closest('button, a, input, textarea, select, [contenteditable], [role="button"], [role="log"]') || insideScroller(event.target)
    )) return;
    const space = event.code === 'Space' || event.key === ' ';
    if (phase === 'paused' || phase === 'lost-life') {
      if (phase === 'paused' ? !space : event.key !== 'Enter') return;
      event.preventDefault();
      resume();
      return;
    }
    if (!space && event.key !== 'ArrowUp') return;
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
  document.addEventListener('visibilitychange', onVisibilityChange);
  window.addEventListener('pagehide', finish);
  window.addEventListener('keydown', onKey);
  canvas.addEventListener('pointerdown', jump);
  const destroy = () => {
    finish();
    document.removeEventListener('visibilitychange', onVisibilityChange);
    window.removeEventListener('pagehide', finish);
    resize.disconnect();
    window.removeEventListener('keydown', onKey);
    canvas.removeEventListener('pointerdown', jump);
  };
  return { jump, resume, destroy };
}
