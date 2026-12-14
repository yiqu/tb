import { GAME, type Season } from './game.constants';

export interface RunStatus {
  phase: 'ready' | 'running' | 'paused' | 'lost-life' | 'over';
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
  spacing: number;
  passed: boolean;
}

function between([min, max]: readonly [number, number]) {
  return min + Math.random() * (max - min);
}

export class Run {
  time = 0;
  distance = 0;
  horizonOffset = 0;
  score = 0;
  lives: number = GAME.lives;
  turnAt = Infinity;
  hitAt = -Infinity;
  doubleJumpAt = -Infinity;
  obstacles: Obstacle[] = [{ ...GAME.firstCactus, spacing: 0, passed: false }];
  private jumpedAt = -Infinity;
  private jumpStartHeight = 0;

  get level() {
    return 1 + Math.floor(this.score / GAME.difficultyEvery);
  }

  get speed() {
    return GAME.startingSpeed + (GAME.maxSpeed - GAME.startingSpeed) * (1 - (1 - GAME.speedGainFraction) ** (this.level - 1));
  }

  get depth() {
    const turn = Math.min(1, Math.max(0, (this.time - this.turnAt) / GAME.turnDuration));
    return turn * turn * (3 - 2 * turn);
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

  private spawn(previous: Obstacle) {
    const opening = this.score < GAME.perspectiveAt;
    const [min, max] = opening ? GAME.openingGap : GAME.gap;
    // Even at higher speeds, allow a full jump and a landing between groups.
    const landingGap = (GAME.jumpDuration + GAME.landingTime) * this.speed;
    const gap = between([Math.max(min, landingGap), Math.max(max, landingGap)]);
    const pair = !opening && Math.random() < GAME.pairChance;
    this.obstacles.push({
      arrival: previous.arrival + gap,
      height: between(pair ? GAME.pairHeight : GAME.cactusHeight),
      spacing: pair ? between(GAME.pairSpacing) : 0,
      passed: false,
    });
  }

  advance(seconds: number, pixelWidth: number) {
    this.time += seconds;
    // Only the terrain speeds up. Jump arcs and the cooldown use real play time.
    const travel = seconds * this.speed;
    this.distance += travel;
    // Ease out lateral parallax as the view turns down the trail.
    this.horizonOffset += travel * (1 - this.depth);
    const last = this.obstacles[this.obstacles.length - 1];
    if (last.arrival - this.distance < GAME.spawnAhead) this.spawn(last);
    if (this.distance - this.obstacles[0].arrival > GAME.removeAfter) this.obstacles.shift();

    const next = this.obstacles.find(cactus => !cactus.passed);
    if (!next) return;
    const remaining = next.arrival - this.distance;
    const [min, max] = GAME.collisionWindow;
    // A pair is cleared in one jump and can only cost one life.
    const overlap = next.spacing / 2 + Math.max(min, Math.min(max, (7 * this.size + next.height * 0.22) * pixelWidth / 0.31));
    if (Math.abs(remaining) <= overlap && this.lift < next.height * GAME.clearanceRatio) {
      next.passed = true;
      this.lives--;
      this.hitAt = this.time;
    } else if (remaining < -overlap) {
      next.passed = true;
      this.score += GAME.pointsPerCactus * (next.spacing ? 2 : 1);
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
