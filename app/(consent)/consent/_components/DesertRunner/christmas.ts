import { GAME, type Season } from './game.constants';
import type { Run } from './game';

const bulbs = ['#ff384e', '#ffcf39', '#28eaff', '#ff79da', '#6dff68'];

// Small, bright cores keep the lights visible in daylight. The halo pulses in play time.
export function lights(ctx: CanvasRenderingContext2D, y: number, width: number, sag: number, count: number, time: number) {
  ctx.lineWidth = 0.55;
  ctx.strokeStyle = '#092f30';
  ctx.beginPath();
  ctx.moveTo(-width / 2, y);
  ctx.quadraticCurveTo(0, y + 2 * sag, width / 2, y);
  ctx.stroke();

  const alpha = ctx.globalAlpha;
  for (let i = 0; i < count; i++) {
    const t = i / (count - 1);
    const x = (t - 0.5) * width;
    const bulbY = y + 4 * sag * t * (1 - t) + 0.5;
    const glow = Math.sin(time * 3 + i * 2);
    ctx.fillStyle = bulbs[(i + count) % bulbs.length];
    ctx.globalAlpha = alpha * (0.25 + glow * 0.12);
    ctx.beginPath();
    ctx.arc(x, bulbY, 1.9, 0, Math.PI * 2);
    ctx.fill();
    ctx.globalAlpha = alpha;
    ctx.fillRect(x - 0.85, bulbY - 0.85, 1.7, 1.7);
    ctx.fillStyle = '#fffbd4';
    ctx.fillRect(x - 0.45, bulbY - 0.55, 0.85, 0.85);
  }
}

// The origin is the centre of the white brim.
export function santaHat(ctx: CanvasRenderingContext2D, x: number, y: number, scale: number) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);
  ctx.fillStyle = '#a41437';
  ctx.fill(new Path2D('M -5 0 L -7 -3 -8 -1 -9 -2 Q -7 -9 -2 -8 L 1 -7 5 0 Z'));
  ctx.fillStyle = '#ff3544';
  ctx.fill(new Path2D('M -5 0 L -4 -5 -8 -3 Q -4 -10 0 -7 L 4 0 Z'));
  ctx.fillStyle = '#c2dcf4';
  ctx.fillRect(-6, -1, 12, 3);
  ctx.fillStyle = '#fffef4';
  ctx.fillRect(-6, -1.5, 12, 2.5);
  ctx.fillRect(-10, -2, 3.5, 3.5);
  ctx.restore();
}

export function decorateCactus(ctx: CanvasRenderingContext2D, index: number, time: number, height: number) {
  // At the vanishing point a cactus is only a few pixels high.
  if (height < 10) {
    ctx.fillStyle = bulbs[index % bulbs.length];
    ctx.fillRect(-2, -13, 4, 4);
    return;
  }
  lights(ctx, -14, 12, 3, 5, time);
  lights(ctx, -6, 4, 1, 3, time);
  const accessory = index / GAME.cactusAccessoryEvery;
  if (!Number.isInteger(accessory)) return;
  if (accessory % 2 === 0) {
    santaHat(ctx, 0, -19, 0.68);
    return;
  }
  // A wreath with gold trim, red berries and a ribbon at the base.
  ctx.beginPath();
  ctx.arc(0, -10, 3.7, 0, Math.PI * 2);
  ctx.lineWidth = 3.1;
  ctx.strokeStyle = '#ffe590';
  ctx.stroke();
  ctx.lineWidth = 2.2;
  ctx.strokeStyle = '#14964b';
  ctx.stroke();
  ctx.fillStyle = '#ff334a';
  ctx.fillRect(-4, -12, 1.6, 1.6);
  ctx.fillRect(1, -14, 1.6, 1.6);
  ctx.fillRect(-2.5, -7.5, 5, 2);
  ctx.fillRect(-1, -7, 2, 3);
}

function evergreen(ctx: CanvasRenderingContext2D, snowy: boolean, time: number) {
  ctx.fillStyle = '#6c3530';
  ctx.fillRect(-2, -7, 4, 7);
  for (let i = 0; i < 3; i++) {
    const width = 14 - 3 * i;
    const y = -4 - 8 * i;
    ctx.beginPath();
    ctx.moveTo(-width, y);
    ctx.lineTo(0, y - 16);
    ctx.lineTo(width, y);
    ctx.closePath();
    ctx.fillStyle = ['#063b37', '#095443', '#0a7050'][i];
    ctx.fill();
    ctx.fillStyle = snowy ? '#dbf4ff' : '#27996a';
    ctx.beginPath();
    ctx.moveTo(-width, y);
    ctx.lineTo(0, y - 16);
    ctx.lineTo(-width * 0.35, y - 3);
    ctx.fill();
    lights(ctx, y - 5, width * 1.35, 3, 8 - 2 * i, time + i);
  }
  ctx.fillStyle = '#ffcf36';
  ctx.fill(new Path2D('M 0 -41 L 1 -38 5 -38 2 -35 3 -31 0 -33 -3 -31 -2 -35 -5 -38 -1 -38 Z'));
  ctx.fillStyle = '#fffad1';
  ctx.fillRect(-1, -37, 2, 2);
}

