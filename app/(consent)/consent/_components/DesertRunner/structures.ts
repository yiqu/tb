import { GAME } from './game.constants';

// Roadside scenery for the view down the trail. Each piece is drawn in its own unit box:
// the origin is the middle of its base, up is negative, and 1 is its height.
type Paint = (color: string) => string;

interface Piece {
  // Height at the runner's distance, as a fraction of the shorter screen side.
  height: number;
  // How far left of the trail it stands. The trail's left edge is near 0.24.
  offset: number;
  draw: (ctx: CanvasRenderingContext2D, paint: Paint, lit: string) => void;
}

// At night, pull a daytime color toward the dusk purple of the terrain.
function dusk(color: string) {
  const mixed = [22, 18, 51].map((shade, i) => {
    const channel = parseInt(color.slice(1 + i * 2, 3 + i * 2), 16);
    return Math.round(channel * 0.45 + shade * 0.55).toString(16).padStart(2, '0');
  });
  return '#' + mixed.join('');
}

// A steady 0 to 1 value for a slot, so the same stretch of road always looks the same.
function chance(slot: number) {
  const value = Math.sin(slot * 127.1) * 43758.5453;
  return value - Math.floor(value);
}

function box(ctx: CanvasRenderingContext2D, color: string, x: number, y: number, width: number, height: number) {
  ctx.fillStyle = color;
  ctx.fillRect(x, y, width, height);
}

function shape(ctx: CanvasRenderingContext2D, color: string, path: string) {
  ctx.fillStyle = color;
  ctx.fill(new Path2D(path));
}

const pole = '#8c93a1';
const ink = '#2a2430';
const plate = '#f4f1e6';

const building: Piece = {
  height: 0.2,
  offset: 0.58,
  draw: (ctx, paint, lit) => {
    box(ctx, paint('#e9cfa6'), -1.1, -0.62, 2.2, 0.62);
    box(ctx, paint('#cfae82'), 0.55, -0.62, 0.55, 0.62);
    box(ctx, paint('#b4503f'), -1.18, -0.72, 2.36, 0.12);
    box(ctx, paint('#5a3932'), -0.12, -0.4, 0.24, 0.4);
    box(ctx, lit, -0.9, -0.46, 0.5, 0.22);
    box(ctx, lit, 0.66, -0.46, 0.32, 0.22);
    box(ctx, paint(pole), -0.5, -0.86, 0.05, 0.14);
    box(ctx, paint(pole), 0.45, -0.86, 0.05, 0.14);
    box(ctx, paint('#2c7a78'), -0.62, -1, 1.24, 0.18);
    box(ctx, paint('#ffe9a8'), -0.5, -0.95, 1, 0.07);
  },
};

const gasStation: Piece = {
  height: 0.24,
  offset: 0.6,
  draw: (ctx, paint, lit) => {
    box(ctx, paint('#bfc5cf'), -1.02, -0.61, 0.08, 0.61);
    box(ctx, paint('#bfc5cf'), 0.5, -0.61, 0.08, 0.61);
    box(ctx, paint(plate), -1.2, -0.74, 1.9, 0.13);
    box(ctx, paint('#d8473f'), -1.2, -0.66, 1.9, 0.05);
    box(ctx, paint('#9aa0aa'), -0.75, -0.05, 1, 0.05);
    for (const x of [-0.6, 0]) {
      box(ctx, paint('#d8473f'), x, -0.36, 0.18, 0.31);
      box(ctx, lit, x + 0.03, -0.32, 0.12, 0.08);
    }
    box(ctx, paint(pole), 0.95, -1, 0.07, 1);
    box(ctx, paint('#d8473f'), 0.76, -1, 0.45, 0.36);
    box(ctx, lit, 0.81, -0.95, 0.35, 0.11);
    box(ctx, lit, 0.81, -0.8, 0.35, 0.11);
  },
};

const playground: Piece = {
  height: 0.16,
  offset: 0.52,
  draw: (ctx, paint) => {
    ctx.lineWidth = 0.05;
    ctx.strokeStyle = paint('#e2574c');
    ctx.stroke(new Path2D('M -1 0 L -.88 -.78 L -.76 0 M -.1 0 L .02 -.78 L .14 0 M -.88 -.78 L .02 -.78'));
    ctx.lineWidth = 0.025;
    ctx.strokeStyle = paint('#7b8290');
    ctx.stroke(new Path2D('M -.64 -.78 V -.3 M -.46 -.78 V -.3 M -.32 -.78 L -.26 -.36 M -.14 -.78 L -.08 -.36'));
    box(ctx, paint('#2c3e63'), -0.66, -0.3, 0.22, 0.05);
    box(ctx, paint('#2c3e63'), -0.28, -0.36, 0.22, 0.05);
    shape(ctx, paint('#f2b632'), 'M .62 -.64 L .62 -.54 L .36 0 L .24 0 Z');
    for (const x of [0.62, 0.92]) box(ctx, paint('#3d8fd1'), x, -0.9, 0.05, 0.9);
    box(ctx, paint('#3d8fd1'), 0.62, -0.66, 0.35, 0.06);
    box(ctx, paint('#3d8fd1'), 0.62, -0.9, 0.35, 0.04);
  },
};

