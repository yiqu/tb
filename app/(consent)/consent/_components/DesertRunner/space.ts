import type { Planet } from './game.constants';

// An ellipse on the planet's face, in a unit circle: x, y, radius x, radius y, color.
type Mark = readonly [number, number, number, number, string];

interface PlanetArt {
  // Surface colors from the top of the planet to the bottom.
  bands: string[];
  // Craters, storms, continents and clouds.
  marks: Mark[];
  glow: string;
  ring?: string;
}

const planets: Record<Exclude<Planet, 'Black hole'>, PlanetArt> = {
  Mercury: {
    bands: ['#b9b2aa', '#8f8983', '#6f6a66'],
    marks: [[-0.4, -0.3, 0.18, 0.18, '#5d595699'], [0.3, 0.1, 0.25, 0.25, '#6b666288'], [-0.1, 0.5, 0.14, 0.14, '#5d595699'], [0.45, -0.45, 0.1, 0.1, '#5d595699'], [-0.55, 0.25, 0.09, 0.09, '#6b666299']],
    glow: '#c9c4bd',
  },
  Venus: {
    bands: ['#f3dfa4', '#e2b866', '#d9a252', '#e9c77e', '#c98f47'],
    marks: [[-0.2, -0.35, 0.7, 0.1, '#fff1c466'], [0.25, 0.2, 0.75, 0.09, '#fff1c455'], [-0.3, 0.55, 0.5, 0.08, '#b8793a55']],
    glow: '#ffd98a',
  },
  Earth: {
    bands: ['#2c5fd0', '#2f7fe0', '#2a62c9'],
    marks: [
      [-0.35, -0.2, 0.3, 0.38, '#3fa35c'], [-0.2, 0.3, 0.16, 0.26, '#3fa35c'], [0.45, 0, 0.25, 0.32, '#3fa35c'], [0.35, -0.2, 0.12, 0.1, '#c9b56b'],
      [0, -0.98, 0.5, 0.12, '#ffffff'], [0, 0.98, 0.45, 0.1, '#ffffff'],
      [-0.1, -0.55, 0.5, 0.07, '#ffffffcc'], [0.3, 0.35, 0.4, 0.06, '#ffffffcc'], [-0.45, 0.5, 0.3, 0.05, '#ffffffcc'],
    ],
    glow: '#6fb7ff',
  },
  Mars: {
    bands: ['#d9774f', '#c4553a', '#a7402f'],
    marks: [[-0.3, 0.1, 0.35, 0.2, '#7f2e2599'], [0.35, -0.25, 0.25, 0.15, '#8a352999'], [0.1, 0.5, 0.3, 0.12, '#7f2e2588'], [0, -0.97, 0.4, 0.11, '#fff3ea']],
    glow: '#ff9a70',
  },
  Jupiter: {
    bands: ['#c9a57c', '#e9d3ac', '#b9794f', '#f0dfbd', '#c58d5f', '#ecd6ae', '#a9683f', '#e3c79b', '#b98a62'],
    marks: [[0.3, 0.28, 0.24, 0.13, '#c4452fdd'], [-0.4, -0.3, 0.2, 0.05, '#fff3d977']],
    glow: '#f1cf9e',
  },
  Saturn: {
    bands: ['#d9c08a', '#f0deb0', '#cdb078', '#ead7a4', '#bfa26c', '#e2cd98'],
    marks: [],
    glow: '#f5e2b0',
    ring: '#e8d5a5',
  },
  Uranus: {
    bands: ['#c5f1f0', '#9fe0e3', '#86d1d8'],
    marks: [[0, -0.2, 0.95, 0.05, '#ffffff33']],
    glow: '#aef0f2',
  },
  Neptune: {
    bands: ['#4a78ec', '#3557d6', '#2a44b8', '#3b62de'],
    marks: [[-0.25, 0.15, 0.22, 0.12, '#1c2f8fbb'], [0.2, -0.3, 0.4, 0.04, '#ffffffaa'], [-0.35, 0.42, 0.25, 0.03, '#ffffff88']],
    glow: '#6f9bff',
  },
  Pluto: {
    bands: ['#d9c2a3', '#b89878', '#8d6e58'],
    marks: [[0.05, 0.22, 0.26, 0.3, '#f4e6d0dd'], [0.36, 0.14, 0.26, 0.3, '#f4e6d0dd'], [-0.45, -0.3, 0.3, 0.2, '#6b4c3d99'], [-0.25, 0.65, 0.2, 0.1, '#6b4c3d88']],
    glow: '#e7d3b6',
  },
};

function glow(ctx: CanvasRenderingContext2D, x: number, y: number, radius: number, color: string) {
  const light = ctx.createRadialGradient(x, y, 0, x, y, radius);
  light.addColorStop(0, color);
  light.addColorStop(1, color.slice(0, 7) + '00');
  ctx.fillStyle = light;
  ctx.fillRect(x - radius, y - radius, radius * 2, radius * 2);
}

