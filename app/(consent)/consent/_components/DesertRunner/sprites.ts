import { decorateCactus, santaHat } from './christmas';
import type { Wearable } from './game.constants';

// Coordinates are in sprite pixels, with the origin between the feet.
const body = 'M -13 -14 h 2 v 2 h 2 v 1 h 3 v -2 h 2 v 1 h 2 v -3 h 2 v 1 h 1 v -5 h 2 v -2 h 8 v 1 h 2 v 6 h -6 v 2 h 4 v 1 h -6 v 2 h 2 v 2 h -1 v -1 h -2 v 2 h -2 v 2 h -8 v -2 h -3 v -2 h -2 v -2 h -2 Z';
const legs = [
  'M -5 -5 v 5 h 4 v -1 h -2 v -4 M 0 -5 v 5 h 4 v -1 h -2 v -4',
  'M -5 -5 v 2 h -3 v 2 h 4 v -1 h 1 v -3 M 0 -5 v 5 h 4 v -1 h -2 v -4',
  'M -5 -5 v 5 h 4 v -1 h -2 v -4 M 0 -5 v 2 h 2 v 1 h 3 v -2 h -2 v -1',
];

export function drawDinosaur(
  ctx: CanvasRenderingContext2D, x: number, y: number, size: number, stride: number, time: number, outline: readonly string[],
  gear?: Wearable,
) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(size, size);
  const shift = 5 * Math.sin(time * 3);
  const aurora = ctx.createLinearGradient(-10 + shift, 0, 12 + shift, -21);
  outline.forEach((color, i) => aurora.addColorStop(i / (outline.length - 1), color));
  ctx.strokeStyle = aurora;
  ctx.lineWidth = 1.6;
  ctx.shadowColor = outline[2] + '99';
  ctx.shadowBlur = size * 3;
  const silhouette = new Path2D(body + ' ' + legs[stride]);
  ctx.stroke(silhouette);
  ctx.shadowBlur = 0;
  ctx.fillStyle = '#0b1830';
  ctx.fill(silhouette);
  ctx.fillRect(-5, -6, 7, 2);
  ctx.fillStyle = aurora;
  ctx.fillRect(5, -19, 2, 2);
  ctx.fillRect(11, -17, 1, 1);
  ctx.fillRect(8, -14, 1, 1);
  ctx.fillRect(-5, -10, 2, 1);
  ctx.fillRect(-2, -11, 1, 1);
  if (gear === 'santaSuit') {
    ctx.save();
    ctx.clip(silhouette);
    ctx.fillStyle = '#f02e46';
    ctx.fillRect(-7, -12, 15, 10);
    ctx.fillStyle = '#fff6e5';
    ctx.fillRect(-6, -12, 12, 1.6);
    ctx.fillRect(0, -11, 1.5, 7);
    ctx.fillRect(-7, -5, 12, 1.2);
    ctx.fillStyle = '#211933';
    ctx.fillRect(-7, -8, 12, 2);
    ctx.fillStyle = '#ffc44e';
    ctx.fillRect(-1, -8.5, 3, 3);
    ctx.restore();
  }
  if (gear === 'bobaTea') {
    ctx.fillStyle = '#ff608e';
    ctx.fill(new Path2D('M 12 -9 L 14 -14 H 16 L 14 -9 Z'));
    ctx.fillStyle = '#fff9e9';
    ctx.fill(new Path2D('M 8 -10 H 16 L 15 -1 H 9 Z'));
    ctx.fillStyle = '#e9a55a';
    ctx.fill(new Path2D('M 9 -8 H 15 L 14 -2 H 10 Z'));
    ctx.fillStyle = '#39213b';
    ctx.fillRect(10, -4, 1.5, 1.5);
    ctx.fillRect(12.5, -3.5, 1.5, 1.5);
    ctx.fillRect(12, -6, 1.5, 1.5);
    ctx.fillStyle = aurora;
    ctx.fillRect(6, -8, 4, 2);
  } else if (gear) {
    santaHat(ctx, 7, -21.5, 0.95);
  }
  ctx.restore();
}

export function drawCactus(ctx: CanvasRenderingContext2D, x: number, y: number, height: number, index: number, time: number, distant = false) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(height / 20, height / 20);
  const shape = new Path2D('M -2 0 V -7 H -6 V -8 H -7 V -14 H -4 V -10 H -2 V -19 H -1 V -20 H 1 V -19 H 2 V -13 H 4 V -17 H 7 V -11 H 6 V -10 H 2 V 0 Z');
  ctx.fillStyle = distant ? '#171630' : '#16444e';
  ctx.fill(shape);
  if (!distant) {
    ctx.strokeStyle = '#ffd18b';
    ctx.lineWidth = 0.9;
    ctx.stroke(shape);
    ctx.fillStyle = '#68c099';
    ctx.fillRect(-1.5, -18, 1, 17);
    ctx.fillRect(4.5, -16, 1, 5);
    ctx.fillRect(-6.5, -13, 1, 5);
  }
  if (distant) ctx.globalAlpha *= 0.72;
  decorateCactus(ctx, index, time, height);
  ctx.restore();
}