const warningSign: Piece = {
  height: 0.13,
  offset: 0.36,
  draw: (ctx, paint) => {
    box(ctx, paint(pole), -0.04, -0.62, 0.08, 0.62);
    shape(ctx, paint('#f6c445'), 'M 0 -1 L .34 -.66 L 0 -.32 L -.34 -.66 Z');
    box(ctx, paint(ink), -0.04, -0.84, 0.08, 0.22);
    box(ctx, paint(ink), -0.04, -0.56, 0.08, 0.07);
  },
};

const speedSign: Piece = {
  height: 0.13,
  offset: 0.36,
  draw: (ctx, paint) => {
    box(ctx, paint(pole), -0.04, -0.5, 0.08, 0.5);
    box(ctx, paint(ink), -0.33, -1, 0.66, 0.6);
    box(ctx, paint(plate), -0.3, -0.97, 0.6, 0.54);
    box(ctx, paint(ink), -0.2, -0.92, 0.4, 0.06);
    box(ctx, paint(ink), -0.2, -0.8, 0.16, 0.3);
    box(ctx, paint(ink), 0.04, -0.8, 0.16, 0.3);
  },
};

const interstateShield: Piece = {
  height: 0.15,
  offset: 0.38,
  draw: (ctx, paint) => {
    box(ctx, paint(pole), -0.04, -0.45, 0.08, 0.45);
    shape(ctx, paint('#2b4c9b'), 'M -.36 -1 H .36 V -.7 Q .36 -.48 0 -.38 Q -.36 -.48 -.36 -.7 Z');
    box(ctx, paint('#c8372f'), -0.36, -1, 0.72, 0.17);
    box(ctx, paint(plate), -0.2, -0.78, 0.14, 0.24);
    box(ctx, paint(plate), 0.06, -0.78, 0.14, 0.24);
  },
};

const highwaySign: Piece = {
  height: 0.24,
  offset: 0.46,
  draw: (ctx, paint) => {
    box(ctx, paint(pole), -0.95, -0.6, 0.07, 0.6);
    box(ctx, paint(pole), 0.88, -0.6, 0.07, 0.6);
    box(ctx, paint(plate), -1.15, -1, 2.3, 0.56);
    box(ctx, paint('#1f7a4d'), -1.12, -0.97, 2.24, 0.5);
    box(ctx, paint(plate), -0.95, -0.9, 1.1, 0.08);
    box(ctx, paint(plate), -0.95, -0.75, 1.5, 0.08);
    box(ctx, paint(plate), -0.95, -0.6, 0.8, 0.07);
    shape(ctx, paint(plate), 'M .7 -.56 V -.74 H .62 L .78 -.92 L .94 -.74 H .86 V -.56 Z');
  },
};

const pieces = [building, gasStation, playground, warningSign, speedSign, interstateShield, highwaySign];

// Draws the few structures in view on the left of the trail, far ones first.
export function drawStructures(ctx: CanvasRenderingContext2D, w: number, h: number, top: number, floor: number, travel: number, night: boolean) {
  const every = GAME.structureEvery;
  const paint: Paint = night ? dusk : (color) => {
    return color;
  };
  const nearest = Math.max(1, Math.floor((travel - 1) / every));
  for (let slot = Math.floor((travel + GAME.structureRange) / every); slot >= nearest; slot--) {
    if (chance(slot) > GAME.structureChance) continue;
    const z = (slot + chance(slot + 0.25) * 0.5) * every - travel;
    if (z < -0.9) continue;
    const piece = pieces[Math.floor(chance(slot + 0.5) * pieces.length)];
    // The same projection as the rocks along the trail.
    const scale = 1 / (1 + 0.85 * z);
    const size = Math.min(w, h) * piece.height * scale;
    ctx.save();
    ctx.translate(w * (0.7 - (piece.offset + 0.41) * scale), top + (floor - top) * scale);
    ctx.scale(size, size);
    box(ctx, '#28152f55', -1.2, 0, 2.4, 0.05);
    piece.draw(ctx, paint, night ? '#ffd98a' : '#a9e0f2');
    ctx.restore();
  }
}