// Half of a tilted ring, so one half can pass behind the planet and the other in front.
function ring(ctx: CanvasRenderingContext2D, front: boolean, radius: number, width: number, color: string) {
  ctx.strokeStyle = color;
  ctx.lineWidth = width;
  ctx.beginPath();
  ctx.ellipse(0, 0, radius, radius * 0.27, -0.32, front ? 0 : Math.PI, front ? Math.PI : Math.PI * 2);
  ctx.stroke();
}

function drawPlanet(ctx: CanvasRenderingContext2D, { bands, marks, ring: ringColor }: PlanetArt) {
  if (ringColor) ring(ctx, false, 1.8, 0.34, ringColor + 'cc');
  ctx.save();
  ctx.beginPath();
  ctx.arc(0, 0, 1, 0, Math.PI * 2);
  const surface = ctx.createLinearGradient(0, -1, 0, 1);
  bands.forEach((color, i) => {
    surface.addColorStop(bands.length > 1 ? i / (bands.length - 1) : 0, color);
  });
  ctx.fillStyle = surface;
  ctx.fill();
  ctx.clip();
  for (const [x, y, radiusX, radiusY, color] of marks) {
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.ellipse(x, y, radiusX, radiusY, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  // Light comes from the upper left. Shade the far side.
  const shade = ctx.createRadialGradient(-0.45, -0.45, 0.2, 0, 0, 1.15);
  shade.addColorStop(0, '#04081800');
  shade.addColorStop(0.55, '#04081830');
  shade.addColorStop(1, '#040818e0');
  ctx.fillStyle = shade;
  ctx.fillRect(-1, -1, 2, 2);
  ctx.restore();
  if (ringColor) {
    ring(ctx, true, 1.8, 0.34, ringColor + 'cc');
    ring(ctx, true, 1.72, 0.03, '#3a2f1e88');
  }
}

function drawBlackHole(ctx: CanvasRenderingContext2D) {
  ring(ctx, false, 2.1, 0.42, '#ff9a3ccc');
  ring(ctx, false, 1.75, 0.16, '#ffe9bfee');
  // Light bent around the hole forms a bright halo.
  ctx.shadowColor = '#ffb45e';
  ctx.shadowBlur = 18;
  ctx.strokeStyle = '#ffe2b0';
  ctx.lineWidth = 0.12;
  ctx.beginPath();
  ctx.arc(0, 0, 1.08, 0, Math.PI * 2);
  ctx.stroke();
  ctx.shadowBlur = 0;
  ctx.fillStyle = '#000000';
  ctx.beginPath();
  ctx.arc(0, 0, 1, 0, Math.PI * 2);
  ctx.fill();
  ring(ctx, true, 2.1, 0.42, '#ff9a3ccc');
  ring(ctx, true, 1.75, 0.16, '#ffe9bfee');
}

// Painted once per planet onto the backdrop: deep space, stars, and the planet where the moon usually hangs.
export function paintSpace(ctx: CanvasRenderingContext2D, w: number, h: number, planet: Planet) {
  const sky = ctx.createLinearGradient(0, 0, 0, h * 0.75);
  sky.addColorStop(0, '#02030d');
  sky.addColorStop(0.6, '#080a22');
  sky.addColorStop(1, '#1a1644');
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, w, h);

  // Each planet gets its own star field.
  let seed = 97 + planet.length * 131 + planet.charCodeAt(0) * 7;
  const random = () => {
    seed = seed * 16807 % 2147483647;
    return seed / 2147483647;
  };
  const tint = planet === 'Black hole' ? '#ff9a3c' : planets[planet].glow;
  for (let i = 0; i < 26; i++) {
    glow(ctx, random() * w, random() * h * 0.7, h * (0.05 + random() * 0.2), [tint + '12', '#7a5cff12', '#2fb9c912'][i % 3]);
  }
  for (let i = 0; i < w * h / 520; i++) {
    const x = random() * w;
    const y = random() * h * 0.74;
    const size = 0.5 + random() ** 5 * 1.8;
    ctx.globalAlpha = 0.35 + random() * 0.65;
    ctx.fillStyle = i % 5 ? '#e3efff' : '#ffe2bc';
    ctx.fillRect(x, y, size, size);
    if (i % 53 === 0) {
      ctx.fillRect(x - 3, y, 7, 1);
      ctx.fillRect(x, y - 3, 1, 7);
    }
  }
  ctx.globalAlpha = 1;

  const large = w >= 800 || h >= 800;
  const x = w * (h < 520 ? 0.93 : 0.85);
  const y = h * (large ? 0.19 : 0.073);
  const radius = Math.min(w * 0.065, h * 0.049) * (large ? 2.1 : 1.2);
  glow(ctx, x, y, radius * 3.2, tint + '40');
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(radius, radius);
  if (planet === 'Black hole') drawBlackHole(ctx);
  else drawPlanet(ctx, planets[planet]);
  ctx.restore();
}
