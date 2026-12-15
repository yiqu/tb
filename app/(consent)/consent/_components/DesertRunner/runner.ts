import { drawDesert, drawSnow, paintSky, sceneTheme, type Theme } from './landscape';
import { paintSpace } from './space';
import { drawCactus, drawDinosaur } from './sprites';

import { GAME, type Planet, type Scene } from './game.constants';
import { Run, type RunStatus } from './game';

// One background: a season or a planet, painted in the theme that goes with it.
interface Backdrop {
  season: Scene;
  planet?: Planet;
  theme: Theme;
}

function offscreen() {
  const canvas = document.createElement('canvas');
  const ctx = canvas.getContext('2d');
  return ctx ? { canvas, ctx } : undefined;
}

// A focused region that can scroll keeps Space and the arrow keys for scrolling.
function insideScroller(target: Element) {
  for (let node: Element | null = target; node && node !== document.body; node = node.parentElement) {
    if (node.scrollHeight > node.clientHeight && /auto|scroll/.test(getComputedStyle(node).overflowY)) return true;
  }
  return false;
}

// Without a theme, each season picks its own: daylight in Spring and Summer, night otherwise.
export function mountRunner(canvas: HTMLCanvasElement, theme: Theme | undefined, onStatus: (status: RunStatus) => void, best = 0) {
  const ctx = canvas.getContext('2d', { alpha: false });
  const first = offscreen();
  const second = offscreen();
  const third = offscreen();
  if (!ctx || !first || !second || !third) return;

  let run = new Run();
  // The sky is painted once per background. The previous one is kept while it fades out.
  let sky = first;
  let oldSky = second;
  // A scratch layer for blending the incoming background over the outgoing one.
  const blend = third;
  let scene: Backdrop | undefined;
  let oldScene: Backdrop | undefined;
  let sceneAt = 0;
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

  function background(target: CanvasRenderingContext2D, from: typeof sky, backdrop: Backdrop) {
    target.drawImage(from.canvas, 0, 0, w, h);
    drawDesert(target, w, h, backdrop.theme, run, backdrop.season);
  }

  function draw(context: CanvasRenderingContext2D) {
    if (!w || !h) return;
    const { season, planet } = run;
    if (!scene || scene.season !== season || scene.planet !== planet) {
      if (scene) {
        [sky, oldSky] = [oldSky, sky];
        oldScene = scene;
        sceneAt = run.time;
      }
      scene = { season, planet, theme: sceneTheme(season, theme) };
      if (planet) paintSpace(sky.ctx, w, h, planet);
      else if (season !== 'Space') paintSky(sky.ctx, w, h, scene.theme, season);
    }
    const { time, obstacles, depth } = run;
    const playerX = w * (0.18 + depth * 0.11);
    const floor = h * 0.875;
    const lift = run.lift * pixel;
    const size = pixel * run.size;
    const progress = oldScene ? (time - sceneAt) / GAME.sceneFade : 1;
    const fade = progress * progress * (3 - 2 * progress);
    if (oldScene && progress < 1) {
      background(context, oldSky, oldScene);
      background(blend.ctx, sky, scene);
      context.globalAlpha = fade;
      context.drawImage(blend.canvas, 0, 0, w, h);
      context.globalAlpha = 1;
    } else {
      oldScene = undefined;
      background(context, sky, scene);
    }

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
        if (x - height > w) continue;
        context.fillStyle = '#230f3066';
        context.fillRect(x - height * 0.55, y, height, 2 * pixel * scale);
        drawCactus(context, x, y, height, cactus.firstIndex + count - 1 - j, time);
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
    best = Math.max(best, run.score);
    const gear = GAME.achievements.findLast(reward => reward.points <= best);
    drawDinosaur(context, playerX, floor - lift - size, size, stride, time, outline, gear?.item);
    context.globalAlpha = 1;
    // Snow fades in and out with the winter background.
    const snow = scene.season === 'Winter' ? (oldScene ? fade : 1) : oldScene?.season === 'Winter' ? 1 - fade : 0;
    if (snow > 0) {
      context.globalAlpha = snow;
      drawSnow(context, w, h, time);
      context.globalAlpha = 1;
    }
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
      // The new run's clock starts over, so drop any fade that was still in progress.
      oldScene = undefined;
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
    pixel = Math.min(w / 170, h * 0.23 / (GAME.doubleJumpHeight + 31), 4.5);
    for (const layer of [{ canvas, ctx }, first, second, third]) {
      layer.canvas.width = Math.round(w * ratio);
      layer.canvas.height = Math.round(h * ratio);
      layer.ctx.scale(ratio, ratio);
    }
    // Repaint the sky at the new size, without a fade.
    scene = undefined;
    oldScene = undefined;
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