function snowman(ctx: CanvasRenderingContext2D, time: number) {
  ctx.strokeStyle = '#663c33';
  ctx.lineWidth = 1.3;
  ctx.stroke(new Path2D('M -6 -12 L -15 -21 M -12 -18 L -12 -22 M 6 -12 L 15 -21 M 12 -18 L 12 -22'));
  for (const [y, radius] of [[-10, 10], [-24, 7]]) {
    ctx.beginPath();
    ctx.arc(0, y, radius, 0, Math.PI * 2);
    ctx.fillStyle = '#faffff';
    ctx.fill();
    ctx.strokeStyle = '#719bc7';
    ctx.stroke();
  }
  ctx.fillStyle = '#152641';
  for (const x of [-3, 1]) ctx.fillRect(x, -26, 1.7, 1.7);
  ctx.fillRect(-1, -14, 2, 2);
  ctx.fillRect(-1, -6, 2, 2);
  ctx.fillStyle = '#ff7a21';
  ctx.fill(new Path2D('M 0 -24 L -8 -22 0 -21 Z'));
  ctx.fillStyle = '#e21d44';
  ctx.fillRect(-7, -19, 14, 3);
  ctx.fillRect(4, -18, 3, 7);
  lights(ctx, -12, 18, 3, 7, time);
  santaHat(ctx, 0, -29, 1.25);
}

// Pine cuttings lie flat on the trail, below the runner and the obstacles.
function sprig(ctx: CanvasRenderingContext2D) {
  ctx.strokeStyle = '#103c32';
  ctx.lineWidth = 1.4;
  ctx.beginPath();
  ctx.moveTo(-9, 2);
  ctx.lineTo(8, -2);
  ctx.stroke();
  ctx.strokeStyle = '#359458';
  ctx.beginPath();
  for (let x = -6; x <= 4; x += 3) {
    ctx.moveTo(x + 3, -x / 4 - 4);
    ctx.lineTo(x, -x / 4);
    ctx.lineTo(x + 5, -x / 4 + 2);
  }
  ctx.stroke();
  ctx.fillStyle = '#eb354a';
  ctx.fillRect(-7, 0, 3, 3);
  ctx.fillRect(-4, 2, 2, 2);
}

export function drawChristmasRoad(ctx: CanvasRenderingContext2D, w: number, h: number, run: Run, season: Season) {
  const winter = season === 'Winter';
  const { depth, distance, time } = run;
  const unit = Math.min(w, h);
  // Pass each piece from the side view to the same perspective as the roadside rocks.
  for (const kind of ['tree', 'sprig']) {
    const isTree = kind === 'tree';
    const spacing = isTree ? GAME.evergreenEvery : GAME.pineSprigEvery;
    for (let slot = Math.floor((distance + 8) / spacing); slot >= 0; slot--) {
      const z = slot * spacing - distance;
      if (z < -0.8) break;
      const scale = 1 / (1 + depth * 0.85 * z);
      const side = slot % 2 === 0 ? 1 : -1;
      const offset = isTree ? side * 0.53 : Math.sin(slot * 13) * 0.13;
      const x = w * ((1 - depth) * (0.095 + z * 0.31) + depth * (0.7 + (offset - 0.41) * scale));
      const y = h * ((1 - depth) * (isTree ? 0.832 : 0.896) + depth * (0.705 + 0.17 * scale));
      const size = unit * scale * (isTree ? 0.0043 : 0.0021);
      if (x < -size * 16 || x > w + size * 16 || y > h + size * 42) continue;
      ctx.save();
      ctx.globalAlpha *= Math.min(1, 8 - z, (z + 0.8) * 4);
      ctx.translate(x, y);
      ctx.scale(size, size);
      if (isTree) {
        ctx.fillStyle = '#19182c50';
        ctx.fillRect(-9, -1, 18, 2);
        evergreen(ctx, winter, time);
        if (winter && side > 0) {
          ctx.translate(23, 0);
          ctx.scale(0.78, 0.78);
          snowman(ctx, time);
        }
      } else {
        ctx.scale(side, 1);
        sprig(ctx);
      }
      ctx.restore();
    }
  }
}
