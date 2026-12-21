import { drawCactus } from './sprites';
import { drawChristmasRoad } from './christmas';
import { drawStructures } from './structures';
import { GAME, type Scene, type Season } from './game.constants';
import type { Run } from './game';

export type Theme = 'dark' | 'light';

const daylightSeasons: readonly Scene[] = GAME.daylightSeasons;

// Space is always dark. Spring and Summer play in daylight unless the host passes a theme.
export function sceneTheme(season: Scene, override?: Theme): Theme {
  if (season === 'Space') return 'dark';
  return override ?? (daylightSeasons.includes(season) ? 'light' : 'dark');
}

function gradient(ctx: CanvasRenderingContext2D, top: number, bottom: number, ...colors: string[]) {
  const paint = ctx.createLinearGradient(0, top, 0, bottom);
  colors.forEach((color, i) => paint.addColorStop(i / (colors.length - 1), color));
  return paint;
}

// Keep the sky and rock formations stable across frames and restarts.
export function paintSky(ctx: CanvasRenderingContext2D, w: number, h: number, theme: Theme, season: Season) {
  const night = theme === 'dark';
  const winter = season === 'Winter';
  const horizon = h * 0.7;
  const twilight = { Fall: '#ff9674', Winter: '#c8eeff', Spring: '#f5aac1', Summer: '#ffca7f' }[season];
  ctx.fillStyle = night
    ? gradient(ctx, 0, horizon, '#050920', '#0d1c42', '#222e60', winter ? '#5277a8' : '#674577', twilight)
    : gradient(ctx, 0, horizon, '#69b9ea', '#b9e5fa', '#fff3cc');
  ctx.fillRect(0, 0, w, h);

  let seed = 31;
  const random = () => (seed = seed * 16807 % 2147483647) / 2147483647;
  function glow(x: number, y: number, radius: number, color: string) {
    const light = ctx.createRadialGradient(x, y, 0, x, y, radius);
    light.addColorStop(0, color);
    light.addColorStop(1, color.slice(0, 7) + '00');
    ctx.fillStyle = light;
    ctx.fillRect(x - radius, y - radius, radius * 2, radius * 2);
  }

  if (night) {
    for (let i = 0; i < 95; i++) {
      const x = random();
      glow(x * w, (0.48 - x * 0.62 + random() * 0.18) * h, h * (0.03 + random() * 0.16), i % 2 ? '#8077ff14' : '#4397ce15');
    }
    for (let i = 0; i < w * h / 720; i++) {
      const x = random() * w;
      const y = random() * h * 0.62;
      const size = 0.5 + random() ** 5 * 1.6;
      ctx.globalAlpha = (0.3 + random() * 0.7) * (1 - y / horizon);
      ctx.fillStyle = i % 4 ? '#d8edff' : '#ffe2bc';
      ctx.fillRect(x, y, size, size);
      if (i % 41 === 0) {
        ctx.fillRect(x - 3, y, 7, 1);
        ctx.fillRect(x, y - 3, 1, 7);
        glow(x, y, 12, '#8fcfff99');
      }
    }
    ctx.globalAlpha = 1;
  }

  // The moon hangs to the right of the trail, the sun to the left.
  const side = h < 520 ? 0.945 : 0.855;
  const moonX = w * (night ? side : 1 - side);
  const moonY = h * (w < 800 && h < 800 ? 0.073 : 0.15);
  const radius = Math.min(w * 0.065, h * 0.049);
  glow(moonX, moonY, radius * 4, night ? '#8fbaff55' : '#fffbdbaa');
  glow(moonX, moonY, radius * 1.65, '#fffae38a');
  ctx.save();
  ctx.translate(moonX, moonY);
  ctx.scale(radius, radius);
  ctx.beginPath();
  ctx.arc(0, 0, 1, 0, Math.PI * 2);
  ctx.fillStyle = gradient(ctx, -1, 1, '#fffdeb', night ? '#c3dafa' : '#ffe9a1');
  ctx.fill();
  ctx.clip();
  if (night) {
    ctx.fillStyle = '#829ed638';
    for (const [x, y, r] of [[-0.6, 0.4, 0.28], [-0.32, 0.53, 0.15], [0.5, -0.46, 0.19], [0.71, -0.24, 0.09], [-0.32, -0.67, 0.1]]) {
      ctx.beginPath();
      ctx.arc(x, y, r, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  ctx.restore();

  // Distant ridges, then the closer sandstone buttes and their sunlit faces.
  for (let layer = 0; layer < 2; layer++) {
    ctx.fillStyle = winter ? ['#e0f5ff', '#94b7d7'][layer] : night ? ['#70446b', '#49365f'][layer] : ['#df946f', '#c17558'][layer];
    ctx.beginPath();
    ctx.moveTo(0, h);
    for (let x = 0; x < w + 40; x += 8 + random() * 30) {
      ctx.lineTo(x, h * (0.62 + layer * 0.04 + Math.sin(x * 0.026 + layer) * 0.023 - random() * 0.026));
    }
    ctx.lineTo(w, h);
    ctx.fill();
  }

  function mesa(x: number, height: number, width: number) {
    ctx.save();
    ctx.translate(w * x, horizon);
    ctx.scale(Math.min(w, h * 1.9) * width, h * height);
    ctx.fillStyle = gradient(ctx, -1, 0, ...(winter ? ['#e0edff', '#728dbb'] : night ? ['#40294e', '#201e43'] : ['#bf6047', '#80425a']));
    ctx.fill(new Path2D('M -1 0 L -.46 -.32 -.34 -.5 -.3 -.82 -.22 -.84 -.2 -.98 .08 -1 .1 -.94 .18 -.94 .21 -.6 .27 -.54 .32 -.33 .55 -.18 1 0 Z'));
    ctx.fillStyle = winter ? '#6888bd' : night ? '#bd606c66' : '#ffb87799';
    ctx.fill(new Path2D('M .08 -1 L .1 -.94 .18 -.94 .21 -.6 .27 -.54 .32 -.33 .55 -.18 .22 -.31 .14 -.54 .12 -.83 .08 -.6 .04 -.68 Z'));
    ctx.fillRect(-0.2, -0.98, 0.28, 0.016);
    ctx.fillRect(-0.3, -0.8, 0.22, 0.012);
    ctx.fillRect(-0.32, -0.57, 0.42, 0.012);
    if (winter) {
      ctx.fillStyle = '#f9fdff';
      ctx.fill(new Path2D('M -.31 -.78 L -.3 -.84 -.23 -.85 -.21 -1 .09 -1.02 .11 -.96 .19 -.96 .2 -.74 .09 -.85 .04 -.74 -.04 -.86 -.16 -.72 -.2 -.8 Z'));
    }
    ctx.restore();
  }
  mesa(0.19, 0.15, 0.08);
  mesa(0.083, 0.226, 0.206);
  mesa(0.76, 0.12, 0.094);
  mesa(0.92, 0.185, 0.26);
  mesa(0.84, 0.215, 0.048);
}

export function drawSnow(ctx: CanvasRenderingContext2D, w: number, h: number, time: number) {
  ctx.fillStyle = '#ffffffbf';
  for (let i = 0; i < w / 5; i++) {
    const size = 1 + i % 3;
    const x = (i * 73 + time * 13 + 12 * Math.sin(time + i)) % w;
    const y = (i * 139 + time * (28 + size * 17)) % h;
    ctx.fillRect(x, y, size, size);
  }
}

function tree(ctx: CanvasRenderingContext2D, x: number, y: number, size: number, summer: boolean) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(size, size);
  ctx.fillStyle = '#332134';
  ctx.fillRect(-0.045, -0.75, 0.09, 0.75);
  ctx.fillStyle = summer ? '#0a493e' : '#236152';
  ctx.fill(new Path2D('M -.37 -.28 V -.57 H -.24 V -.8 H -.14 V -.96 H .12 V -.87 H .25 V -.68 H .37 V -.35 H .22 V -.28 Z'));
  ctx.fillStyle = summer ? '#2b9060' : '#60af6d';
  ctx.fillRect(-0.25, -0.81, 0.32, 0.31);
  ctx.fillRect(-0.38, -0.59, 0.21, 0.17);
  ctx.fillStyle = summer ? '#96c954' : '#ffbdcf';
  ctx.fillRect(-0.16, -0.97, 0.22, 0.14);
  ctx.fillRect(-0.26, -0.73, 0.09, 0.08);
  ctx.fillRect(0.14, -0.58, 0.09, 0.08);
  ctx.restore();
}

interface Terrain {
  dunes: string[];
  ground: string[];
  edge: string;
  trail: string;
  rock: string;
  rockLight: string;
  specks: string[];
}

const sand = ['#ffd79c54', '#35173166'];

function terrain(season: Scene, night: boolean): Terrain {
  if (season === 'Space') {
    return {
      dunes: ['#4a4f70', '#34385b', '#212442'],
      ground: ['#b9bed1', '#767b96', '#2d3150'],
      edge: '#eef1fb',
      trail: '#eef1fb33',
      rock: '#3c4160',
      rockLight: '#c9cee0',
      specks: ['#ffffff3d', '#1b1e3877'],
    };
  }
  if (season === 'Winter') {
    return {
      dunes: ['#c3dbf5', '#acc6e3', '#e1f2ff'],
      ground: ['#ffffff', '#def0ff', '#98b9dd'],
      edge: '#ffffff',
      trail: '#ffffffaa',
      rock: '#7398bf',
      rockLight: '#ffffff',
      specks: ['#96b9df70', '#96b9df70'],
    };
  }
  if (season === 'Spring' || season === 'Summer') {
    const summer = season === 'Summer';
    return {
      dunes: summer ? ['#588f49', '#276944', '#163e3a'] : ['#8bb473', '#4a956f', '#245951'],
      ground: summer ? ['#74bb4b', '#186246', '#0c343a'] : ['#9aca75', '#3b835c', '#173949'],
      edge: '#c8f682',
      trail: '#d4e88a54',
      rock: '#144439',
      rockLight: '#9cce72',
      specks: sand,
    };
  }
  return night
    ? { dunes: ['#85506a', '#573453', '#2a203e'], ground: ['#915466', '#432942', '#15152f'], edge: '#f7ac88', trail: '#eb9b7945', rock: '#32213c', rockLight: '#b06970', specks: sand }
    : { dunes: ['#f5bd86', '#eb996a', '#cd7050'], ground: ['#ffcd8a', '#ed9b65', '#ffc591'], edge: '#ffe4ad', trail: '#ffe4ad77', rock: '#994f42', rockLight: '#ffb472', specks: sand };
}

// Craters drift past at ground speed in the side view.
function craters(ctx: CanvasRenderingContext2D, w: number, h: number, floor: number, travel: number) {
  for (let i = 0; i < 9; i++) {
    const x = (((i * 0.173 - travel * 0.31) % 1.3 + 1.3) % 1.3 - 0.15) * w;
    const y = floor + (h - floor) * (0.2 + 0.65 * (i * 0.618 % 1));
    const radius = Math.min(w, h) * (0.018 + 0.03 * (i * 0.37 % 1));
    ctx.fillStyle = '#1d203866';
    ctx.beginPath();
    ctx.ellipse(x, y, radius, radius * 0.3, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#eef1fb66';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.ellipse(x, y, radius, radius * 0.3, 0, 0.15, Math.PI - 0.15);
    ctx.stroke();
  }
}

// The season is passed in so a scene that is fading out can still be drawn.
export function drawDesert(ctx: CanvasRenderingContext2D, w: number, h: number, theme: Theme, run: Run, season: Scene) {
  const { distance: travel, horizonOffset, depth } = run;
  const night = theme === 'dark';
  const summer = season === 'Summer';
  const colors = terrain(season, night);
  const floor = h * 0.875;
  for (let i = 0; i < 3; i++) {
    const y = h * (0.695 + i * 0.05 - depth * i * 0.032);
    ctx.fillStyle = colors.dunes[i];
    ctx.beginPath();
    ctx.moveTo(0, h);
    for (let x = 0; x <= w + 12; x += 12) {
      const phase = (x / w + horizonOffset * 0.012 * (i + 1)) * 10 + i * 2;
      ctx.lineTo(x, y + h * (0.021 * Math.sin(phase) + 0.009 * Math.cos(phase * 1.8)));
    }
    ctx.lineTo(w, h);
    ctx.fill();
    if (i === 1 && (summer || season === 'Spring')) {
      const count = summer ? 23 : 12;
      for (let j = 0; j < count; j++) {
        const x = (((j + Math.sin(j * 7) * 0.4) / count - horizonOffset * 0.031) % 1 + 1) % 1;
        const height = Math.min(h, w) * (0.095 + 0.04 * Math.cos(j * 13.9));
        tree(ctx, x * w, y + h * (0.04 - depth * 0.04), height, summer);
      }
    } else if (i === 1 && season === 'Fall') {
      const cacti = [[0.045, 0.098], [0.305, 0.056], [0.71, 0.079], [0.887, 0.124], [0.93, 0.052]];
      for (const [index, [position, height]] of cacti.entries()) {
        const x = ((position - horizonOffset * 0.038) % 1 + 1) % 1;
        drawCactus(ctx, x * w, y + h * (0.033 - depth * 0.032), Math.min(h, w) * height, index, run.time, true);
      }
    }
  }

  const top = floor - depth * h * 0.17;
  ctx.fillStyle = gradient(ctx, top, h, ...colors.ground);
  ctx.fillRect(0, top, w, h - top);
  ctx.fillStyle = colors.edge;
  ctx.fillRect(0, top, w, 2);
  if (depth > 0) {
    ctx.globalAlpha = depth;
    ctx.fillStyle = colors.trail;
    ctx.beginPath();
    ctx.moveTo(w * 0.7, top);
    ctx.lineTo(w * 0.34, h);
    ctx.lineTo(-w * 0.42, h);
    ctx.fill();
    drawStructures(ctx, w, h, top, floor, travel, night);
    // Rocks and yuccas alternate along the two edges of the trail.
    const count = 18;
    const spacing = 0.47;
    const cycle = count * spacing;
    for (let i = 0; i < count; i++) {
      const z = (i * spacing - travel % cycle + cycle) % cycle - 0.52;
      const scale = 1 / (1 + 0.85 * z);
      const side = i % 2 ? 1 : -1;
      const x = w * (0.7 + (side * (0.25 + i % 3 * 0.025) - 0.41) * scale);
      const y = top + (floor - top) * scale;
      const size = Math.min(w, h) * scale * 0.028;
      ctx.save();
      ctx.translate(x, y);
      ctx.scale(size, size);
      ctx.fillStyle = '#28152f55';
      ctx.fillRect(-1.5, 0, 2.2, 0.18);
      ctx.fillStyle = colors.rock;
      if (i % 3 === 0) {
        ctx.fill(new Path2D('M -.3 0 L -1 -.8 -.4 -.5 -.7 -1.4 -.1 -.7 0 -1.8 .2 -.6 .8 -1.3 .45 -.4 1 -.7 .3 0 Z'));
      } else {
        ctx.fill(new Path2D('M -1 0 L -.5 -.6 .3 -.7 .8 0 Z'));
        ctx.fillStyle = colors.rockLight;
        ctx.fill(new Path2D('M .3 -.7 L .8 0 .2 -.2 -.5 -.6 Z'));
      }
      ctx.restore();
    }
    ctx.globalAlpha = 1;
  }

  for (let i = 0; i < w / 5; i++) {
    const distance = (i * 0.618 % 1) ** 2;
    const surface = ((i * 0.618 + travel * 0.36) % 1) ** 2;
    const offset = ((i * 0.371 - travel * 0.31) % 1 + 1) % 1;
    const x = offset * (1 - depth) + depth * (0.7 + (i * 0.371 % 1 - 0.7) * surface * 2);
    const y = distance * (1 - depth) + surface * depth;
    ctx.fillStyle = colors.specks[i % 3 ? 0 : 1];
    ctx.fillRect(x * w, top + (h - top) * y, 2 + y * (i % 17), 1 + y * 2);
  }
  if (season !== 'Space') drawChristmasRoad(ctx, w, h, run, season);
  if (season === 'Space' && depth < 1) {
    ctx.globalAlpha = 1 - depth;
    craters(ctx, w, h, floor, travel);
    ctx.globalAlpha = 1;
  }
}
