import { GAME, type Season } from './game.constants';

export interface RunStatus {
  phase: 'ready' | 'running' | 'over';
  score: number;
  lives: number;
  seconds: number;
  level: number;
  season: Season;
  charge: number;
}

interface Obstacle {
  arrival: number;
  height: number;
  passed: boolean;
}

function between([min, max]: readonly [number, number]) {
  return min + Math.random() * (max - min);
}

export class Run {
  time = 0;
  distance = 0;
  score = 0;
  lives: number = GAME.lives;
  turnAt = Infinity;
  hitAt = -Infinity;
  doubleJumpAt = -Infinity;
  obstacles: Obstacle[] = [{ ...GAME.firstCactus, passed: false }];
  private jumpedAt = -Infinity;
  private jumpStartHeight = 0;

  get level() {
    return 1 + Math.floor(this.score / GAME.difficultyEvery);
  }

  get speed() {
    return 1 + (GAME.maxSpeed - 1) * (1 - (1 - GAME.speedGainFraction) ** (this.level - 1));
  }

  get season() {
    return GAME.seasons[Math.floor(this.score / GAME.seasonEvery) % GAME.seasons.length];
  }

  get stage() {
    return Math.floor(this.score / GAME.dinosaurChangeEvery);
  }

  get size() {
    return Math.max(GAME.minimumSize, (1 - GAME.shrinkRate) ** this.stage);
  }

  get charge() {
    return Math.min(1, (this.time - this.doubleJumpAt) / GAME.doubleJumpCooldown);
  }

  // Start the second arc exactly where the first one was interrupted.
  get lift() {
    const peak = this.jumpStartHeight > 0 ? GAME.doubleJumpHeight : GAME.jumpHeight;
    const rise = Math.sqrt(1 - this.jumpStartHeight / peak);
    const elapsed = (this.time - this.jumpedAt) / (GAME.jumpDuration / 2);
    return Math.max(0, peak * (1 - (elapsed - rise) ** 2));
  }

  jump() {
    const height = this.lift;
    if (height > 0) {
      if (this.charge < 1 || this.jumpStartHeight > 0) return;
      this.doubleJumpAt = this.time;
    }
    this.jumpedAt = this.time;
    this.jumpStartHeight = height;
  }

  advance(seconds: number, pixelWidth: number) {
    this.time += seconds;
    // Only the terrain speeds up. Jump arcs and the cooldown use real play time.
    this.distance += seconds * this.speed;
    const last = this.obstacles[this.obstacles.length - 1];
    if (last.arrival - this.distance < GAME.spawnAhead) {
      const gap = between(this.score < GAME.perspectiveAt ? GAME.openingGap : GAME.gap);
      this.obstacles.push({ arrival: last.arrival + gap, height: between(GAME.cactusHeight), passed: false });
    }
    if (this.distance - this.obstacles[0].arrival > GAME.removeAfter) this.obstacles.shift();

    const next = this.obstacles.find(cactus => !cactus.passed);
    if (!next) return;
    const remaining = next.arrival - this.distance;
    const [min, max] = GAME.collisionWindow;
    const overlap = Math.max(min, Math.min(max, (7 * this.size + next.height * 0.22) * pixelWidth / 0.31));
    if (Math.abs(remaining) <= overlap && this.lift < next.height * GAME.clearanceRatio) {
      next.passed = true;
      this.lives--;
      this.hitAt = this.time;
    } else if (remaining < -overlap) {
      next.passed = true;
      this.score += GAME.pointsPerCactus;
      if (this.score >= GAME.perspectiveAt && this.turnAt === Infinity) this.turnAt = this.time;
    }
  }

  status(phase: RunStatus['phase']): RunStatus {
    return {
      phase,
      score: this.score,
      lives: this.lives,
      seconds: Math.floor(this.time),
      level: this.level,
      season: this.season,
      charge: Math.floor(this.charge * 100),
    };
  }
}
